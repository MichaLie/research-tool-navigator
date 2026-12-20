"""Read-only catalogue adapters, provenance and optional release-manifest binding."""
from __future__ import annotations

import hashlib
import re
from pathlib import Path
from typing import Any

try:
    from .schema_checks import decode_json, validate_schema
except ImportError:  # Direct CLI execution.
    from schema_checks import decode_json, validate_schema


CONFIG = {
    "foundation_models": {"repo": "bio-foundation-models-wiki", "file": "models_final.json", "prefix": "bfm-",
                          "auxiliary": ["records_under_review.json", "records_under_review.schema.json"]},
    "autonomous_agents": {"repo": "autonomous-stem-agents-wiki", "file": "agents_final.json", "prefix": "asa-",
                          "auxiliary": ["deprecated_ids.json"]},
    "coding_agents": {"repo": "research-coding-agents-wiki", "file": "tools.json", "prefix": "rca-", "auxiliary": []},
}
PORTAL_LOCK_URL = "https://michalie.github.io/child_catalogs.lock.json"
MAX_JSON_BYTES = 32 * 1024 * 1024


def digest(payload: bytes) -> str:
    return hashlib.sha256(payload).hexdigest()


def read_json(path: Path, *, max_bytes: int = MAX_JSON_BYTES) -> tuple[Any, bytes]:
    if path.is_symlink():
        raise ValueError(f"Expected a regular JSON file, not a symbolic link: {path}")
    if not path.is_file() or path.stat().st_size > max_bytes:
        raise ValueError(f"Missing, non-file or oversized JSON input: {path}")
    payload = path.read_bytes()
    if len(payload) > max_bytes:
        raise ValueError(f"Oversized JSON input: {path}")
    return decode_json(payload), payload


def base_url(index: str) -> str:
    return f"https://michalie.github.io/{CONFIG[index]['repo']}/"


def validate_id(index: str, candidate_id: str) -> None:
    pattern = re.escape(CONFIG[index]["prefix"]) + r"[a-z0-9]+(?:-[a-z0-9]+)*"
    if not isinstance(candidate_id, str) or not re.fullmatch(pattern, candidate_id):
        raise ValueError(f"Invalid {index} catalogue candidate ID: {candidate_id!r}")


def record_url(index: str, candidate_id: str) -> str:
    """Open the current reader by stable ID, separately from the pinned source."""
    validate_id(index, candidate_id)
    return base_url(index) + "#" + candidate_id


def catalogue_correction(index: str, record: dict, version: str | None) -> dict | None:
    """Flag documented corrections to specific snapshots without rewriting their contents."""
    evidence = f"https://github.com/MichaLie/{CONFIG[index]['repo']}/blob"
    if (index == "autonomous_agents" and version in {"2.5.1", "2.5.2"}
            and record["id"] == "asa-science-sandboxes" and record.get("access") == "open-source"):
        return {
            "field": "access", "corrected_in": "2.5.3",
            "message": "Science Agents 2.5.3 corrected this label to platform. "
                       "The earlier open-source claim needs fresh code and licence evidence.",
            "evidence_url": evidence + "/v2.5.3/evidence/2026-12-20-access-review.md",
        }
    if (index == "foundation_models" and version == "2.5.0"
            and record["id"] in {"bfm-odesign", "bfm-omnibiote", "bfm-proteindj"}):
        return {
            "field": "sources", "corrected_in": "2.5.1",
            "message": "Biological Foundation Models 2.5.1 revised this record’s references. "
                       "Check the current entry before citing the saved links.",
            "evidence_url": evidence + "/v2.5.1/evidence/RELEASE_2026-12-20.md",
        }
    return None


def release_url(index: str, version: str) -> str:
    return f"https://github.com/MichaLie/{CONFIG[index]['repo']}/releases/tag/v{version}"


def pinned_url(index: str, version: str, filename: str) -> str:
    return f"https://raw.githubusercontent.com/MichaLie/{CONFIG[index]['repo']}/refs/tags/v{version}/{filename}"


