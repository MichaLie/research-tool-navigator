"""Offline checks for ambiguous names, editorial notices and source links."""
import json
from pathlib import Path
import tempfile
import unittest

from scripts.catalogue_sources import base_url, catalogue_correction, record_url
from scripts.navigator import candidate_summary, search_catalogues


BIO, SCI, CODE = "foundation_models", "autonomous_agents", "coding_agents"


class CatalogueIdentityTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.paths = {}
        self.query = json.loads((Path(__file__).parent / "fixtures/query-profile.json").read_text())
        self.query["research_need"] = "Could a spreadsheet help our collection?"
        self.query["search"].update(domain_terms=["mineralogy"], outcome_terms=["archive validation"], synonyms=[])

    def catalogue(self, index, rows, version=None):
        path = self.root / index / "catalogue.json"
        path.parent.mkdir(exist_ok=True)
        path.write_text(json.dumps(rows))
        self.paths[index] = path
        if version:
            path.with_name("resource_metadata.json").write_text(json.dumps({
                "identifier": base_url(index), "resource_version": version,
                "modified": "2026-12-01", "release_ref": None,
            }))

    def register(self, *rows):
        entries = [{"record": row, "review": {"reason": "Scope undecided", "reconsider_when": "Scope agreed"}}
                   for row in rows]
        self.paths[BIO].with_name("records_under_review.json").write_text(
            json.dumps({"record_count": len(entries), "entries": entries}))

    def search(self, *names, ids=()):
        self.query["candidate_roles"] = list(self.paths)
        self.query["search"].update(indexes=list(self.paths), candidate_names=list(names),
                                    explicit_candidate_ids=list(ids))
        return search_catalogues(self.query, self.paths)

    def storms(self):
        self.catalogue(BIO, [{"id": "bfm-storm", "name": "STORM"}])
        self.catalogue(SCI, [{"id": "asa-storm-stanford-oval", "name": "STORM (Stanford OVAL)"}])

    def test_short_name_offers_two_entries_without_a_nomination(self):
        self.storms()
        result = self.search(" ＳＴＯＲＭ ")
        lookup, = result["name_lookups"]
        self.assertEqual(lookup["state"], "ambiguous")
        self.assertEqual([x["candidate_id"] for x in lookup["matches"]], ["bfm-storm"])
        self.assertIn("Stanford", lookup["clarification"])
        self.assertEqual([x["catalogue_url"] for x in lookup["clarification_options"]], [
            "https://michalie.github.io/bio-foundation-models-wiki/#bfm-storm",
            "https://michalie.github.io/autonomous-stem-agents-wiki/#asa-storm-stanford-oval",
        ])
        self.assertTrue(all(x["in_selected_snapshot"] for x in lookup["clarification_options"]))
        self.assertTrue(result["summary"]["zero_results"])

    def test_one_selected_index_does_not_silently_change_the_identity(self):
        self.storms()
        paths = self.paths.copy()
        for index in (BIO, SCI):
            self.paths = {index: paths[index]}
            result = self.search("storm")
            lookup, = result["name_lookups"]
            self.assertEqual(lookup["state"], "ambiguous")
            self.assertEqual([x["index"] for x in lookup["clarification_options"]
                              if x["in_selected_snapshot"]], [index])
            self.assertEqual(result["results_by_index"], {index: []})
        self.paths.clear()
        self.catalogue(CODE, [{"id": "rca-other", "name": "Other"}])
        self.assertEqual(self.search("STORM")["name_lookups"][0]["state"], "unresolved")

    def test_full_name_and_explicit_id_work_once_and_respect_filters(self):
        self.storms()
        cid = "asa-storm-stanford-oval"
        result = self.search("STORM (Stanford OVAL)", ids=[cid])
        self.assertEqual(result["name_lookups"][0]["state"], "resolved")
        row, = result["results_by_index"][SCI]
        self.assertEqual(row["retrieval_score"], 1000)
        self.assertEqual(row["review_group"], "named")
        self.assertEqual(result["name_lookups"][0]["matches"][0]["catalogue_url"], row["catalogue_url"])
        self.query["search"]["excluded_terms"] = ["storm"]
        result = self.search("STORM", ids=["bfm-storm"])
        self.assertEqual(result["nomination_dispositions"][0]["state"], "excluded")
        self.assertTrue(result["summary"]["zero_results"])

    def test_ordinary_word_matches_still_work_without_priority(self):
        self.storms()
        self.query["search"]["domain_terms"] = ["storm"]
        result = self.search("STORM")
        plain = self.search()
        self.assertEqual(result["results_by_index"], plain["results_by_index"])
        self.assertEqual(result["summary"]["returned_records"], 2)

    def test_held_name_alias_and_id_share_a_notice_and_never_rank(self):
        self.catalogue(BIO, [])
        self.register({"id": "bfm-hold", "name": "Scope Review", "aliases": ["Sample-X", "SAMPLE-X"]})
        result = self.search("Scope   Review", "Ｓample-x", ids=["bfm-hold"])
        for lookup in result["name_lookups"]:
            self.assertEqual(lookup["state"], "held")
            self.assertEqual(lookup["matches"], [])
            notice, = lookup["register_matches"]
            self.assertEqual(notice, result["nomination_dispositions"][0])
            self.assertEqual(notice["catalogue_url"], base_url(BIO) + "#bfm-hold")
            self.assertEqual(notice["reason"], "Scope undecided")
            self.assertEqual(notice["reconsider_when"], "Scope agreed")
            self.assertEqual(notice["registry"]["source_file"], "records_under_review.json")
            self.assertRegex(notice["registry"]["sha256"], r"^[0-9a-f]{64}$")
        self.assertTrue(result["summary"]["zero_results"])
        self.assertNotIn(str(self.root), json.dumps(result))

    def test_missing_register_fragments_and_punctuation_do_not_imply_a_hold(self):
        self.catalogue(BIO, [])
        self.assertEqual(self.search("Sample-X")["name_lookups"][0]["state"], "unresolved")
        self.register({"id": "bfm-x", "name": "Sample-X"})
        result = self.search("Sample", "Sample X")
        self.assertEqual([x["state"] for x in result["name_lookups"]], ["unresolved", "unresolved"])

    def test_active_and_held_names_or_multiple_holds_stay_ambiguous(self):
        self.catalogue(BIO, [{"id": "bfm-active", "name": "Alpha"}])
        self.register({"id": "bfm-a", "name": "Beta", "aliases": ["alpha"]},
                      {"id": "bfm-b", "name": "Other", "aliases": ["beta"]})
        result = self.search("Alpha", "Beta")
        first, second = result["name_lookups"]
        self.assertEqual([first["state"], second["state"]], ["ambiguous", "ambiguous"])
        self.assertEqual(len(first["matches"]), 1)
        self.assertEqual(len(second["register_matches"]), 2)
        self.assertTrue(result["summary"]["zero_results"])

    def test_retired_id_is_explained_only_when_supplied(self):
        self.catalogue(SCI, [])
        self.paths[SCI].with_name("deprecated_ids.json").write_text(json.dumps([
            {"id": "asa-old", "name": "Historical", "reason": "Merged", "replacement_id": "asa-new"}]))
        result = self.search("Historical", ids=["asa-old"])
        self.assertEqual(result["name_lookups"][0]["state"], "unresolved")
        notice, = result["nomination_dispositions"]
        self.assertEqual(notice["state"], "retired_id")
        self.assertEqual(notice["catalogue_url"], base_url(SCI) + "#asa-old")
        self.assertEqual(notice["replacement_id"], "asa-new")
        self.assertTrue(result["summary"]["zero_results"])

    def test_invalid_or_contradictory_register_fails_closed(self):
        self.catalogue(BIO, [{"id": "bfm-active", "name": "Alpha"}])
        for overrides in ({"id": "bfm-active"}, {"name": " "}, {"aliases": "wrong"}, {"aliases": [None]},
                          {"id": "bfm-x?url=untrusted"}, {"id": "asa-wrong"}):
            self.register({"id": "bfm-held", "name": "Beta", **overrides})
            with self.assertRaises(ValueError):
                self.search("Beta")

    def test_current_reader_is_separate_from_saved_evidence(self):
        for index, cid in [(BIO, "bfm-one"), (SCI, "asa-two"), (CODE, "rca-three")]:
            row = candidate_summary(index, {"id": cid, "name": "Example"})
            self.assertEqual(row["catalogue_url"], base_url(index) + "#" + cid)
            self.assertEqual(row["source_urls"], [])
        for bad in ["rca-a", "bfm-x#extra", "bfm-../x", "bfm-?", "bfm-x\n"]:
            with self.assertRaises(ValueError):
                record_url(BIO, bad)

    def test_sandbox_correction_only_qualifies_the_affected_versions(self):
        cid = "asa-science-sandboxes"
        for version in ["2.5.1", "2.5.2", "2.5.3", "2.5.10"]:
            self.catalogue(SCI, [{"id": cid, "name": "Science Sandboxes", "access": "open-source"}], version)
            candidate, = self.search(ids=[cid])["results_by_index"][SCI]
            observation = next(o for o in candidate["constraint_observations"] if o["criterion"] == "open_source_required")
            self.assertEqual(candidate["catalogue_fields"]["access"], "open-source")
            self.assertEqual(candidate["retrieval_score"], 1000)
            if version in ("2.5.1", "2.5.2"):
                self.assertEqual(observation["state"], "unknown")
                self.assertEqual(candidate["catalogue_correction"]["message"], observation["basis"])
                self.assertIn("/v2.5.3/", candidate["catalogue_correction"]["evidence_url"])
            else:
                self.assertEqual(observation["state"], "supportive")
                self.assertNotIn("catalogue_correction", candidate)
        self.assertIsNone(catalogue_correction(SCI, {"id": cid, "access": "platform"}, "2.5.2"))

    def test_no_requirement_and_unrelated_records_remain_unchanged(self):
        self.catalogue(SCI, [{"id": "asa-science-sandboxes", "name": "Sandbox", "access": "open-source"},
                             {"id": "asa-other", "name": "Other", "access": "open-source"}], "2.5.2")
        self.query["constraints"]["open_source_required"] = False
        rows = self.search("Sandbox", "Other")["results_by_index"][SCI]
        self.assertEqual(sum("catalogue_correction" in x for x in rows), 1)
        self.assertEqual([o["state"] for row in rows for o in row["constraint_observations"]
                          if o["criterion"] == "open_source_required"], ["not_requested"] * 2)

    def test_reference_notices_are_limited_to_the_documented_records(self):
        for cid in ("bfm-proteindj", "bfm-odesign", "bfm-omnibiote"):
            self.assertEqual(catalogue_correction(BIO, {"id": cid}, "2.5.0")["field"], "sources")
            self.assertIsNone(catalogue_correction(BIO, {"id": cid}, "2.5.1"))
            self.assertIsNone(catalogue_correction(BIO, {"id": cid}, None))
        self.assertIsNone(catalogue_correction(BIO, {"id": "bfm-other"}, "2.5.0"))
