"""Read-only public registry metadata. No network access or query profiles here."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from urllib.parse import quote, urlencode, urlsplit

if __package__:
    from .catalogue_sources import read_json
    from .schema_checks import decode_json, validate_schema
else:
    from catalogue_sources import read_json
    from schema_checks import decode_json, validate_schema


FORMAT = "registry-metadata-1"
BIO = "https://bio.tools/api/tool/"
TRS = "https://workflowhub.eu/ga4gh/trs/v2/tools"
SEEK = "https://workflowhub.eu/workflows"
PAGE_SIZE = 50
MAX_PAGES = 20
MAX_BYTES = 32 * 1024 * 1024


def digest(body: bytes) -> str:
    return hashlib.sha256(body).hexdigest()


def canonical(obj: object) -> bytes:
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def public_term(text: str) -> str:
    """Bound the form of public lookups. Only the operator can judge contextual sensitivity."""
    if (not isinstance(text, str) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9+.# -]{1,63}", text)
            or text.strip() != text or len(text.split()) > 6 or ".." in text
            or re.search(r"(?i)\b(?:sk-|AKIA|ghp-|github-pat|(?:patients?|password|token|secret|identifier|MRN)\b)", text)
            or re.search(r"(?i)(?:\w{30}|\d{6}|[a-z0-9-]+\.[a-z]{2,}(?:\b|$))", text)
            or re.fullmatch(r"(?i)[ACGTUN ]{12,}", text)):
        raise ValueError("Use only a short public method phrase or product name without IDs, links or private details")
    return text


def bio_url(kind: str, term: str) -> str:
    if kind not in ("q", "name"):
        raise ValueError("Unsupported bio.tools parameter")
    return BIO + "?" + urlencode({"format": "json", "per_page": PAGE_SIZE,
                                  kind: public_term(term)}, quote_via=quote)


def page_url(offset: int) -> str:
    return TRS if offset == 0 else f"{TRS}?offset={offset}"


def _check(test, reason: str) -> None:
    if not test:
        raise ValueError(f"Invalid registry metadata: {reason}")


def _text(value, required=False) -> str | None:
    _check((value is None and not required) or
           (isinstance(value, str) and (not required or value.strip())), "expected text")
    return value


def _list(items) -> list:
    _check(isinstance(items, list), "expected list")
    return items


def _labels(items) -> list:
    return [{"term": _text(item["term"], True), "uri": _text(item.get("uri"))} for item in _list(items)]


def _homepage(value):
    if not _text(value):
        return None
    try:
        parts = urlsplit(value)
        if parts.scheme in ("https", "http") and parts.hostname and not (parts.username or parts.password):
            return value
    except ValueError:
        pass
    return None


def project(row: dict, source: str) -> dict:
    """Extract evidence fields only. Drop credits, authors, emails, files and executable links."""
    result = {"name": _text(row["name"], True), "description": _text(row.get("description")) or ""}
    if source == "biotools":
        ident = _text(row["biotoolsID"], True)
        _check(re.fullmatch(r"[A-Za-z0-9_][A-Za-z0-9_.+-]*", ident), "unexpected bio.tools ID")
        result.update(
            biotoolsID=ident, homepage=_homepage(row.get("homepage")), license=_text(row.get("license")),
            lastUpdate=_text(row.get("lastUpdate")), version=[_text(x) for x in _list(row.get("version", []))],
            toolType=[_text(x, True) for x in _list(row.get("toolType", []))],
            topic=_labels(row.get("topic", [])),
            function=[{"operation": _labels(f.get("operation", []))}
                      for f in _list(row.get("function", []))],
        )
    else:
        ident = _text(row["id"], True)
        _check(re.fullmatch(r"[0-9]+", ident), "unexpected workflow ID")
        versions = []
        for v in _list(row["versions"]):
            _check(re.fullmatch(r"[0-9]+", _text(v["id"], True)), "unexpected workflow version")
            versions.append({"id": v["id"], "name": _text(v.get("name")),
                             "descriptor_type": [_text(t, True) for t in _list(v.get("descriptor_type", []))]})
        result.update(id=ident, versions=versions)
    return result


def metadata_page(source: str, url: str, payload: bytes, next_page: str | None = None) -> dict:
    """Parse only the fixed first bio.tools page or a WorkflowHub TRS page."""
    _check(len(payload) <= MAX_BYTES, "oversized page")
    obj = decode_json(payload)
    if source == "biotools":
        rows = _list(obj["list"])
        total = obj["count"]
        _check(type(total) is int and len(rows) <= total and len(rows) <= PAGE_SIZE
               and (rows or total == 0), "page count")
        more = bool(obj.get("next")) or total > len(rows)
    else:
        rows = _list(obj)
        total = len(rows)
        more = bool(next_page)
    return {"url": url, "response_sha256": digest(payload), "total": total, "more": more,
            "records": [project(r, source) for r in rows]}


def build_snapshot(source: str, queries: list[tuple[str, str]], timestamp: str, fetch) -> dict:
    """The transport receives only fixed GET URLs, never a researcher profile."""
    pages = []
    data = {"format": FORMAT, "source": source, "captured_at": timestamp, "pages": pages}
    if source == "biotools":
        _check(1 <= len(queries) <= 6 and len(set(queries)) == len(queries), "expected 1–6 distinct queries")
        requests = [(kind, term, bio_url(kind, term)) for kind, term in queries]
        for kind, term, url in requests:
            payload, _ = fetch(url)
            page = metadata_page(source, url, payload)
            pages.append(dict(page, kind=kind, term=term))
    elif source == "workflowhub" and not queries:
        offset = 0
        while True:
            _check(len(pages) < MAX_PAGES, "too many TRS pages")
            url = page_url(offset)
            payload, next_page = fetch(url)
            page = metadata_page(source, url, payload, next_page)
            pages.append(page)
            if not next_page:
                break
            offset += page["total"]
            _check(page["total"] and next_page == page_url(offset), "unexpected TRS pagination")
        payload, _ = fetch(SEEK)
        seek = decode_json(payload)
        _check(not seek["links"]["next"], "SEEK listing is paginated")
        ids = sorted(_text(item["id"], True) for item in _list(seek["data"]) if item["type"] == "workflows")
        _check(len(ids) == len(seek["data"]), "unexpected SEEK resource")
        data["listing"] = {"url": SEEK, "response_sha256": digest(payload), "ids": ids}
    else:
        raise ValueError("Choose biotools with public terms or workflowhub without terms")
    result = dict(data, content_sha256=digest(canonical(data)))
    check_snapshot(result)
    return result


def check_snapshot(data: dict) -> None:
    _check(isinstance(data, dict) and data.get("format") == FORMAT, "snapshot format")
    body = {k: v for k, v in data.items() if k != "content_sha256"}
    _check(data.get("content_sha256") == digest(canonical(body)), "snapshot hash changed")
    source = data["source"]
    _check(source in ("biotools", "workflowhub"), "unknown source")
    validate_schema(data["captured_at"], {"type": "string", "format": "date-time"}, label="captured_at")
    pages = _list(data["pages"])
    _check(1 <= len(pages) <= (6 if source == "biotools" else MAX_PAGES), "page limit")
    seen = {}
    urls = set()
    for i, page in enumerate(pages):
        records = _list(page["records"])
        _check(type(page["total"]) is int and type(page["more"]) is bool, "page metadata")
        if source == "biotools":
            url = bio_url(page["kind"], page["term"])
            _check((records or page["total"] == 0) and len(records) <= min(PAGE_SIZE, page["total"]) and
                   (page["more"] or len(records) == page["total"]), "inconsistent bio.tools page")
        else:
            url = page_url(len(seen))
            _check(page["total"] == len(records) and page["more"] == (i+1 < len(pages)), "TRS count")
        _check(page["url"] == url and url not in urls, "page URL or duplicate")
        urls.add(url)
        _check(re.fullmatch(r"[0-9a-f]{64}", page["response_sha256"]), "response hash")
        page_ids = set()
        for row in records:
            _check(row == project(row, source), "unexpected record fields")
            key = row["biotoolsID"] if source == "biotools" else row["id"]
            _check(key not in page_ids, "duplicate ID within page")
            page_ids.add(key)
            if key in seen:
                _check(source == "biotools" and row == seen[key], "inconsistent or repeated record")
            seen[key] = row
    if source == "workflowhub":
        listing = data["listing"]
        _check(listing["url"] == SEEK and re.fullmatch(r"[0-9a-f]{64}", listing["response_sha256"]),
               "SEEK receipt")
        _check(seen and sorted(seen) == listing["ids"], "TRS and SEEK workflow IDs differ")


def load_snapshot(path: Path) -> tuple[dict, str]:
    try:
        data, payload = read_json(path, max_bytes=MAX_BYTES)
        check_snapshot(data)
        return data, digest(payload)
    except (KeyError, AttributeError, IndexError, TypeError, RecursionError, UnicodeError) as exc:
        raise ValueError("Malformed registry snapshot") from exc
