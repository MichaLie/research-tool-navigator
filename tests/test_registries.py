"""Offline regressions for optional public registry discovery and its privacy boundary."""
import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import fetch_registries, navigator
from scripts.registry_search import best_match, prepare, registry_evidence, search_metadata
from scripts.registry_sources import (
    BIO, SEEK, TRS, build_snapshot, canonical, load_snapshot, page_url,
)

FIXTURES = Path(__file__).parent / "fixtures"
WHEN = "2026-12-13T08:00:00Z"
QUERY = {"required_terms": [], "excluded_terms": []}


def tool(key, label, description="", **extra):
    return {"biotoolsID": key, "name": label, "description": description, **extra}


def bio_page(rows, total=None):
    return canonical({"count": len(rows) if total is None else total, "list": rows}), None


def bio(rows, phrase="mixed models"):
    return build_snapshot("biotools", [("q", phrase)], WHEN, lambda _: bio_page(rows))


def workflow(n):
    return {"id": str(n), "name": "Mixed model workflow", "description": "",
            "versions": [{"id": "2", "name": "v1.1", "author": ["not retained"],
                          "descriptor_type": ["Galaxy"]}]}


def hub_pages():
    return {TRS: (canonical([workflow(1)]), page_url(1)),
            page_url(1): (canonical([workflow(2)]), None),
            SEEK: (canonical({"links": {"next": None}, "data": [
                {"id": "2", "type": "workflows"}, {"id": "1", "type": "workflows"}]}), None)}


def invoke(main, args):
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = main(args)
    return code, out.getvalue(), err.getvalue()


class CaptureTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.dest = Path(folder.name) / "snapshot.json"

    def test_preview_by_default_and_no_output(self):
        args = ["biotools", "--term", "mixed models", "--name", "Tool X", "--output", str(self.dest)]
        with patch.object(fetch_registries, "fetch_page") as fetch:
            code, out, _ = invoke(fetch_registries.main, args)
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(out)["urls"], [
            BIO + "?format=json&per_page=50&q=mixed%20models",
            BIO + "?format=json&per_page=50&name=Tool%20X"])
        fetch.assert_not_called()
        self.assertFalse(self.dest.exists())

    def test_invalid_queries_abort_before_first_request(self):
        for text in ("https://private.example", "a@b", "patient 798", "x\nnext", "A"*60,
                     "sensitive samples in a very long private question", "id=two", "sk-"+"a"*22):
            with self.subTest(text=text), patch.object(fetch_registries, "fetch_page") as fetch:
                code, _, _ = invoke(fetch_registries.main, [
                    "biotools", "--term", "mapping", "--term", text, "--fetch", "--output", str(self.dest)])
                self.assertEqual(code, 2)
                fetch.assert_not_called()
        self.assertFalse(self.dest.exists())

    def test_no_query_is_sent_to_workflowhub(self):
        pages = hub_pages()
        with patch.object(fetch_registries, "fetch_page", side_effect=pages.__getitem__) as fetch:
            opts = ["workflowhub", "--fetch", "--output", str(self.dest)]
            self.assertEqual(invoke(fetch_registries.main, opts + ["--term", "mapping"])[0], 2)
            fetch.assert_not_called()
            self.assertEqual(invoke(fetch_registries.main, opts)[0], 0)
            self.assertEqual([x.args[0] for x in fetch.call_args_list], [TRS, page_url(1), SEEK])
        snapshot, _ = load_snapshot(self.dest)
        self.assertEqual(snapshot["listing"]["ids"], ["1", "2"])
        self.assertNotIn("not retained", self.dest.read_text())
        result = search_metadata(snapshot, QUERY, ["mixed models"], [])
        self.assertEqual(result["results"][0]["versions"][0]["url"], SEEK + "/1?version=2")
        self.assertIsNone(result["results"][0]["license"])

    def test_redirected_or_repeated_page_cannot_supply_a_new_target(self):
        for url in (TRS, "https://example.org/?offset=1", TRS + "?offset=1&leak=1", page_url(2)):
            with self.subTest(url=url):
                calls = []
                def get(target):
                    calls.append(target)
                    return canonical([workflow(1)]), url
                with self.assertRaisesRegex(ValueError, "pagination"):
                    build_snapshot("workflowhub", [], WHEN, get)
                self.assertEqual(calls, [TRS])

    def test_missing_different_or_duplicate_workflows_fail(self):
        for changes in ([], [workflow(3)], [workflow(1)]):
            pages = hub_pages()
            pages[page_url(1)] = (canonical(changes), None)
            with self.assertRaises(ValueError):
                build_snapshot("workflowhub", [], WHEN, pages.__getitem__)

    def test_failed_or_invalid_page_never_publishes_partial_cache(self):
        args = ["biotools", "--term", "map", "--term", "labels", "--fetch", "--output", str(self.dest)]
        for bad in (OSError("service unavailable"), (b"<html>not JSON", None),
                    (b'{"list":[],"count":0,"count":1}', None), bio_page([], 10)):
            with patch.object(fetch_registries, "fetch_page", side_effect=[bio_page([]), bad]):
                self.assertEqual(invoke(fetch_registries.main, args)[0], 2)
                self.assertFalse(self.dest.exists())

    def test_no_overwrite_and_detect_modified_snapshot(self):
        args = ["biotools", "--term", "map", "--fetch", "--output", str(self.dest)]
        with patch.object(fetch_registries, "fetch_page", return_value=bio_page([tool("m", "Map")])) as get:
            self.assertEqual(invoke(fetch_registries.main, args)[0], 0)
            self.assertEqual(invoke(fetch_registries.main, args)[0], 2)
            get.assert_called_once()
        data = json.loads(self.dest.read_text())
        data["pages"][0]["records"][0]["name"] = "Altered"
        self.dest.write_bytes(canonical(data))
        with self.assertRaisesRegex(ValueError, "hash changed"):
            load_snapshot(self.dest)

    def test_repeated_id_must_agree_across_pages(self):
        first = tool("aa", "Tool A", credit=["name"], download=["https://example.org/file"])
        second = tool("aa", "Tool B")
        def get(url):
            return bio_page([first if "q=" in url else second])
        with self.assertRaisesRegex(ValueError, "inconsistent"):
            build_snapshot("biotools", [("q", "aa"), ("name", "aa")], WHEN, get)
        data = build_snapshot("biotools", [("q", "aa"), ("name", "aa")], WHEN, lambda _: bio_page([first]))
        self.assertNotIn("download", data["pages"][0]["records"][0])
        self.assertNotIn("credit", data["pages"][0]["records"][0])