def validate_lock(lock: Any) -> dict[str, dict]:
    validate_schema(lock, {
        "type": "object", "required": ["lock_version", "generated", "catalogs"],
        "properties": {
            "lock_version": {"const": 1}, "generated": {"type": "string", "format": "date"},
            "catalogs": {"type": "array", "minItems": 3, "maxItems": 3, "items": {
                "type": "object", "required": ["id", "version", "updated", "record_count", "data_distribution", "sha256"],
                "properties": {
                    "id": {"type": "string"}, "data_distribution": {"type": "string"},
                    "version": {"type": "string", "pattern": r"^\d+\.\d+\.\d+$"},
                    "updated": {"type": "string", "format": "date"},
                    "record_count": {"type": "integer", "minimum": 0},
                    "sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"},
                },
            }},
        },
    }, label="portal_lock")
    by_id = {entry["id"]: entry for entry in lock["catalogs"]}
    if len(by_id) != 3 or set(by_id) != {base_url(index) for index in CONFIG}:
        raise ValueError("Portal manifest must identify each of the three known catalogues exactly once")
    for index, config in CONFIG.items():
        if by_id[base_url(index)]["data_distribution"] != base_url(index) + config["file"]:
            raise ValueError("Portal manifest has an unexpected distribution URL")
    return {index: by_id[base_url(index)] for index in CONFIG}


def distribution_checksums(metadata: dict) -> dict[str, str]:
    result = {}
    for item in metadata.get("dcat:distribution", []):
        url = item.get("dcat:downloadURL", {}).get("@id")
        sha = item.get("spdx:checksum", {}).get("spdx:checksumValue")
        if url and sha:
            if url in result or not re.fullmatch(r"[a-f0-9]{64}", sha):
                raise ValueError("Duplicate distribution or invalid metadata checksum")
            result[url] = sha
    return result


def input_paths(path: Path) -> list[Path]:
    names = ["schema.json", "metadata.jsonld", "resource_metadata.json", "records_under_review.json",
             "records_under_review.schema.json", "deprecated_ids.json"]
    return [path, *(path.parent / name for name in names)]


def read_registries(path: Path, index: str) -> tuple[dict[str, dict], list[dict]]:
    found, sources = {}, []
    filename = {"foundation_models": "records_under_review.json", "autonomous_agents": "deprecated_ids.json"}.get(index)
    if not filename or not (path.parent / filename).exists():
        return found, sources
    registry_path = path.parent / filename
    data, payload = read_json(registry_path)
    source = {"source_file": registry_path.name, "sha256": digest(payload), "scope": "supplemental_registry"}
    sources.append(source)
    if index == "foundation_models":
        if not isinstance(data, dict) or not isinstance(data.get("entries"), list):
            raise ValueError("Malformed under-review register")
        if data.get("record_count") != len(data["entries"]):
            raise ValueError("Under-review register count mismatch")
        for entry in data["entries"]:
            if not isinstance(entry, dict) or not isinstance(entry.get("record"), dict) or not isinstance(entry.get("review"), dict):
                raise ValueError("Malformed held record or review")
            record, review = entry.get("record", {}), entry.get("review", {})
            candidate_id = record.get("id")
            validate_id(index, candidate_id)
            aliases = record.get("aliases", [])
            name = record.get("name")
            if not isinstance(name, str) or not name.strip() or not isinstance(aliases, list) or any(
                    not isinstance(alias, str) or not alias.strip() for alias in aliases):
                raise ValueError("Malformed held name or aliases")
            if candidate_id in found or not isinstance(review.get("reason"), str) or not review["reason"].strip():
                raise ValueError("Duplicate held ID or missing hold explanation")
            if review.get("reconsider_when") is not None and not isinstance(review["reconsider_when"], str):
                raise ValueError("Invalid reconsideration condition")
            found[candidate_id] = {"candidate_id": candidate_id, "state": "held", "name": name,
                                   "aliases": aliases, "catalogue_url": record_url(index, candidate_id),
                                   "reason": review["reason"], "reconsider_when": review.get("reconsider_when"),
                                   "registry": source}
    else:
        if not isinstance(data, list):
            raise ValueError("Malformed retired-ID register")
        for entry in data:
            if not isinstance(entry, dict):
                raise ValueError("Malformed retired-ID entry")
            candidate_id = entry.get("id")
            validate_id(index, candidate_id)
            if candidate_id in found or not isinstance(entry.get("reason"), str):
                raise ValueError("Duplicate retired ID or missing explanation")
            found[candidate_id] = {"candidate_id": candidate_id, "state": "retired_id", "reason": entry["reason"],
                                   "replacement_id": entry.get("replacement_id"), "registry": source,
                                   "catalogue_url": record_url(index, candidate_id)}
    return found, sources


