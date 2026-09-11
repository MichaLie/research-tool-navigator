"""Conservative catalogue observations; never an eligibility or approval gate."""
from __future__ import annotations

from typing import Any


def constraint_observations(index: str, record: dict, constraints: dict) -> list[dict[str, Any]]:
    observations = []

    def add(criterion: str, state: str, basis: str, fields: tuple[str, ...], next_check: str = "") -> None:
        observations.append({
            "criterion": criterion, "requested": constraints.get(criterion),
            "state": state, "basis": basis, "evidence_scope": "catalogue_observation",
            "catalogue_evidence": {key: record[key] for key in fields if key in record},
            "next_check": next_check,
        })

    if constraints["open_source_required"] is True:
        state = "unknown"
        basis = "The catalogue does not establish an open-source software licence for the requested artifact."
        if index == "autonomous_agents":
            access = record.get("access")
            if access == "open-source":
                state, basis = "supportive", "Catalogue explicitly classifies software access as open-source."
            elif access == "source-available":
                state, basis = "conflicting", "Catalogue distinguishes source-available software from open-source software."
            elif access == "open-data":
                basis = "Open-data access does not establish the software's openness or licence."
        elif index == "coding_agents":
            status, openness = record.get("license_status"), record.get("openness")
            if status in {"source-available", "proprietary"}:
                state, basis = "conflicting", f"Catalogue software licence status is {status}."
            elif status == "confirmed" and openness == "open-source":
                state, basis = "supportive", "Catalogue records a confirmed licence and open-source software."
            elif openness == "open-core":
                state, basis = "conditional", "Open-core components can have different terms; identify the required component."
        else:
            basis = "Foundation-model access prose may mix code, weights and data; verify the licence of each required artifact."
        add("open_source_required", state, basis,
            ("access", "access_evidence", "openness", "license_status", "software_license", "status", "noncommercial", "audit_note"),
            "Check the exact software/artifact version and its licence; catalogue classification is not a licence review.")
    else:
        add("open_source_required", "not_requested", "No open-source requirement was imposed.", ())

    if constraints["must_run_locally"] is True:
        state, basis = "unknown", "Catalogue evidence does not establish a complete local processing route."
        if index == "coding_agents":
            if record.get("runs_locally") is False:
                state, basis = "conflicting", "Catalogue marks this tool as not running locally."
            elif record.get("runs_locally") is True:
                if record.get("backend_dependent") is False and record.get("data_handling") == "local":
                    state, basis = "supportive", "Catalogue records local running and local data handling without backend dependence."
                else:
                    state, basis = "conditional", "A local interface or deployment is recorded; inference, telemetry and route configuration still require verification."
        add("must_run_locally", state, basis,
            ("runs_locally", "deployment", "backend_dependent", "model_backend", "data_handling", "data_handling_note", "tier_gate", "special_route"),
            "Confirm where processing occurs, outbound connections, required plan and the selected backend.")
    else:
        add("must_run_locally", "not_requested", "No local-only requirement was imposed.", ())

    classification = constraints["intended_data_classification"]
    class_key = {"public": "nonsensitive", "synthetic": "nonsensitive", "personal": "personal", "special_category": "special"}.get(classification)
    state, basis = "unknown", "This catalogue does not establish suitability for the intended data classification."
    if classification == "not_applicable":
        state, basis = "not_requested", "Data classification was declared not applicable."
    elif index == "coding_agents" and class_key:
        flag = record.get("suitability", {}).get(class_key)
        if flag == "no":
            state, basis = "conflicting", f"Catalogue suitability for {class_key} is 'no'."
        elif record.get("data_handling") == "unknown" and class_key != "nonsensitive":
            basis = "Data handling is explicitly unknown; a configuration flag does not resolve that uncertainty."
        elif flag in {"ok", "cfg"}:
            state = "supportive" if flag == "ok" else "conditional"
            basis = f"Catalogue suitability for {class_key} is '{flag}'; this is not approval for processing research data."
    elif classification == "anonymized":
        basis = "Anonymization is a stated intent, not verified here; the applicable data class needs clarification."
    add("intended_data_classification", state, basis,
        ("suitability", "suitability_notes", "data_handling", "data_handling_note", "special_route", "backend_dependent", "tier_gate"),
        "Verify the applicable class, route-specific controls and institutional requirements.")

    if constraints["account_allowed"] is False:
        add("account_allowed", "unknown", "Account-free access is not established by a structured catalogue field.",
            ("access", "deployment", "notes", "tier_gate"), "Check account and authentication requirements for the selected route.")
    else:
        add("account_allowed", "not_requested", "No account-free requirement was imposed.", ())
    if constraints["paid_services_allowed"] is False:
        add("paid_services_allowed", "unknown", "A free-tier mention does not establish a free route for this use.",
            ("pricing", "access", "tier_gate"), "Verify current plan limits, model charges and required features.")
    else:
        add("paid_services_allowed", "not_requested", "No restriction on paid services was imposed.", ())

    compute = constraints["available_compute"]
    add("available_compute", "unknown" if compute else "not_requested",
        "Hardware availability is recorded in the query; precise candidate requirements are not normalized in these catalogues." if compute else "No compute environment was specified.",
        ("deployment", "notes", "status"), "Check CPU/GPU, RAM, storage and network needs for the exact artifact.")
    budget = constraints["max_cost_eur"]
    basis = constraints.get("cost_basis", "unknown")
    add("max_cost_eur", "unknown" if budget is not None else "not_requested",
        f"Budget ceiling: EUR {budget}; basis: {basis}. Comparable route-specific cost is not established." if budget is not None else "No budget ceiling was imposed.",
        ("pricing", "tier_gate"),
        "Clarify the budget period (per trial, per month or total), usage, currency and current route-specific charges." if budget is not None else "")
    return observations
