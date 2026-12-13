import unittest
from pathlib import Path

from scripts.constraint_rules import constraint_observations
from scripts.navigator import load_json, validate_profile


FIXTURE = Path(__file__).parent / "fixtures" / "query-profile.json"


def query_with_constraints(**overrides):
    profile = load_json(FIXTURE)
    profile["constraints"].update(overrides)
    return profile


def observations(profile, record):
    validate_profile(profile)
    return {item["criterion"]: item for item in
            constraint_observations("coding_agents", record, profile["constraints"])}


class ScopedConstraintTests(unittest.TestCase):
    def test_institutional_route_and_licence_only_budget(self):
        profile = query_with_constraints(
            processing_scope="institution_only", must_run_locally=False,
            account_scope="no_external_accounts", account_allowed=True,
            available_compute=["local_cpu"], paid_services_allowed=None,
            max_licence_cost_eur=0, max_cost_eur=None,
        )
        result = observations(profile, {
            "runs_locally": False, "pricing": "Free tier",
            "notes": "Institution-managed deployments are available",
        })
        for criterion, requested in [
            ("processing_scope", "institution_only"),
            ("account_scope", "no_external_accounts"),
            ("max_licence_cost_eur", 0),
        ]:
            with self.subTest(criterion=criterion):
                self.assertEqual(result[criterion]["requested"], requested)
                self.assertEqual(result[criterion]["state"], "unknown")
                self.assertTrue(result[criterion]["next_check"])
        self.assertEqual(result["max_cost_eur"]["state"], "not_requested")
        self.assertEqual(result["paid_services_allowed"]["state"], "not_requested")
        self.assertEqual(result["available_compute"]["requested"], ["local_cpu"])

    def test_machine_and_no_account_scopes_work_with_legacy_booleans_unset(self):
        result = observations(query_with_constraints(
            processing_scope="machine_only", must_run_locally=None,
            account_scope="no_accounts", account_allowed=None,
        ), {"runs_locally": True, "backend_dependent": False, "data_handling": "local"})
        self.assertEqual(result["processing_scope"]["state"], "supportive")
        self.assertEqual(result["account_scope"]["requested"], "no_accounts")
        self.assertEqual(result["account_scope"]["state"], "unknown")
        self.assertEqual(len(result), 7)

    def test_total_and_licence_ceilings_can_coexist(self):
        result = observations(query_with_constraints(
            max_licence_cost_eur=0, max_cost_eur=120, cost_basis="per_trial",
        ), {})
        self.assertEqual(result["max_licence_cost_eur"]["requested"], 0)
        self.assertEqual(result["max_cost_eur"]["requested"], 120)
        self.assertIn("per_trial", result["max_cost_eur"]["basis"])

    def test_contradictory_legacy_flags_are_rejected(self):
        for overrides, field in [
            ({"processing_scope": "institution_only", "must_run_locally": True}, "processing_scope"),
            ({"processing_scope": "machine_only", "must_run_locally": False}, "processing_scope"),
            ({"account_scope": "no_external_accounts", "account_allowed": False}, "account_scope"),
            ({"account_scope": "no_accounts", "account_allowed": True}, "account_scope"),
        ]:
            with self.subTest(overrides=overrides):
                with self.assertRaisesRegex(ValueError, rf"constraints\.{field} conflicts"):
                    validate_profile(query_with_constraints(**overrides))

    def test_licence_ceiling_must_be_nonnegative(self):
        with self.assertRaisesRegex(ValueError, r"constraints\.max_licence_cost_eur"):
            validate_profile(query_with_constraints(max_licence_cost_eur=-1))