def read_snapshot(path: Path, index: str, *, lock: dict | None = None) -> tuple[list[dict], dict, dict]:
    records, data_bytes = read_json(path)
    if not isinstance(records, list) or any(not isinstance(row, dict) for row in records):
        raise ValueError(f"{index} catalogue must contain an array of objects")
    ids = set()
    for row in records:
        candidate_id = row.get("id")
        validate_id(index, candidate_id)
        if candidate_id in ids:
            raise ValueError(f"Duplicate catalogue candidate ID: {candidate_id}")
        ids.add(candidate_id)

    snapshot = {"index": index, "source_file": str(path.resolve()), "sha256": digest(data_bytes),
                "record_count": len(records), "schema_validation": "identity_only_no_schema",
                "schema_id": None, "schema_sha256": None, "catalogue_version": None,
                "modified": None, "release_url": None, "source_url": None,
                "pinned_source_url": None, "snapshot_state": "unbound", "binding_notes": []}
    schema_path = path.parent / "schema.json"
    if schema_path.exists():
        schema, schema_bytes = read_json(schema_path)
        validate_schema(records, schema, label=f"{index} catalogue")
        snapshot.update(schema_validation="passed", schema_id=schema.get("$id"), schema_sha256=digest(schema_bytes))

    metadata_path = path.parent / "metadata.jsonld"
    resource_path = path.parent / "resource_metadata.json"
    checksums = {}
    if metadata_path.exists():
        metadata, payload = read_json(metadata_path)
        validate_schema(metadata, {
            "type": "object", "required": ["@id", "schema:version", "dct:modified", "dcat:distribution"],
            "properties": {
                "@id": {"const": base_url(index)}, "schema:version": {"type": "string"},
                "dct:modified": {"type": "object", "required": ["@value"], "properties": {"@value": {"type": "string", "format": "date"}}},
                "prov:wasGeneratedBy": {"type": "object", "properties": {"@id": {"type": ["string", "null"]}}},
                "dcat:distribution": {"type": "array", "items": {"type": "object", "properties": {
                    "dcat:downloadURL": {"type": "object", "properties": {"@id": {"type": "string"}}},
                    "spdx:checksum": {"type": "object", "properties": {"spdx:checksumValue": {"type": "string"}}},
                }}},
            },
        }, label="catalogue_metadata")
        if not isinstance(metadata, dict) or metadata.get("@id") != base_url(index):
            raise ValueError("Catalogue metadata identity does not match the selected index")
        snapshot.update(catalogue_version=metadata.get("schema:version"),
                        modified=metadata.get("dct:modified", {}).get("@value"),
                        release_url=metadata.get("prov:wasGeneratedBy", {}).get("@id"),
                        source_url=base_url(index) + CONFIG[index]["file"], metadata_sha256=digest(payload))
        checksums = distribution_checksums(metadata)
        for filename, sha in [(CONFIG[index]["file"], snapshot["sha256"]), ("schema.json", snapshot["schema_sha256"])]:
            if checksums.get(base_url(index) + filename) != sha or sha is None:
                snapshot["binding_notes"].append(f"Metadata checksum differs or is missing for {filename}.")
    if resource_path.exists():
        resource, payload = read_json(resource_path)
        validate_schema(resource, {
            "type": "object", "required": ["identifier", "resource_version", "modified", "release_ref"],
            "properties": {"identifier": {"const": base_url(index)}, "resource_version": {"type": "string"},
                           "modified": {"type": "string", "format": "date"}, "release_ref": {"type": ["string", "null"]}},
        }, label="resource_metadata")
        if not isinstance(resource, dict) or resource.get("identifier") != base_url(index):
            raise ValueError("Resource metadata identity does not match the selected index")
        declared = {"catalogue_version": resource.get("resource_version"), "modified": resource.get("modified"),
                    "release_url": resource.get("release_ref")}
        if metadata_path.exists() and any(snapshot[key] != value for key, value in declared.items()):
            snapshot["binding_notes"].append("Source resource metadata differs from generated JSON-LD.")
        snapshot.update(declared)
        snapshot.update(resource_metadata_sha256=digest(payload), source_url=base_url(index) + CONFIG[index]["file"])
    if snapshot["catalogue_version"] is not None:
        validate_schema(snapshot["catalogue_version"], {"type": "string", "pattern": r"^\d+\.\d+\.\d+$"}, label="catalogue_version")
    if snapshot["modified"] is not None:
        validate_schema(snapshot["modified"], {"type": "string", "format": "date"}, label="catalogue_modified")
    if snapshot["release_url"] and (not snapshot["catalogue_version"] or snapshot["release_url"] != release_url(index, snapshot["catalogue_version"])):
        raise ValueError("Release URL does not match catalogue identity and version")

    if lock is not None:
        entry = validate_lock(lock)[index]
        comparisons = {"sha256": "sha256", "record_count": "record_count", "catalogue_version": "version", "modified": "updated"}
        for key, lock_key in comparisons.items():
            if snapshot[key] != entry[lock_key]:
                snapshot["binding_notes"].append(f"{key} differs from the release manifest.")
        if snapshot["release_url"] != release_url(index, entry["version"]):
            snapshot["binding_notes"].append("Release reference differs from the release manifest.")
        if snapshot["schema_validation"] != "passed" or snapshot["schema_id"] != base_url(index) + "schema.json" or not checksums:
            snapshot["binding_notes"].append("Schema identity or generated checksum metadata is unavailable.")
        if not metadata_path.exists() and not resource_path.exists():
            snapshot["snapshot_state"] = "unbound"
        else:
            snapshot["snapshot_state"] = "local_draft" if snapshot["binding_notes"] else "matches_release_manifest"
        if snapshot["snapshot_state"] == "matches_release_manifest":
            snapshot["pinned_source_url"] = pinned_url(index, entry["version"], CONFIG[index]["file"])
    elif snapshot["binding_notes"] or (resource_path.exists() and not snapshot["release_url"]):
        snapshot["snapshot_state"] = "local_draft"
    elif snapshot["release_url"]:
        snapshot["snapshot_state"] = "release_declared_unchecked"

    registries, registry_sources = read_registries(path, index)
    if ids.intersection(registries):
        raise ValueError("A catalogue ID is both active and held or retired")
    snapshot["registry_sources"] = registry_sources
    return records, snapshot, registries


