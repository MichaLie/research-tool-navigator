# Retrieval contract — Navigator 0.2.0

This release changes result semantics and adds provenance and diagnostics. It
accepts query-profile schema version 0.1.0; `constraints.cost_basis` is optional.
Existing schema-conforming profiles continue to work. Previously accepted values
that violated the schema (such as overlong domain strings) now fail validation.

## Catalogue observations

Each of the seven constraint dimensions is present in every returned candidate.
`cost_basis` qualifies the budget rather than creating an eighth criterion.

| State | Meaning |
|---|---|
| `supportive` | Explicit catalogue fields support this criterion within their stated scope; current evidence still needs review |
| `conditional` | A component, route, backend, plan or other configuration must be identified and verified |
| `conflicting` | Explicit catalogue evidence conflicts with the requested condition |
| `unknown` | The available structured evidence does not settle the requirement |
| `not_requested` | The query imposes no condition on this dimension |

Every observation includes the requested value, basis, raw relevant catalogue
fields, evidence scope and next check. These states neither filter results nor
aggregate into a suitability score. Absence of a constraint does not require its
opposite. Public/synthetic queries map to the existing nonsensitive suitability
field; personal and special-category queries map to their corresponding fields.
Anonymization is not assumed to establish a nonsensitive data class.

Foundation-model prose may mix code, weights and data licences. It is not parsed
into an open-source software claim. Open-data access in the agent catalogue also
does not establish a software licence. Coding-source licence status overrides a
broad openness label; confirmed open-source software can be supportive, open-core
can be conditional, and source-available/proprietary status conflicts with an
open-source requirement. Component-level verification remains necessary.

`runs_locally` alone is insufficient for a supportive local-processing observation.
A recorded local interface with backend or other route uncertainty is conditional.
Only the conjunction of local running, local data handling and explicit absence
of backend dependence supports the catalogue-level local observation.

Current catalogues do not provide consistently structured account requirements,
comparable route-specific costs or quantitative compute floors. Those requested
dimensions are unknown, accompanied by relevant prose and a specific next check.
The engine does not estimate them from keywords or invent numeric requirements.

## Retrieval and diagnostics

Term and field weights remain visible. Aliases have weight 8 in each index;
therefore alias coverage can change the result order. Benchmarks and model
platforms retain distinct roles. No semantic ranking model has been added.

`match_basis` distinguishes `curated_terms` (a compiled domain, outcome, synonym
or required term matched), `explicit_nomination` (only the nomination supplied a
match), and `original_wording_only` (only raw question words matched). Per-index
counts expose broad lexical leads, including indexes with no compiled-term
matches. These are retrieval explanations, not evidence-strength classifications.

`diagnostics_by_index` reports lexical exclusions and their matched/missing terms,
zero-match counts, and identities/positions of candidates below the display limit.
`nomination_dispositions` preserves the order of explicit nominations and reports
`returned`, `excluded`, `below_display_limit`, `held`, `retired_id` or `absent`.
An absent well-formed ID no longer aborts the whole query. Invalid IDs or IDs from
unselected indexes still fail profile validation. Naming a candidate does not
bypass the researcher's hard lexical filters.

Foundation held records and autonomous-agent retired IDs are read when their
registers are present beside the selected catalogue. Their reasons, replacement
or reconsideration information, source file and checksum accompany dispositions.
They remain outside retrieved canonical candidates. There is no corresponding
standard coding-agent register at this checkpoint; absence does not establish
that a tool was discontinued. Registers are separately identified supplemental
evidence, not additional entries in the canonical data count.

## Schemas and snapshots

Canonical sidecar schemas are validated using the bounded vocabulary implemented
in `scripts/schema_checks.py`: types, local references, object properties,
required/additional properties, arrays and uniqueness, string lengths/patterns,
enum/const, numeric limits and date/date-time/URI formats. This is not a general
JSON Schema engine. Unsupported keywords or external references fail explicitly,
even in unused schema branches. A future schema expansion may require an adapter
update. JSON rejects duplicate keys and non-finite numbers.

Snapshots record exact data, schema and metadata hashes, catalogue version/date,
release URL, source URL and registry provenance. State is one of:

| State | Meaning |
|---|---|
| `matches_release_manifest` | Counts, version/date, release reference, canonical bytes and generated schema/data checksums agree with the supplied manifest |
| `local_draft` | The local source differs from a supplied manifest or its generated metadata; differences are listed |
| `release_declared_unchecked` | Release metadata is present but no portal manifest was supplied |
| `unbound` | A release binding cannot be established |

A pinned release source URL is supplied only when manifest binding succeeds.
Metadata-free files remain usable for explicit local inputs and fixtures, with
`identity_only_no_schema` prominently reported. Neither these files nor local
drafts silently become validated published snapshots. Ordinary search is offline;
manifest comparison does not itself verify the live GitHub release.

The standalone fetch helper reads the public portal manifest, downloads the
matching tagged catalogue files plus sidecars, checks the complete set, stores
it in `catalogues/snapshots/<manifest-sha256>/`, and atomically replaces the small
`current.json` pointer. A transport or validation failure leaves the previous
active pointer unchanged. No old snapshot is deleted automatically. Stored-file
hashes are checked when a downloaded snapshot is opened, including auxiliary
registers. A changed cache is rejected rather than silently used as a release.

## File boundaries and reproducibility

The CLI prevents its output from colliding with catalogue inputs, sidecars,
query profile/schema, supplied manifest, and a downloaded snapshot's pointer or
file audit. `--force` does not bypass this check; symlink and hardlink aliases are
also checked. Output uses a uniquely named temporary file and atomic replacement.

A result contains Navigator/result version 0.2.0, query-profile version, the
canonicalized profile hash, query-schema hash, catalogue and manifest provenance,
visible weights and an explicit timestamp. Supplying the same timestamp and the
same input files/profile produces identical result objects. Evidence comparison
and readiness planning remain separate human-mediated stages.
