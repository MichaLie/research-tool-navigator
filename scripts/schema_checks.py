"""Install-free validation of the JSON Schema vocabulary used by this project.

This deliberately supports a bounded vocabulary, not arbitrary JSON Schema.
Unknown keywords, formats and external references fail closed, including in an
unused property. Updating a catalogue contract may therefore require an adapter
update. No schema can trigger network access or code execution.
"""
from __future__ import annotations

import json
import math
import re
from datetime import date, datetime
from typing import Any
from urllib.parse import urlsplit


ANNOTATIONS = {"$schema", "$id", "title", "description", "$comment", "default", "examples"}
KEYWORDS = ANNOTATIONS | {
    "$ref", "$defs", "type", "enum", "const", "properties", "required",
    "additionalProperties", "items", "minItems", "maxItems", "uniqueItems",
    "minLength", "maxLength", "pattern", "format", "minimum", "maximum",
}
TYPES = {"object", "array", "string", "number", "integer", "boolean", "null"}


class DuplicateKeyError(ValueError):
    pass


def reject_duplicate_keys(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result = {}
    for key, value in pairs:
        if key in result:
            raise DuplicateKeyError(f"Duplicate JSON key: {key}")
        result[key] = value
    return result


def decode_json(payload: bytes) -> Any:
    def invalid_constant(value: str) -> None:
        raise ValueError(f"Non-finite JSON number: {value}")
    try:
        result = json.loads(payload.decode("utf-8"), object_pairs_hook=reject_duplicate_keys,
                            parse_constant=invalid_constant)
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError("Expected valid UTF-8 JSON") from exc
    ensure_finite(result)
    return result


def ensure_finite(value: Any) -> None:
    if isinstance(value, float) and not math.isfinite(value):
        raise ValueError("Non-finite JSON number")
    if isinstance(value, dict):
        for item in value.values():
            ensure_finite(item)
    elif isinstance(value, list):
        for item in value:
            ensure_finite(item)


def json_equal(left: Any, right: Any) -> bool:
    if isinstance(left, bool) or isinstance(right, bool):
        return type(left) is type(right) and left == right
    if isinstance(left, (int, float)) and isinstance(right, (int, float)):
        return left == right
    if type(left) is not type(right):
        return False
    if isinstance(left, list):
        return len(left) == len(right) and all(json_equal(a, b) for a, b in zip(left, right))
    if isinstance(left, dict):
        return left.keys() == right.keys() and all(json_equal(left[k], right[k]) for k in left)
    return left == right


def resolve_ref(root: dict, ref: str) -> Any:
    if not isinstance(ref, str) or not ref.startswith("#/"):
        raise ValueError("Only local JSON Schema references are supported")
    value = root
    try:
        for key in ref[2:].split("/"):
            value = value[key.replace("~1", "/").replace("~0", "~")]
    except (KeyError, TypeError) as exc:
        raise ValueError(f"Unresolved schema reference: {ref}") from exc
    return value


def check_schema(schema: dict) -> None:
    def check(node: Any, ancestors: frozenset[int]) -> None:
        if isinstance(node, bool):
            return
        if not isinstance(node, dict):
            raise ValueError("Schema nodes must be objects or booleans")
        if id(node) in ancestors:
            raise ValueError("Recursive schema references are outside the supported vocabulary")
        ancestors = ancestors | {id(node)}
        unknown = set(node) - KEYWORDS
        if unknown:
            raise ValueError(f"Unsupported schema keywords: {sorted(unknown)}")
        if "type" in node:
            types = node["type"] if isinstance(node["type"], list) else [node["type"]]
            if not types or any(t not in TYPES for t in types):
                raise ValueError("Unsupported schema type")
        if node.get("format") not in {None, "date", "date-time", "uri"}:
            raise ValueError(f"Unsupported schema format: {node['format']}")
        if "pattern" in node:
            re.compile(node["pattern"])
        if "$ref" in node:
            check(resolve_ref(schema, node["$ref"]), ancestors)
        for group in ("properties", "$defs"):
            for child in node.get(group, {}).values():
                check(child, ancestors)
        for key in ("items", "additionalProperties"):
            if key in node:
                check(node[key], ancestors)
    check(schema, frozenset())


def validate_schema(value: Any, schema: dict, *, label: str = "value") -> None:
    check_schema(schema)
    ensure_finite(value)

    def matches_type(item: Any, expected: str) -> bool:
        return {
            "object": isinstance(item, dict), "array": isinstance(item, list),
            "string": isinstance(item, str), "boolean": isinstance(item, bool),
            "null": item is None,
            "number": isinstance(item, (int, float)) and not isinstance(item, bool),
            "integer": isinstance(item, (int, float)) and not isinstance(item, bool) and int(item) == item
                       if isinstance(item, (int, float)) else False,
        }[expected]

    def fail(path: str, reason: str) -> None:
        raise ValueError(f"{path}: {reason}")

    def visit(item: Any, node: Any, path: str) -> None:
        if node is True:
            return
        if node is False:
            fail(path, "not allowed by schema")
        if "$ref" in node:
            visit(item, resolve_ref(schema, node["$ref"]), path)
        if "const" in node and not json_equal(item, node["const"]):
            fail(path, f"must equal {node['const']!r}")
        if "enum" in node and not any(json_equal(item, option) for option in node["enum"]):
            fail(path, "not in the schema's allowed values")
        if "type" in node:
            types = node["type"] if isinstance(node["type"], list) else [node["type"]]
            if not any(matches_type(item, expected) for expected in types):
                fail(path, f"expected {types}")
        if isinstance(item, dict):
            for required in node.get("required", []):
                if required not in item:
                    fail(path, f"missing required field {required}")
            properties = node.get("properties", {})
            for key, child in item.items():
                visit(child, properties.get(key, node.get("additionalProperties", True)), f"{path}.{key}")
        elif isinstance(item, list):
            if len(item) < node.get("minItems", 0) or len(item) > node.get("maxItems", len(item)):
                fail(path, "array length outside schema bounds")
            if node.get("uniqueItems"):
                for pos, child in enumerate(item):
                    if any(json_equal(child, previous) for previous in item[:pos]):
                        fail(path, "duplicate array item")
            for pos, child in enumerate(item):
                visit(child, node.get("items", True), f"{path}[{pos}]")
        elif isinstance(item, str):
            if len(item) < node.get("minLength", 0) or len(item) > node.get("maxLength", len(item)):
                fail(path, "string length outside schema bounds")
            if "pattern" in node and not re.search(node["pattern"], item):
                fail(path, "does not match schema pattern")
            fmt = node.get("format")
            try:
                if fmt == "date":
                    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", item):
                        raise ValueError()
                    date.fromisoformat(item)
                elif fmt == "date-time":
                    stamp = datetime.fromisoformat(item.replace("Z", "+00:00"))
                    if "T" not in item or stamp.tzinfo is None:
                        raise ValueError()
                elif fmt == "uri":
                    parsed = urlsplit(item)
                    if not parsed.scheme or re.search(r"\s", item):
                        raise ValueError()
                    if parsed.scheme in {"http", "https"} and not parsed.netloc:
                        raise ValueError()
            except ValueError:
                fail(path, f"invalid {fmt}")
        elif isinstance(item, (int, float)) and not isinstance(item, bool):
            if item < node.get("minimum", item) or item > node.get("maximum", item):
                fail(path, "number outside schema bounds")
    visit(value, schema, label)