def validate_snapshot_files(directory: Path) -> None:
    audit, _ = read_json(directory / "snapshot.json")
    _, manifest_bytes = read_json(directory / "portal-lock.json")
    if not isinstance(audit, dict) or audit.get("snapshot_format") != 1 or audit.get("manifest_sha256") != digest(manifest_bytes):
        raise ValueError("Stored snapshot audit does not match its manifest")
    expected = {f"{index}/{name}" for index, config in CONFIG.items()
                for name in [config["file"], "schema.json", "metadata.jsonld", *config["auxiliary"]]}
    files = audit.get("files")
    if not isinstance(files, list) or any(not isinstance(item, dict) or not isinstance(item.get("file"), str) for item in files):
        raise ValueError("Malformed snapshot file audit")
    if len(files) != len(expected) or {item.get("file") for item in files} != expected:
        raise ValueError("Stored snapshot audit omits or duplicates an input")
    for item in files:
        path = directory / item["file"]
        if not path.resolve().is_relative_to(directory.resolve()):
            raise ValueError("Snapshot file escapes its directory")
        _, payload = read_json(path)
        if digest(payload) != item.get("sha256"):
            raise ValueError(f"Stored snapshot file checksum mismatch: {item['file']}")


def resolve_snapshot(pointer: Path) -> tuple[dict[str, Path], Path]:
    declaration, _ = read_json(pointer)
    if not isinstance(declaration, dict) or set(declaration) != {"snapshot", "manifest_sha256"}:
        raise ValueError("Malformed catalogue snapshot pointer")
    relative = declaration["snapshot"]
    if not isinstance(relative, str) or not re.fullmatch(r"snapshots/[a-f0-9]{64}", relative):
        raise ValueError("Invalid catalogue snapshot directory")
    directory = pointer.parent / relative
    if not directory.resolve().is_relative_to(pointer.parent.resolve()) or directory.is_symlink():
        raise ValueError("Snapshot directory must remain within the catalogue cache")
    manifest_path = directory / "portal-lock.json"
    manifest, payload = read_json(manifest_path)
    if digest(payload) != declaration["manifest_sha256"] or directory.name != digest(payload):
        raise ValueError("Snapshot manifest checksum mismatch")
    validate_lock(manifest)
    validate_snapshot_files(directory)
    paths = {index: directory / index / config["file"] for index, config in CONFIG.items()}
    for index, path in paths.items():
        _, snapshot, _ = read_snapshot(path, index, lock=manifest)
        if snapshot["snapshot_state"] != "matches_release_manifest":
            raise ValueError(f"Downloaded snapshot failed validation for {index}")
    return paths, manifest_path
