#!/usr/bin/env python3
"""Preview public registry GETs. Add --fetch and a new --output file to save metadata.

Use only general public phrases and public software names. This helper has no
profile input. WorkflowHub receives no search words. No downloads of software,
workflow definitions, data files or registry-supplied links are performed.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
from http.client import HTTPException
import json
from pathlib import Path
import sys
import urllib.request

if __package__:
    from .registry_sources import MAX_BYTES, MAX_PAGES, SEEK, TRS, bio_url, build_snapshot, canonical
else:
    from registry_sources import MAX_BYTES, MAX_PAGES, SEEK, TRS, bio_url, build_snapshot, canonical


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch_page(url: str) -> tuple[bytes, str | None]:
    req = urllib.request.Request(url, headers={"Accept": "application/json",
                                               "User-Agent": "Research-Tool-Navigator/0.4.0-dev"})
    with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as reply:
        if reply.status != 200 or reply.geturl() != url:
            raise ValueError("Unexpected registry response")
        body = reply.read(MAX_BYTES + 1)
        if len(body) > MAX_BYTES:
            raise ValueError("Oversized registry response")
        return body, reply.headers.get("next_page")


def save_new(path: Path, payload: bytes) -> None:
    if len(payload) > MAX_BYTES:
        raise ValueError("Registry snapshot exceeds the local reader's size limit")
    path.parent.mkdir(parents=True, exist_ok=True)
    # Never replace an input, a previous capture or a symlink.
    handle = path.open("xb")
    try:
        with handle:
            handle.write(payload)
    except OSError:
        path.unlink(missing_ok=True)
        raise


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", choices=("biotools", "workflowhub"))
    parser.add_argument("--term", action="append", default=[], help="Public bio.tools method phrase (repeatable)")
    parser.add_argument("--name", action="append", default=[], help="Public bio.tools product label (repeatable)")
    parser.add_argument("--fetch", action="store_true", help="Make the displayed public metadata requests")
    parser.add_argument("--output", type=Path, help="New metadata snapshot file, required with --fetch")
    args = parser.parse_args(argv)
    queries = [("q", term) for term in args.term] + [("name", name) for name in args.name]
    try:
        if args.source == "biotools":
            if not 1 <= len(queries) <= 6 or len(queries) != len(set(queries)):
                raise ValueError("Specify 1–6 distinct public --term or --name values")
            preview = {"urls": [bio_url(kind, term) for kind, term in queries], "queries": queries}
        else:
            if queries:
                raise ValueError("WorkflowHub metadata capture takes no search terms")
            preview = {"urls": [TRS, SEEK], "queries": [],
                       "pagination": f"TRS pages by numeric offset only, up to {MAX_PAGES} pages"}
        if not args.fetch:
            print(json.dumps({"status": "preview_only", "source": args.source, **preview}, indent=2))
            return 0
        if not args.output or args.output.exists() or args.output.is_symlink():
            raise ValueError("Choose a new --output file for this capture")
        timestamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
        snapshot = build_snapshot(args.source, queries, timestamp, fetch_page)
        save_new(args.output, canonical(snapshot) + b"\n")
        print(json.dumps({"status": "saved", "source": args.source, "output": str(args.output),
                          "captured_at": timestamp, "content_sha256": snapshot["content_sha256"],
                          "pages": len(snapshot["pages"]),
                          "truncated": args.source == "biotools" and any(p["more"] for p in snapshot["pages"])}))
        return 0
    except (OSError, ValueError, HTTPException, AttributeError, IndexError, TypeError, KeyError, RecursionError) as exc:
        print(f"Registry capture unavailable ({args.source}): {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