class RetrievalTests(unittest.TestCase):
    def test_inflection_domain_and_context_only(self):
        snapshot = bio([tool("a", "Stats", "Mixed models for plant heights"),
                        tool("b", "Other", "A mixed model for proteomic data"),
                        tool("c", "Proteomics")])
        r = search_metadata(snapshot, QUERY, ["mixed models"], ["proteomics"])
        self.assertEqual([x["name"] for x in r["results"]], ["Other", "Stats"])
        self.assertTrue(r["results"][0]["matches"][0]["word_form_variant"])
        self.assertEqual(r["results"][0]["context_matches"][0]["field"], "description")
        self.assertEqual(r["results"][0]["matches"][0]["span"], 2)

    def test_distant_words_and_acronym_deferred(self):
        rows = [tool("aa", "Unrelated", "mixed one two three four five six seven models"),
                tool("bb", "Term", "files ending in transcriptome.gtfs"),
                tool("cc", "GTFS feed")]
        snap = build_snapshot("biotools", [("q", "mixed models"), ("q", "GTFS")], WHEN,
                              lambda url: bio_page(rows[1:] if "GTFS" in url else rows[:1]))
        r = search_metadata(snap, QUERY, ["mixed models", "GTFS"], [])
        self.assertEqual([x["name"] for x in r["results"]], ["GTFS feed"])
        self.assertEqual({x["matches"][0]["caution"] for x in r["deferred"]},
                         {"widely_separated_words", "acronym_case_differs"})

    def test_shortest_window_and_literal_acronym(self):
        value = prepare(tool("t", "sample", "mixed some extra models mixed models .gtfs then GTFS"))
        match = best_match("mixed models", value)
        self.assertEqual(match["span"], 2)
        self.assertTrue(match["contiguous"])
        self.assertIsNone(best_match("GTFS", value)["caution"])

    def test_edam_values_separate_and_returned(self):
        r = bio([tool("a", "A", topic=[{"term": "mixed"}, {"term": "models"}]),
                 tool("b", "B", function=[{"operation": [{"term": "Mixed models", "uri": "urn:fixture"}]}])])
        d = search_metadata(r, QUERY, ["mixed models"], [])
        self.assertEqual(d["eligible_before_limit"], 1)
        self.assertEqual(d["results"][0]["operations"][0]["uri"], "urn:fixture")

    def test_named_probe_stays_separate_and_unverified(self):
        q = dict(QUERY, candidate_names=["finch", "unknown", "Dual"])
        rows = [tool("fi", "FInCH", "mixed models", homepage="https://example.org/plugin"),
                tool("dual-a", "Dual"), tool("dual-b", "DUAL")]
        snap = build_snapshot("biotools", [("name", "finch")], WHEN, lambda _: bio_page(rows))
        r = search_metadata(snap, q, ["mixed models"], [])
        self.assertEqual(r["results"], [])
        self.assertEqual([m["state"] for m in r["name_checks"]],
                         ["label_match_unverified", "unresolved", "ambiguous"])
        self.assertEqual(r["name_checks"][0]["label_matches"][0]["homepage"], "https://example.org/plugin")

    def test_named_and_context_never_override_lexical_filters(self):
        q = dict(QUERY, required_terms=["models"], excluded_terms=["hosted"], candidate_names=["Tool"])
        snap = bio([tool("a", "Tool", "hosted mixed models"), tool("b", "Other", "mixed model")])
        r = search_metadata(snap, q, ["mixed models"], ["hosted"])
        self.assertEqual(len(r["excluded"]), 2)
        self.assertEqual(r["results"], [])
        self.assertTrue(r["name_checks"][0]["label_matches"][0]["excluded"])

    def test_snapshot_scope_and_deferred_audit(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "record.json"
            snapshot = build_snapshot("biotools", [("q", "mixed models")], WHEN,
                                      lambda _: bio_page([tool("m", "A", "mixed " + "x "*10 + "models")], 80))
            path.write_bytes(canonical(snapshot))
            d = registry_evidence([path], QUERY, ["mixed models"], [])["sources"]["biotools"]
            self.assertTrue(d["upstream_truncated"])
            self.assertEqual(d["strict_shortlist"][0]["focused_state"], "deferred")
            with self.assertRaisesRegex(ValueError, "does not cover"):
                registry_evidence([path], QUERY, ["wrong phrase"], [])
            with self.assertRaisesRegex(ValueError, "at most one"):
                registry_evidence([path, path], QUERY, ["mixed models"], [])

    def test_domain_preference_preserves_displaced_literal_options(self):
        rows = [tool("a", "General", "Mixed models")]
        rows.extend(tool(f"b{i}", f"Special {i}", "Mixed model for proteomic data") for i in range(5))
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "registry.json"
            path.write_bytes(canonical(bio(rows)))
            r = registry_evidence([path], QUERY, ["mixed models"], ["proteomics"])["sources"]["biotools"]
        self.assertEqual(len(r["results"]), 5)
        self.assertEqual(r["below_display_limit"], ["biotools:a"])
        self.assertEqual(r["strict_shortlist"][0]["focused_state"], "below_display_limit")
        self.assertEqual(r["strict_shortlist"][0]["name"], "General")

    def test_pooled_queries_use_only_the_requested_pages(self):
        snap = build_snapshot("biotools", [("q", "cells"), ("q", "mapping"), ("name", "widget")],
                              WHEN, lambda url: bio_page([tool(url.split("=")[-1], "Mapping")]))
        r = search_metadata(snap, QUERY, ["mapping"], [])
        self.assertEqual([x["registry_id"] for x in r["results"]], ["biotools:mapping"])

    def test_a_completed_empty_page_is_distinct_from_an_invalid_capture(self):
        r = search_metadata(bio([]), QUERY, ["mixed models"], [])
        self.assertEqual(r["discovery_records"], 0)
        self.assertEqual(r["results"], [])
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "missing.json"
            with self.assertRaisesRegex(ValueError, "Missing"):
                registry_evidence([path], QUERY, ["mixed models"], [])

    def test_both_sources_and_no_network_in_confirmed_search(self):
        with tempfile.TemporaryDirectory() as root, patch("urllib.request.OpenerDirector.open", side_effect=AssertionError):
            profile = FIXTURES / "query-profile.json"
            args = ["search", "--profile", str(profile), "--generated-at", WHEN,
                    "--foundation-catalogue", str(FIXTURES / "foundation.json"),
                    "--autonomous-catalogue", str(FIXTURES / "autonomous.json"),
                    "--coding-catalogue", str(FIXTURES / "coding.json")]
            base = json.loads(invoke(navigator.main, args)[1])
            b, h = Path(root)/"bio.json", Path(root)/"hub.json"
            b.write_bytes(canonical(bio([tool("ab", "Mixed model")])))
            h.write_bytes(canonical(build_snapshot("workflowhub", [], WHEN, hub_pages().__getitem__)))
            extras = ["--registry-snapshot", str(b), "--registry-snapshot", str(h),
                      "--registry-term", "mixed models", "--registry-context", "local"]
            r = json.loads(invoke(navigator.main, args + extras)[1])
            d = r.pop("registry_evidence")
            self.assertEqual(set(d["sources"]), {"biotools", "workflowhub"})
            self.assertEqual(r, base)
            self.assertEqual(invoke(navigator.main, args + ["--registry-context", "local"])[0], 2)
            before = b.read_bytes()
            self.assertEqual(invoke(navigator.main, args + extras + ["--force", "--output", str(b)])[0], 2)
            self.assertEqual(b.read_bytes(), before)
