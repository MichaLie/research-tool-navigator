#!/usr/bin/env python3
"""Fetch and activate a complete release-bound catalogue snapshot.

Only public catalogue files are downloaded. A failed refresh leaves the active
snapshot untouched. Existing local sibling repositories are never updated.
"""
from __future__ import annotations

import argparse
import json
import shutil
import sys
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

try:
    from .catalogue_sources import (CONFIG, MAX_JSON_BYTES, PORTAL_LOCK_URL, digest,
                                    pinned_url, read_json, read_snapshot, validate_lock,
                                    validate_snapshot_files)
    from .schema_checks import decode_json
except ImportError:
    from catalogue_sources import (CONFIG, MAX_JSON_BYTES, PORTAL_LOCK_URL, digest,
                                   pinned_url, read_json, read_snapshot, validate_lock,
                                   validate_snapshot_files)
    from schema_checks import decode_json

TARGET = Path(__file__).resolve().parents[1] / "catalogues"


def fetch_bytes(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "Research-Tool-Navigator/0.4.0-dev"})
    with urllib.request.urlopen(request, timeout=30) as response:
        final = urlsplit(response.geturl())
        if final.scheme != "https" or final.hostname not in {"michalie.github.io", "raw.githubusercontent.com"}:
            raise ValueError("Catalogue download redirected outside the configured public sources")
        payload = response.read(MAX_JSON_BYTES + 1)
    if len(payload) > MAX_JSON_BYTES:
        raise ValueError("Catalogue download exceeds the size limit")
    decode_json(payload)  # Reject error pages, duplicate keys and non-finite values before writing.
    return payload


def activate_snapshot(target: Path = TARGET, *, fetch=fetch_bytes) -> dict:
    if target.is_symlink():
        raise ValueError("Catalogue cache must not be a symbolic link")
    lock_bytes = fetch(PORTAL_LOCK_URL)
    lock = decode_json(lock_bytes)
    entries = validate_lock(lock)
    manifest_sha = digest(lock_bytes)
    target.mkdir(parents=True, exist_ok=True)
    snapshots = target / "snapshots"
    if snapshots.is_symlink():
        raise ValueError("Snapshot storage must not be a symbolic link")
    snapshots.mkdir(exist_ok=True)
    destination = snapshots / manifest_sha
    staging = None
    pointer_temp = None
    try:
        if not destination.exists():
            staging = Path(tempfile.mkdtemp(prefix=".staging-", dir=target))
            (staging / "portal-lock.json").write_bytes(lock_bytes)
            files = []
            for index, config in CONFIG.items():
                folder = staging / index
                folder.mkdir()
                version = entries[index]["version"]
                for name in [config["file"], "schema.json", "metadata.jsonld", *config["auxiliary"]]:
                    url = pinned_url(index, version, name)
                    payload = fetch(url)
                    decode_json(payload)
                    (folder / name).write_bytes(payload)
                    files.append({"file": f"{index}/{name}", "source_url": url, "sha256": digest(payload)})
                _, snapshot, _ = read_snapshot(folder / config["file"], index, lock=lock)
                if snapshot["snapshot_state"] != "matches_release_manifest":
                    raise ValueError(f"Release validation failed for {index}: {snapshot['binding_notes']}")
            audit = {"snapshot_format": 1, "manifest_sha256": manifest_sha,
                     "fetched_at": datetime.now(timezone.utc).isoformat(), "files": files}
            (staging / "snapshot.json").write_text(json.dumps(audit, indent=2) + "\n", encoding="utf-8")
            validate_snapshot_files(staging)
            staging.rename(destination)
            staging = None
        else:
            if destination.is_symlink():
                raise ValueError("Stored snapshot must not be a symbolic link")
            saved_lock, saved_bytes = read_json(destination / "portal-lock.json")
            if saved_bytes != lock_bytes:
                raise ValueError("Stored release manifest is corrupt")
            validate_snapshot_files(destination)
            for index, config in CONFIG.items():
                _, snapshot, _ = read_snapshot(destination / index / config["file"], index, lock=saved_lock)
                if snapshot["snapshot_state"] != "matches_release_manifest":
                    raise ValueError(f"Stored snapshot is corrupt: {index}")
        pointer = target / "current.json"
        if pointer.is_symlink():
            raise ValueError("Snapshot pointer must not be a symbolic link")
        declaration = {"snapshot": f"snapshots/{manifest_sha}", "manifest_sha256": manifest_sha}
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=target, prefix=".current-", delete=False) as handle:
            pointer_temp = Path(handle.name)
            handle.write(json.dumps(declaration, indent=2) + "\n")
        pointer_temp.replace(pointer)
        return {"status": "activated", "pointer": str(pointer), "manifest_sha256": manifest_sha,
                "catalogues": [{"index": index, "version": entries[index]["version"],
                                "record_count": entries[index]["record_count"], "sha256": entries[index]["sha256"]}
                               for index in CONFIG]}
    finally:
        if staging is not None:
            shutil.rmtree(staging)
        if pointer_temp is not None:
            pointer_temp.unlink(missing_ok=True)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target", type=Path, default=TARGET, help="Local cache directory")
    args = parser.parse_args(argv)
    try:
        report = activate_snapshot(args.target)
    except (OSError, ValueError) as exc:
        print(f"error: {exc}; the previous active snapshot was not replaced", file=sys.stderr)
        return 2
    print(json.dumps(report, indent=2))
    print("\nInspect with: python3 scripts/navigator.py stats --snapshot " + str(args.target / "current.json"))
    print("Search with: python3 scripts/navigator.py search --snapshot " + str(args.target / "current.json")
          + " --profile <query-profile.json> --output runs/<request-id>/retrieval-results.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
