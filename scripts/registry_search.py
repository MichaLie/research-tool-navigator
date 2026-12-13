"""Offline search of optional registry metadata, separate from the three local indexes."""
from __future__ import annotations

from collections import Counter
import html
from pathlib import Path
import re
import unicodedata
from urllib.parse import quote

if __package__:
    from .registry_sources import load_snapshot, SEEK
else:
    from registry_sources import load_snapshot, SEEK


METHOD = "registry-phrases-1"
NEAR = 8
DISPLAY = 5

# Deliberately limited inflections. Do not stem names, IDs, filters or arbitrary acronyms.
FORMS = {word + "s": word for word in (
    "model", "effect", "tool", "workflow", "method", "network", "dataset",
    "image", "cell", "label", "plot", "chart", "record", "file", "tree", "name",
    "sequence", "term", "measurement", "component", "interval", "report", "sample",
)}
FORMS.update({"proteomic": "proteomics", "transcriptomic": "transcriptomics",
              "analyses": "analysis", "nuclei": "nucleus", "trajectories": "trajectory"})


def label_key(value: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", value).casefold().split())


def tokens(text: str) -> list[str]:
    return re.findall(r"[^\W_]+", unicodedata.normalize("NFKC", text))


def forms(words: list[str]) -> list[str]:
    return [FORMS.get(t, t) for t in words]


def window(need: list[str], words: list[str]) -> tuple[int, int] | None:
    """Prefer a literal phrase, then the shortest window containing every token."""
    counts = Counter(need)
    left, remaining = 0, len(need)
    best = None
    for right, word in enumerate(words):
        if word not in counts:
            continue
        remaining -= int(counts[word] > 0)
        counts[word] -= 1
        while not remaining:
            size = right - left + 1
            if size == len(need) and words[left:right + 1] == need:
                return left, right + 1
            if best is None or size < best[1] - best[0]:
                best = (left, right + 1)
            first = words[left]
            left += 1
            if first in counts:
                counts[first] += 1
                remaining += int(counts[first] > 0)
    return best


def fields(record: dict):
    yield "name", record["name"]
    # Split list elements and EDAM labels, so a phrase cannot straddle two different terms.
    yield "description", html.unescape(re.sub(r"<[^>]*>", " ", record["description"]))
    for function in record.get("function", []):
        for op in function["operation"]:
            yield "operation", op["term"]
    for topic in record.get("topic", []):
        yield "topic", topic["term"]


def prepare(record: dict):
    result = []
    for field, text in fields(record):
        raw = tokens(text)
        folded = [s.casefold() for s in raw]
        result.append((field, raw, folded, forms(folded)))
    return result


def best_match(term: str, values: list, *, expand: bool = True) -> dict | None:
    original = tokens(term)
    literal = [t.casefold() for t in original]
    need = forms(literal) if expand else literal
    acronym = len(original) == 1 and re.fullmatch(r"[A-Z]{2,6}", original[0])
    best = None
    for field, raw, folded, variants in values:
        words = variants if expand else folded
        bounds = window(need, words)
        if not bounds:
            continue
        start, end = bounds
        if acronym and original[0] in raw:
            start = raw.index(original[0])
            end = start + 1
        contiguous = words[start:end] == need
        caution = None
        if acronym and original[0] != raw[start]:
            caution = "acronym_case_differs"
        elif not contiguous and end - start > NEAR:
            caution = "widely_separated_words"
        key = (bool(caution), not contiguous, field != "name", end - start, field)
        if best is None or key < best[0]:
            best = (key, {"term": term, "field": field, "span": end - start, "contiguous": contiguous,
                          "word_form_variant": bool(expand and not window(literal, folded[start:end])),
                          "excerpt": " ".join(raw[max(0, start - 4):min(start + 14, end + 4)])[:220],
                          "caution": caution})
    return best[1] if best else None


def identifier(record: dict) -> str:
    return ("biotools:" + record["biotoolsID"] if "biotoolsID" in record
            else "workflowhub:" + record["id"])


def reference(record: dict) -> dict:
    item = {"registry_id": identifier(record), "name": record["name"], "license": record.get("license")}
    if "biotoolsID" in record:
        item.update(url="https://bio.tools/" + quote(record["biotoolsID"], safe=""),
                    homepage=record["homepage"], versions=record["version"],
                    last_update=record["lastUpdate"], tool_types=record["toolType"],
                    operations=[o for f in record["function"] for o in f["operation"]],
                    topics=record["topic"])
    else:
        url = SEEK + "/" + record["id"]
        item.update(url=url, versions=[dict(v, url=url + "?version=" + v["id"]) for v in record["versions"]])
    return item


def order(item: dict) -> tuple:
    hits = item["matches"]
    return (-len(item["context_matches"]), -len(hits),
            -sum(h["contiguous"] and h["field"] == "name" for h in hits),
            -sum(h["contiguous"] and h["field"] != "name" for h in hits),
            min(h["span"] for h in hits), item["registry_id"].casefold(), item["registry_id"])


def filtered(values: list, search: dict) -> dict:
    # Preserve the confirmed lexical terms exactly, even when discovery allows variants.
    return {"missing_required": [t for t in search["required_terms"] if not best_match(t, values, expand=False)],
            "matched_exclusions": [t for t in search["excluded_terms"] if best_match(t, values, expand=False)]}


def select_records(snapshot: dict, terms: list[str], names: list[str]) -> tuple[dict, set]:
    """Name-only hits never leak into discovery. Restrict pooled pages to this search."""
    pool, discovery = {}, set()
    topics, identities = set(), set()
    for page in snapshot["pages"]:
        kind = page.get("kind")
        if kind == "q":
            if page["term"] not in terms:
                continue
            topics.add(page["term"])
        if kind == "name":
            if label_key(page["term"]) not in {label_key(n) for n in names}:
                continue
            identities.add(page["term"])
        for row in page["records"]:
            key = identifier(row)
            pool[key] = row
            if kind != "name":
                discovery.add(key)
    if snapshot["source"] == "biotools":
        has_queries = any(page["kind"] == "q" for page in snapshot["pages"])
        if (has_queries and topics != set(terms)) or not (topics or identities):
            raise ValueError("bio.tools snapshot does not cover these terms or names. Check --registry-term.")
    return pool, discovery


def check_names(names: list[str], pool: dict, search: dict) -> list[dict]:
    results = []
    for name in names:
        key = label_key(name)
        matches, related = [], []
        for record in pool.values():
            label = label_key(record["name"])
            if label == key:
                rules = filtered(prepare(record), search)
                matches.append(dict(reference(record), filters=rules, excluded=any(rules.values())))
            elif len(key) >= 3 and re.search(r"(?<!\w)" + re.escape(key) + r"(?!\w)", label):
                related.append({"registry_id": identifier(record), "name": record["name"]})
        state = "ambiguous" if len(matches) > 1 else "label_match_unverified" if matches else "unresolved"
        results.append({"name": name, "state": state, "label_matches": matches,
                        "related_titles": related[:DISPLAY], "related_title_count": len(related)})
    return results


def search_metadata(snapshot: dict, search: dict, terms: list[str], context: list[str],
                    *, expand: bool = True, defer: bool = True) -> dict:
    names = search.get("candidate_names", [])
    pool, discovery = select_records(snapshot, terms, names)
    results, weak, excluded = [], [], []
    for key in sorted(discovery):
        record = pool[key]
        values = prepare(record)
        matches = [hit for term in terms if (hit := best_match(term, values, expand=expand))]
        if not matches:
            continue
        head = {"registry_id": key, "name": record["name"]}
        rules = filtered(values, search)
        if any(rules.values()):
            excluded.append(dict(head, **rules))
            continue
        hits = [h for h in matches if not defer or not h["caution"]]
        if not hits:
            weak.append(dict(head, matches=matches))
            continue
        boosts = [h for t in context if (h := best_match(t, values, expand=expand)) and not h["caution"]]
        results.append(dict(reference(record), matches=hits, context_matches=boosts))
    results.sort(key=order)
    return {"discovery_records": len(discovery), "eligible_before_limit": len(results),
            "results": results[:DISPLAY],
            "below_display_limit": [x["registry_id"] for x in results[DISPLAY:]],
            "deferred": weak, "excluded": excluded,
            "name_checks": check_names(names, pool, search)}


def checked_terms(values: list[str]) -> list[str]:
    if len(values) > 50 or len(set(map(label_key, values))) != len(values):
        raise ValueError("Use up to 50 distinct registry terms or context phrases")
    if any(not tokens(t) or len(t) > 120 for t in values):
        raise ValueError("Registry phrases must contain searchable text and be at most 120 characters")
    return values


def registry_evidence(paths: list[Path], search: dict, terms: list[str], context: list[str]) -> dict:
    terms = checked_terms(terms or search["outcome_terms"])
    context = checked_terms(context)
    sources = {}
    for path in paths:
        snapshot, sha256 = load_snapshot(path)
        key = snapshot["source"]
        if key in sources:
            raise ValueError("Supply at most one snapshot per registry")
        receipts = [{k: v for k, v in p.items() if k != "records"} | {"returned": len(p["records"])}
                    for p in snapshot["pages"]]
        if key == "workflowhub":
            listing = snapshot["listing"]
            receipts.append({"url": listing["url"], "response_sha256": listing["response_sha256"],
                             "unique_ids_verified": len(listing["ids"])})
        discovery = key == "workflowhub" or any(p.get("kind") == "q" for p in snapshot["pages"])
        focused = search_metadata(snapshot, search, terms, context)
        # A domain preference can displace useful general tools. Preserve the literal
        # shortlist independently, without promoting distant matches into the answer.
        strict = search_metadata(snapshot, search, terms, [], expand=False, defer=False)
        primary = {item["registry_id"] for item in focused["results"]}
        deferred = {item["registry_id"] for item in focused["deferred"]}
        audit = []
        for item in strict["results"]:
            rid = item["registry_id"]
            state = "shown" if rid in primary else "deferred" if rid in deferred else "below_display_limit"
            audit.append({"registry_id": rid, "name": item["name"], "url": item["url"],
                          "focused_state": state, "matches": item["matches"]})
        sources[key] = {
            "snapshot_sha256": sha256, "captured_at": snapshot["captured_at"], "receipts": receipts,
            "upstream_truncated": key == "biotools" and any(p["more"] for p in snapshot["pages"]),
            "scope": "discovery" if discovery else "name_checks_only",
            "strict_shortlist": audit, **focused}
    return {"method": METHOD, "terms": terms, "local_context": context,
            "display_limit_per_source": DISPLAY, "max_noncontiguous_span": NEAR,
            "order": ["context matches", "task phrases", "contiguous title hits",
                      "other contiguous hits", "shortest span", "registry ID"],
            "word_forms": FORMS, "sources": sources,
            "limitations": [
                "These are provisional external leads. Primary catalogue scores and counts are unchanged.",
                "Check identity, intended use, licence, deployment, evidence and permission separately.",
                "Names and versions are metadata from the capture date. A label match can be a different project.",
            ]}
