#!/usr/bin/env python3
"""Transparent read-only retrieval across the three research-tool catalogues.

The search score orders catalogue retrieval only. It is intentionally not a
suitability score, scientific assessment, or recommendation.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import tempfile
import re
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable


try:
    from .schema_checks import DuplicateKeyError, reject_duplicate_keys, decode_json, validate_schema
    from .constraint_rules import constraint_observations, validate_constraint_scopes
    from .catalogue_sources import (catalogue_correction, input_paths, read_json, read_snapshot,
                                    record_url, resolve_snapshot, validate_lock)
    from .registry_search import registry_evidence
except ImportError:  # Direct CLI execution.
    from schema_checks import DuplicateKeyError, reject_duplicate_keys, decode_json, validate_schema
    from constraint_rules import constraint_observations, validate_constraint_scopes
    from catalogue_sources import (catalogue_correction, input_paths, read_json, read_snapshot,
                                   record_url, resolve_snapshot, validate_lock)
    from registry_search import registry_evidence


VERSION = "0.4.0-dev"
PROFILE_VERSION = "0.1.0"
PROJECT_ROOT = Path(__file__).resolve().parents[1]
WORKSPACE_ROOT = PROJECT_ROOT.parent

INDEXES = ("foundation_models", "autonomous_agents", "coding_agents")
DEFAULT_CATALOGUES = {
    "foundation_models": WORKSPACE_ROOT / "Foundation_models" / "models_final.json",
    "autonomous_agents": WORKSPACE_ROOT / "Autonomous_Agents" / "agents_final.json",
    "coding_agents": WORKSPACE_ROOT / "Coding_Agents" / "tools.json",
}
ID_PREFIX = {
    "foundation_models": "bfm-",
    "autonomous_agents": "asa-",
    "coding_agents": "rca-",
}
ROLE_LABEL = {
    "foundation_models": "foundation model",
    "autonomous_agents": "autonomous scientific agent",
    "coding_agents": "coding or data agent",
}

FIELD_WEIGHTS = {
    "foundation_models": {
        "id": 10.0,
        "name": 9.0,
        "aliases": 8.0,
        "modality": 7.0,
        "use_cases": 7.0,
        "io": 6.0,
        "description": 4.0,
        "status": 1.5,
    },
    "autonomous_agents": {
        "aliases": 8.0,
        "id": 10.0,
        "name": 9.0,
        "domain": 7.0,
        "category": 6.0,
        "outputs": 7.0,
        "inputs": 5.0,
        "notes": 4.0,
        "access": 1.5,
        "autonomy": 1.0,
    },
    "coding_agents": {
        "aliases": 8.0,
        "id": 10.0,
        "name": 9.0,
        "current_name": 9.0,
        "use_cases": 7.0,
        "type": 5.0,
        "capability": 4.0,
        "notes": 3.0,
        "suitability_notes": 3.0,
        "deployment": 2.0,
        "model_backend": 2.0,
        "data_handling_note": 1.5,
        "openness": 1.5,
        "runs_locally": 1.0,
    },
}

DISPLAY_FIELDS = {
    "foundation_models": ("aliases", "modality", "description", "io", "use_cases", "status", "year", "verified",
                          "noncommercial", "audit_state", "audit_note", "audit_source"),
    "autonomous_agents": ("aliases", "category", "domain", "inputs", "outputs", "access", "access_evidence",
                          "autonomy", "notes", "verified"),
    "coding_agents": ("aliases", "current_name", "vendor", "type", "deployment", "openness", "runs_locally",
                      "use_cases", "data_handling", "pricing", "verified", "license_status", "software_license",
                      "backend_dependent", "model_backend", "suitability", "suitability_notes", "data_handling_note",
                      "tier_gate", "special_route", "notes", "status"),
}


# A lexical hit on a task field is still only a lead. Keep care with prose
# about deployment, telemetry or access, which may describe a limitation.
TASK_FIELDS = {
    "foundation_models": ("name", "aliases", "modality", "use_cases", "io", "description"),
    "autonomous_agents": ("name", "aliases", "category", "domain", "inputs", "outputs"),
    "coding_agents": ("name", "current_name", "aliases", "type", "capability", "use_cases"),
}
REVIEW_ORDER = ("named", "task_field", "context_only", "wording_only")

QUERY_WEIGHTS = {
    "required": 8.0,
    "outcome": 6.0,
    "domain": 5.0,
    "synonym": 2.5,
    "research_need": 0.5,
}

STOPWORDS = {
    "about",
    "after",
    "also",
    "and",
    "are",
    "can",
    "could",
    "for",
    "from",
    "have",
    "into",
    "need",
    "research",
    "researcher",
    "should",
    "that",
    "the",
    "their",
    "this",
    "tool",
    "tools",
    "using",
    "want",
    "with",
    "would",
}

SECRET_PATTERNS = (
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    re.compile(r"\bghp_[A-Za-z0-9]{20,}\b"),
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"),
    re.compile(r"\bsk-[A-Za-z0-9]{20,}\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
)


def load_json(path: Path, *, max_bytes: int | None = None) -> Any:
    value, _ = read_json(path, **({"max_bytes": max_bytes} if max_bytes is not None else {}))
    return value


def canonical_json_bytes(value: Any) -> bytes:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")


def sha256_bytes(value: bytes) -> str:
    return hashlib.sha256(value).hexdigest()


def sha256_path(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def iter_strings(value: Any) -> Iterable[str]:
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            yield from iter_strings(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from iter_strings(item)


def assert_metadata_only(profile: dict[str, Any]) -> None:
    for text in iter_strings(profile):
        for pattern in SECRET_PATTERNS:
            if pattern.search(text):
                raise ValueError("Query profile contains credential- or secret-shaped content")

        compact = re.sub(r"\s+", "", text).upper()
        if len(compact) >= 80 and re.fullmatch(r"[ACGTUN]+", compact):
            raise ValueError("Query profile appears to contain a nucleotide sequence; describe modality and scale instead")

        for token in re.findall(r"[A-Za-z]+", text):
            if len(token) >= 100 and re.fullmatch(r"[ACDEFGHIKLMNPQRSTVWYBXZJUO]+", token.upper()):
                raise ValueError("Query profile appears to contain an amino-acid sequence; describe modality and scale instead")

        for token in re.findall(r"[A-Za-z0-9+/=]+", text):
            if len(token) >= 256 and re.fullmatch(r"[A-Za-z0-9+/]+={0,2}", token):
                raise ValueError("Query profile appears to contain a base64-like payload")


def validate_profile(profile: Any) -> dict[str, Any]:
    # The published schema is the single structural contract. The checks below
    # express cross-field relationships and payload policy, not a second schema.
    schema = load_json(PROJECT_ROOT / "schemas" / "query-profile.schema.json")
    validate_schema(profile, schema, label="query_profile")
    validate_constraint_scopes(profile["constraints"])
    if set(profile["candidate_roles"]) != set(profile["search"]["indexes"]):
        raise ValueError("candidate_roles and search.indexes must contain the same indexes")
    allowed_prefixes = {ID_PREFIX[index] for index in profile["search"]["indexes"]}
    if any(not any(candidate_id.startswith(prefix) for prefix in allowed_prefixes)
           for candidate_id in profile["search"]["explicit_candidate_ids"]):
        raise ValueError("An explicit candidate ID does not belong to a selected index")
    for key in ("domain_terms", "outcome_terms", "synonyms", "required_terms", "excluded_terms"):
        if any(not normalize_text(term) for term in profile["search"][key]):
            raise ValueError(f"search.{key} contains a term with no searchable characters")
    assert_metadata_only(profile)
    return profile


def normalize_text(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).casefold()
    normalized = "".join(character for character in normalized if not unicodedata.combining(character))
    return " ".join(re.findall(r"[a-z0-9]+", normalized))


def scalar_text(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, bool):
        return ["true" if value else "false"]
    if isinstance(value, (str, int, float)):
        return [str(value)]
    if isinstance(value, list):
        result: list[str] = []
        for item in value:
            result.extend(scalar_text(item))
        return result
    if isinstance(value, dict):
        result = []
        for key, item in value.items():
            result.append(str(key).replace("_", " "))
            result.extend(scalar_text(item))
        return result
    return []


def searchable_fields(index: str, record: dict[str, Any]) -> dict[str, str]:
    result: dict[str, str] = {}
    for field in FIELD_WEIGHTS[index]:
        values = scalar_text(record.get(field))
        if values:
            result[field] = " ".join(values)
    return result


def term_match(term: str, text: str) -> float:
    normalized_term = normalize_text(term)
    normalized_text = normalize_text(text)
    if not normalized_term or not normalized_text:
        return 0.0
    term_tokens = normalized_term.split()
    text_tokens = set(normalized_text.split())
    if f" {normalized_term} " in f" {normalized_text} ":
        return 1.5
    if all(token in text_tokens for token in term_tokens):
        return 1.0
    return 0.0


def raw_query_terms(research_need: str) -> list[str]:
    terms: list[str] = []
    for token in normalize_text(research_need).split():
        if len(token) < 3 or token in STOPWORDS or token.isdigit():
            continue
        if token not in terms:
            terms.append(token)
    return terms[:40]


def compile_query_terms(profile: dict[str, Any]) -> list[dict[str, Any]]:
    sources = {
        "required": profile["search"]["required_terms"],
        "outcome": profile["search"]["outcome_terms"],
        "domain": profile["search"]["domain_terms"],
        "synonym": profile["search"]["synonyms"],
        "research_need": raw_query_terms(profile["research_need"]),
    }
    merged: dict[str, dict[str, Any]] = {}
    for category, terms in sources.items():
        for term in terms:
            normalized = normalize_text(term)
            if not normalized:
                continue
            item = merged.setdefault(normalized, {"term": term, "normalized": normalized, "categories": [], "weight": 0.0})
            item["categories"].append(category)
            if QUERY_WEIGHTS[category] > item["weight"]:
                item["term"] = term
                item["weight"] = QUERY_WEIGHTS[category]
    return sorted(merged.values(), key=lambda item: (-item["weight"], item["normalized"]))


def registry_notice(index: str, entry: dict) -> dict:
    """Return the explanation and its provenance without repeating the alias list."""
    notice = dict(entry, index=index)
    notice.pop("aliases", None)
    return notice


# The biological catalogue explicitly routes this short name to a second record.
# These are choices for a question, never extra aliases or automatic nominations.
SHARED_NAMES = {
    "storm": (
        "Do you mean the spatial transcriptomics model or Stanford OVAL’s literature research tool?",
        (("foundation_models", "bfm-storm", "STORM · spatial transcriptomics"),
         ("autonomous_agents", "asa-storm-stanford-oval", "STORM · Stanford OVAL literature research")),
    ),
}


def resolve_names(names: list[str], sources: dict) -> list[dict]:
    """Resolve whole labels across the selected catalogues before any hard filters."""
    def fold(label: str) -> str:
        return " ".join(unicodedata.normalize("NFKC", label).casefold().split())

    if not names:
        return []
    labels, held = {}, {}
    active_ids = set()
    for index, (records, _, registry) in sources.items():
        for row in records:
            active_ids.add(row["id"])
            url = record_url(index, row["id"])
            for field in ("name", "current_name", "aliases"):
                for label in iter_strings(row.get(field)):
                    label_map = labels.setdefault(fold(label), {})
                    label_map.setdefault(row["id"], {"candidate_id": row["id"], "index": index,
                                                     "field": field, "label": label,
                                                     "catalogue_url": url})
        for entry in registry.values():
            if entry["state"] == "held":
                notice = registry_notice(index, entry)
                for label in [entry["name"], *entry["aliases"]]:
                    held.setdefault(fold(label), {})[entry["candidate_id"]] = notice
    outcomes = []
    for name in names:
        key = fold(name)
        matches = list(labels.get(key, {}).values())
        notices = list(held.get(key, {}).values())
        if len(matches) + len(notices) > 1:
            state = "ambiguous"
        elif matches:
            state = "resolved"
        else:
            state = "held" if notices else "unresolved"
        outcome = {"name": name, "state": state, "matches": matches}
        if notices:
            outcome["register_matches"] = notices
        if key in SHARED_NAMES:
            question, options = SHARED_NAMES[key]
            if any(cid in active_ids for _, cid, _ in options):
                outcome.update(state="ambiguous", clarification=question, clarification_options=[
                    {"index": index, "candidate_id": cid, "label": label, "catalogue_url": record_url(index, cid),
                     "in_selected_snapshot": cid in active_ids} for index, cid, label in options
                ])
        if outcome["state"] == "unresolved" and len(key) >= 3:
            # A label fragment can suggest where to look. It never nominates a record.
            pattern = re.compile(r"(?<!\w)" + re.escape(key) + r"(?!\w)")
            outcome["related_ids"] = sorted({cid for label, ids in labels.items()
                                             if pattern.search(label) for cid in ids})
        outcomes.append(outcome)
    return outcomes


def record_match(index: str, record: dict[str, Any], query_terms: list[dict[str, Any]]) -> tuple[float, list[dict[str, Any]]]:
    fields = searchable_fields(index, record)
    matched: list[dict[str, Any]] = []
    score = 0.0
    for query in query_terms:
        best_contribution = 0.0
        best_fields: list[str] = []
        for field, text in fields.items():
            match_strength = term_match(query["term"], text)
            if not match_strength:
                continue
            contribution = query["weight"] * FIELD_WEIGHTS[index][field] * match_strength
            if contribution > best_contribution:
                best_contribution = contribution
                best_fields = [field]
            elif contribution == best_contribution:
                best_fields.append(field)
        if best_contribution:
            score += best_contribution
            # Check separate values to avoid constructing a phrase across two list items.
            task_fields = []
            if set(query["categories"]) - {"research_need"}:
                task_fields = [field for field in TASK_FIELDS[index]
                               if any(term_match(query["term"], value) == 1.5
                                      for value in iter_strings(record.get(field)))]
            matched.append({
                "term": query["term"],
                "categories": sorted(query["categories"]),
                "fields": sorted(best_fields),
                "contiguous_task_fields": task_fields,
                "contribution": round(best_contribution, 3),
            })
    return round(score, 3), matched


def record_contains_term(index: str, record: dict[str, Any], term: str) -> bool:
    return any(term_match(term, text) for text in searchable_fields(index, record).values())


def collect_urls(value: Any) -> list[str]:
    urls: list[str] = []
    for text in iter_strings(value):
        if text.startswith(("https://", "http://")) and text not in urls:
            urls.append(text)
    return urls[:30]



def display_path(path: Path) -> str:
    resolved = path.resolve()
    for root in (WORKSPACE_ROOT, PROJECT_ROOT):
        try:
            return resolved.relative_to(root.resolve()).as_posix()
        except ValueError:
            continue
    return resolved.name


def load_catalogue(path: Path, index: str) -> list[dict[str, Any]]:
    records, _, _ = read_snapshot(path, index)
    return records


def candidate_role(index: str, record: dict[str, Any]) -> str:
    if record.get("modality") == "benchmark" or record.get("category") == "benchmark" or record.get("autonomy") == "B":
        return "benchmark"
    if record.get("modality") == "platform":
        return "model platform"
    if index == "autonomous_agents" and record.get("access") == "list":
        return "resource collection"
    return ROLE_LABEL[index]


def candidate_summary(index: str, record: dict[str, Any]) -> dict[str, Any]:
    fields = {
        field: record[field]
        for field in DISPLAY_FIELDS[index]
        if field in record and record[field] not in (None, "", [], {})
    }
    return {
        "candidate_id": record["id"],
        "name": record.get("name") or record.get("current_name") or record["id"],
        "index": index,
        "role": candidate_role(index, record),
        "catalogue_url": record_url(index, record["id"]),
        "catalogue_fields": fields,
        "source_urls": collect_urls(record),
    }


def parse_generated_at(value: str | None) -> str:
    if value is None:
        return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    validate_schema(value, {"type": "string", "format": "date-time"}, label="generated_at")
    return value


def search_catalogues(
    profile: dict[str, Any],
    catalogue_paths: dict[str, Path],
    *,
    limit_per_index: int = 10,
    generated_at: str | None = None,
    portal_lock: Path | None = None,
) -> dict[str, Any]:
    validate_profile(profile)
    if isinstance(limit_per_index, bool) or not isinstance(limit_per_index, int) or not 1 <= limit_per_index <= 50:
        raise ValueError("limit_per_index must be between 1 and 50")
    lock = None
    manifest = None
    if portal_lock is not None:
        lock, payload = read_json(portal_lock)
        validate_lock(lock)
        manifest = {"source_file": display_path(portal_lock), "sha256": sha256_bytes(payload),
                    "generated": lock["generated"], "verification_scope": "supplied_manifest_no_network"}

    query_terms = compile_query_terms(profile)
    required_terms = profile["search"]["required_terms"]
    excluded_terms = profile["search"]["excluded_terms"]
    explicit_ids = set(profile["search"]["explicit_candidate_ids"])
    sources = {i: read_snapshot(catalogue_paths[i], i, lock=lock) for i in profile["search"]["indexes"]}
    name_lookups = resolve_names(profile["search"].get("candidate_names", []), sources)
    named_ids = explicit_ids | {lookup["matches"][0]["candidate_id"] for lookup in name_lookups
                                if lookup["state"] == "resolved"}
    dispositions = {}
    results_by_index = {}
    diagnostics = {}
    snapshots = []
    total_matching = 0

    for index in profile["search"]["indexes"]:
        path = catalogue_paths[index]
        records, snapshot, registry = sources[index]
        snapshot["source_file"] = display_path(path)
        candidates = []
        excluded = []
        unmatched = 0
        for record in records:
            candidate_id = record["id"]
            required_missing = [term for term in required_terms if not record_contains_term(index, record, term)]
            excluded_hits = [term for term in excluded_terms if record_contains_term(index, record, term)]
            if required_missing or excluded_hits:
                explanation = {"candidate_id": candidate_id, "name": record.get("name", candidate_id),
                               "index": index, "state": "excluded", "required_terms_missing": required_missing,
                               "excluded_terms_matched": excluded_hits}
                excluded.append(explanation)
                if candidate_id in named_ids:
                    dispositions[candidate_id] = explanation
                continue
            score, matched_terms = record_match(index, record, query_terms)
            if candidate_id in named_ids:
                score += 1000.0
                reason = "explicit_candidate_id" if candidate_id in explicit_ids else "resolved_candidate_name"
                matched_terms.insert(0, {"term": candidate_id, "categories": [reason], "fields": ["id"],
                                         "contiguous_task_fields": [], "contribution": 1000.0})
            if score <= 0:
                unmatched += 1
                continue
            candidate = candidate_summary(index, record)
            curated_match = any(set(term["categories"]) & {"required", "outcome", "domain", "synonym"}
                                for term in matched_terms)
            named = candidate_id in named_ids
            match_basis = "curated_terms" if curated_match else ("explicit_nomination" if named else "original_wording_only")
            has_task_phrase = any(term["contiguous_task_fields"] for term in matched_terms)
            group = ("named" if named else "task_field" if has_task_phrase else
                     "context_only" if curated_match else "wording_only")
            correction = catalogue_correction(index, record, snapshot["catalogue_version"])
            if correction:
                candidate["catalogue_correction"] = correction
            access_note = correction["message"] if correction and correction["field"] == "access" else None
            candidate.update(retrieval_score=round(score, 3), matched_terms=matched_terms,
                             match_basis=match_basis, review_group=group, has_task_phrase=has_task_phrase,
                             constraint_observations=constraint_observations(
                                 index, record, profile["constraints"], access_correction=access_note))
            candidates.append(candidate)
        candidates.sort(key=lambda item: (REVIEW_ORDER.index(item["review_group"]),
                                         -item["retrieval_score"], item["candidate_id"]))
        total_matching += len(candidates)
        selected = candidates[:limit_per_index]
        below_limit = []
        for position, candidate in enumerate(candidates, start=1):
            state = "returned" if position <= limit_per_index else "below_display_limit"
            explanation = {"candidate_id": candidate["candidate_id"], "name": candidate["name"],
                               "index": index, "state": state, "position": position, "limit_per_index": limit_per_index,
                               "review_group": candidate["review_group"]}
            if state == "returned":
                candidate["retrieval_position_within_index"] = position
            else:
                below_limit.append(explanation)
            if candidate["candidate_id"] in named_ids:
                dispositions[candidate["candidate_id"]] = explanation
        for candidate_id in sorted(explicit_ids):
            if candidate_id.startswith(ID_PREFIX[index]) and candidate_id not in dispositions:
                if candidate_id in registry:
                    dispositions[candidate_id] = registry_notice(index, registry[candidate_id])
                else:
                    dispositions[candidate_id] = {
                        "candidate_id": candidate_id, "index": index, "state": "absent",
                        "reason": "ID is absent from this catalogue and any available held/retired-ID register.",
                    }
        results_by_index[index] = selected
        diagnostics[index] = {"excluded": excluded, "excluded_count": len(excluded),
                              "review_group_counts": {group: sum(c["review_group"] == group for c in candidates)
                                                      for group in REVIEW_ORDER},
                              "task_phrase_count": sum(c["has_task_phrase"] for c in candidates),
                              "no_lexical_match_count": unmatched, "below_display_limit": below_limit,
                              "truncated_count": len(below_limit), "limit_per_index": limit_per_index,
                              "match_basis_counts": {basis: sum(c["match_basis"] == basis for c in candidates)
                                                     for basis in ("curated_terms", "explicit_nomination", "original_wording_only")}}
        snapshot.update(matching_record_count_before_limit=len(candidates), returned_record_count=len(selected))
        snapshots.append(snapshot)
    for lookup in name_lookups:
        if lookup["state"] == "resolved":
            lookup["disposition"] = dispositions[lookup["matches"][0]["candidate_id"]]
    returned = sum(len(items) for items in results_by_index.values())
    return {
        "schema_version": VERSION, "navigator_version": VERSION,
        "query_profile_version": profile["schema_version"], "generated_at": parse_generated_at(generated_at),
        "request_id": profile["request_id"], "query_profile_sha256": sha256_bytes(canonical_json_bytes(profile)),
        "query_schema_sha256": sha256_path(PROJECT_ROOT / "schemas" / "query-profile.schema.json"),
        "method": {"name": "transparent_weighted_lexical_retrieval", "retrieval_ordering_performed": True,
                   "suitability_ranking_performed": False, "winner_selected": False,
                   "constraint_observations_filter_candidates": False,
                   "review_order": list(REVIEW_ORDER), "nomination_bonus": 1000,
                   "task_fields": {i: list(TASK_FIELDS[i]) for i in sources},
                   "query_term_weights": QUERY_WEIGHTS,
                   "field_weights": {index: FIELD_WEIGHTS[index] for index in profile["search"]["indexes"]},
                   "compiled_terms": query_terms},
        "catalogue_manifest": manifest, "catalogue_snapshots": snapshots, "results_by_index": results_by_index,
        "diagnostics_by_index": diagnostics,
        "name_lookups": name_lookups,
        "nomination_dispositions": [dispositions[candidate_id] for candidate_id in profile["search"]["explicit_candidate_ids"]],
        "summary": {"matching_records_before_limit": total_matching, "returned_records": returned,
                    "zero_results": returned == 0, "truncated_records": total_matching - returned},
        "limitations": [
            "Retrieval is lexical and depends on the confirmed terms and catalogue wording.",
            "The retrieval score orders discovery results only; it is not a suitability or evidence score.",
            "Constraint observations reflect catalogue evidence, not current verification or institutional approval.",
            "Unknown requirements remain unassessed; constraint observations do not silently exclude candidates.",
            "Manifest matching compares supplied files, not the current state of an online release.",
            "The three catalogues may be incomplete or stale; important public leads may be absent.",
            "Candidate comparison requires current public evidence and researcher-defined criteria.",
        ],
    }


def catalogue_paths_from_args(args: argparse.Namespace) -> dict[str, Path]:
    explicit = {"foundation_models": args.foundation_catalogue, "autonomous_agents": args.autonomous_catalogue,
                "coding_agents": args.coding_catalogue}
    pointer = args.snapshot
    if pointer and any(explicit.values()):
        raise ValueError("Use either --snapshot or explicit catalogue paths")
    cached = PROJECT_ROOT / "catalogues" / "current.json"
    if not pointer and not any(explicit.values()) and not all(p.exists() for p in DEFAULT_CATALOGUES.values()) and cached.exists():
        pointer = str(cached)
    if pointer:
        paths, manifest = resolve_snapshot(Path(pointer))
        if args.portal_lock and Path(args.portal_lock).resolve() != manifest.resolve():
            raise ValueError("A downloaded snapshot uses its own frozen release manifest")
        args.portal_lock = str(manifest)
        args.snapshot = pointer
        return paths
    if not args.portal_lock and (WORKSPACE_ROOT / "Portal" / "child_catalogs.lock.json").exists():
        args.portal_lock = str(WORKSPACE_ROOT / "Portal" / "child_catalogs.lock.json")
    return {index: Path(explicit[index]) if explicit[index] else default for index, default in DEFAULT_CATALOGUES.items()}


def write_json(path: Path, value: Any, *, force: bool = False, protected_paths: Iterable[Path] = ()) -> None:
    if path.is_symlink():
        raise ValueError("Output must not be a symbolic link")
    target = path.resolve()
    for source in protected_paths:
        if target == source.resolve() or (path.exists() and source.exists() and os.path.samefile(path, source)):
            raise ValueError(f"Output collides with a protected input: {source}")
    if path.exists() and not force:
        raise ValueError(f"Output already exists; use --force to replace it: {path}")
    payload = json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True, allow_nan=False) + "\n"
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, prefix=".navigator-", suffix=".tmp", delete=False) as handle:
            temporary = Path(handle.name)
            handle.write(payload)
        temporary.replace(path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def add_catalogue_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--foundation-catalogue")
    parser.add_argument("--autonomous-catalogue")
    parser.add_argument("--coding-catalogue")
    parser.add_argument("--snapshot", help="Downloaded catalogue snapshot pointer, e.g. catalogues/current.json")
    parser.add_argument("--portal-lock", help="Optional local portal release manifest; search performs no network requests")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    stats_parser = subparsers.add_parser("stats", help="Show catalogue counts and hashes")
    add_catalogue_arguments(stats_parser)

    validate_parser = subparsers.add_parser("validate-profile", help="Validate a confirmed query profile")
    validate_parser.add_argument("profile")

    search_parser = subparsers.add_parser("search", help="Search catalogues using a confirmed query profile")
    search_parser.add_argument("--profile", required=True)
    search_parser.add_argument("--limit-per-index", type=int, default=10)
    search_parser.add_argument("--generated-at")
    search_parser.add_argument("--output")
    search_parser.add_argument("--force", action="store_true")
    search_parser.add_argument("--registry-snapshot", type=Path, action="append", default=[],
                               help="Optional saved bio.tools or WorkflowHub metadata file, once per source")
    search_parser.add_argument("--registry-term", action="append", default=[],
                               help="Local registry task phrase, repeatable. Defaults to profile outcome terms")
    search_parser.add_argument("--registry-context", action="append", default=[],
                               help="Prefer task hits in this domain locally, repeatable. No network request")
    add_catalogue_arguments(search_parser)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        if args.command == "validate-profile":
            profile = load_json(Path(args.profile), max_bytes=512 * 1024)
            validate_profile(profile)
            print(json.dumps({"status": "valid", "request_id": profile["request_id"], "schema_version": PROFILE_VERSION, "navigator_version": VERSION}))
            return 0

        paths = catalogue_paths_from_args(args)
        if args.command == "stats":
            snapshots = []
            lock = load_json(Path(args.portal_lock)) if args.portal_lock else None
            for index in INDEXES:
                _, snapshot, _ = read_snapshot(paths[index], index, lock=lock)
                snapshot["source_file"] = display_path(paths[index])
                snapshots.append(snapshot)
            print(json.dumps({"schema_version": VERSION, "catalogues": snapshots}, indent=2, sort_keys=True))
            return 0

        if args.command == "search":
            if not args.registry_snapshot and (args.registry_term or args.registry_context):
                raise ValueError("Registry terms and context need a --registry-snapshot")
            profile = load_json(Path(args.profile), max_bytes=512 * 1024)
            result = search_catalogues(
                profile,
                paths,
                limit_per_index=args.limit_per_index,
                generated_at=args.generated_at,
                portal_lock=Path(args.portal_lock) if args.portal_lock else None,
            )
            if args.registry_snapshot:
                assert_metadata_only({"terms": args.registry_term, "context": args.registry_context})
                result["registry_evidence"] = registry_evidence(
                    args.registry_snapshot, profile["search"], args.registry_term, args.registry_context)
            if args.output:
                protected = [Path(args.profile), PROJECT_ROOT / "schemas" / "query-profile.schema.json",
                             *args.registry_snapshot]
                for source in paths.values():
                    protected.extend(input_paths(source))
                if args.portal_lock:
                    protected.append(Path(args.portal_lock))
                if args.snapshot:
                    protected.append(Path(args.snapshot))
                    protected.append(Path(args.portal_lock).parent / "snapshot.json")
                write_json(Path(args.output), result, force=args.force, protected_paths=protected)
                print(json.dumps({
                    "status": "written",
                    "output": str(Path(args.output)),
                    "returned_records": result["summary"]["returned_records"],
                    **({"registry_leads": {k: len(v["results"]) for k, v in
                                           result["registry_evidence"]["sources"].items()}}
                       if args.registry_snapshot else {}),
                }))
            else:
                print(json.dumps(result, indent=2, ensure_ascii=False, sort_keys=True))
            return 0


        parser.error("Unknown command")
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
