"""Regression probes for name identity, match context and weak leads."""
import json
from pathlib import Path
import tempfile
import unittest

from scripts.navigator import search_catalogues


FIXTURES = Path(__file__).parent / "fixtures"


class ReviewGroupTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name) / "models.json"
        self.q = json.loads((FIXTURES / "query-profile.json").read_text())
        self.q["search"].update(indexes=["foundation_models"], domain_terms=["mineralogy"],
                                outcome_terms=["archive validation"], synonyms=[])
        self.q["candidate_roles"] = ["foundation_models"]
        self.q["research_need"] = "Could a spreadsheet help our collection?"

    def run_search(self, rows, limit=10):
        self.path.write_text(json.dumps(rows))
        result = search_catalogues(self.q, {"foundation_models": self.path}, limit_per_index=limit)
        return result, result["results_by_index"]["foundation_models"]

    def test_exact_name_or_alias_is_one_nomination_even_if_id_also_supplied(self):
        self.q["search"].update(candidate_names=["cae", " Cell  Atlas Encoder "],
                                explicit_candidate_ids=["bfm-cell-encoder"])
        result, rows = self.run_search(json.loads((FIXTURES / "foundation.json").read_text()))
        self.assertEqual(len(result["name_lookups"]), 2)
        self.assertEqual([x["state"] for x in result["name_lookups"]], ["resolved", "resolved"])
        self.assertEqual(rows[0]["review_group"], "named")
        self.assertFalse(rows[0]["has_task_phrase"])
        self.assertEqual(rows[0]["retrieval_score"], 1000)
        self.assertEqual(len(result["nomination_dispositions"]), 1)

    def test_ambiguous_names_and_near_labels_cannot_promote_a_tool(self):
        self.q["search"]["candidate_names"] = ["Same", "Scope", "C++", "New"]
        result, rows = self.run_search([
            {"id": "bfm-x", "name": "Same", "aliases": ["C", "Scope Plus"]},
            {"id": "bfm-y", "name": "Other", "aliases": ["same"]},
        ])
        self.assertEqual(rows, [])
        lookups = result["name_lookups"]
        self.assertEqual([x["state"] for x in lookups], ["ambiguous", "unresolved", "unresolved", "unresolved"])
        self.assertEqual(lookups[1]["related_ids"], ["bfm-x"])
        self.assertEqual(lookups[2]["related_ids"], [])
        self.assertEqual(result["nomination_dispositions"], [])

    def test_name_can_be_excluded_or_below_display_limit(self):
        self.q["search"].update(candidate_names=["ABC", "DEF", "GHI"], excluded_terms=["prohibited"])
        result, rows = self.run_search([{"id": "bfm-a", "name": "ABC", "status": "prohibited"},
                                        {"id": "bfm-b", "name": "DEF"}, {"id": "bfm-c", "name": "GHI"}], 1)
        self.assertEqual([r["disposition"]["state"] for r in result["name_lookups"]],
                         ["excluded", "returned", "below_display_limit"])
        self.assertEqual([r["candidate_id"] for r in rows], ["bfm-b"])

    def test_groups_do_not_promote_scattered_tokens_or_non_task_notes(self):
        result, rows = self.run_search([
            {"id": "bfm-a", "name": "Spreadsheet"},
            {"id": "bfm-b", "description": "archive of grants with no validation"},
            {"id": "bfm-c", "status": "archive validation unavailable"},
            {"id": "bfm-d", "use_cases": ["archive", "validation"]},
            {"id": "bfm-e", "io": "archive validation report"},
        ])
        self.assertEqual([r["review_group"] for r in rows],
                         ["task_field", "context_only", "context_only", "context_only", "wording_only"])
        self.assertEqual(rows[0]["matched_terms"][0]["contiguous_task_fields"], ["io"])
        self.assertEqual(result["diagnostics_by_index"]["foundation_models"]["task_phrase_count"], 1)
        self.assertEqual(result["summary"]["matching_records_before_limit"], 5)

    def test_task_coverage_and_original_wording_survive_the_limit(self):
        result, rows = self.run_search([{"id": "bfm-x", "name": "Spreadsheet"},
                                        {"id": "bfm-y", "name": "Collection"}], 1)
        diag = result["diagnostics_by_index"]["foundation_models"]
        self.assertEqual(diag["task_phrase_count"], 0)
        self.assertEqual(diag["review_group_counts"]["wording_only"], 2)
        self.assertEqual(rows[0]["review_group"], "wording_only")
        self.assertEqual(diag["below_display_limit"][0]["review_group"], "wording_only")
        self.assertFalse(result["summary"]["zero_results"])

    def test_single_letter_name_and_nominations_below_the_limit(self):
        self.q["search"]["candidate_names"] = ["R", "Spreadsheet"]
        result, rows = self.run_search([{"id": "bfm-r", "name": "R"},
                                        {"id": "bfm-x", "name": "Spreadsheet"}], 1)
        self.assertEqual(rows[0]["match_basis"], "explicit_nomination")
        self.assertTrue(rows[0]["matched_terms"])
        self.assertEqual(rows[0]["candidate_id"], "bfm-x")
        self.assertEqual(result["name_lookups"][0]["disposition"]["state"], "below_display_limit")
        self.assertEqual(result["name_lookups"][1]["disposition"]["state"], "returned")

    def test_alias_collision_across_indexes_stays_ambiguous(self):
        self.q["candidate_roles"].append("coding_agents")
        self.q["search"].update(indexes=self.q["candidate_roles"], candidate_names=["CAE"])
        self.path.write_text(json.dumps([{"id": "rca-other", "current_name": "CAE"}]))
        r = search_catalogues(self.q, {"foundation_models": FIXTURES / "foundation.json",
                                      "coding_agents": self.path})
        self.assertEqual(r["name_lookups"][0]["state"], "ambiguous")
        self.assertEqual(r["summary"]["returned_records"], 0)
