# Retrieval contract — Navigator 0.4.0-dev

Query profiles still use version 0.1.0 and the same schema. Saved 0.3 results
remain historical records. Readers of 0.4 results must handle the additional
`held` name state and check the state before interpreting the number of matches.
Use the version and schema hash together when comparing saved results.

An optional `--registry-snapshot` adds a separate `registry_evidence`
object. [Registry search](REGISTRIES.md) defines its scope, public query
boundary, ordering, diagnostics and replay. The existing `summary`,
`zero_results`, nominations, observations and per-index fields always
refer to the three catalogue sources. No registry is queried by `search`.

## Catalogue observations

Each returned candidate has seven observations by default. A scoped option
replaces its legacy observation. Keep the corresponding legacy boolean null
when the scope is more precise. Conflicting explicit booleans fail validation.

| Optional field under `constraints` | Interpretation |
|---|---|
| `processing_scope` | `machine_only` keeps processing on the specified computer. `institution_only` allows institution-managed systems within the agreed boundary. Record specific machines, storage, inference and log requirements in the success criteria. |
| `account_scope` | `no_accounts` excludes sign-in. `no_external_accounts` allows institutional credentials. |
| `max_licence_cost_eur` | Adds a separate observation for licence charges. A zero licence ceiling leaves the overall budget unknown unless the researcher specifies one. |

`max_cost_eur` and `cost_basis` describe the whole route and its budget
period. Recurring licence details belong in the confirmed criteria. For trial
planning, `institutional_environment` denotes a managed environment. Reserve
`institutional_compute` for demonstrated capacity beyond a workstation.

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

The optional `search.candidate_names` holds literal names in the researcher's
wording. Enter actual public IDs separately in `explicit_candidate_ids`.
In selected catalogues, compare whole names, current names and individual
aliases after Unicode NFKC, case folding and whitespace normalisation.
Punctuation matters. Each `name_lookups` item has one of four states.

- `resolved` identifies one active entry and reports its retrieval disposition.
- `held` identifies an entry under editorial review. Read `register_matches`
  for its reason, any reconsideration condition, link and source checksum.
- `ambiguous` needs clarification. This includes shared names, two holds or
  an active label that also appears in the review register.
- `unresolved` means the available files did not establish an identity.
  For names of three or more characters, `related_ids` lists whole-word
  fragments for inspection only. Retired IDs are checked by ID alone.

`matches` contains only exact active labels. The short name STORM needs
clarification even when only one label is exact. The model reader also
points to Stanford OVAL’s tool. When either entry is in scope, `clarification`
and `clarification_options` identify both meanings. An option marked
`in_selected_snapshot: false` is a reference outside the search results.

Only a resolved name or explicit active ID can receive the 1,000-point
nomination bonus. The bonus applies once, after required and excluded terms.
A shared name can still match ordinary search terms without that bonus.

Results use four review groups in this order, then descending lexical
score and ascending ID inside each group. All groups remain searchable.

| `review_group` | Trigger |
|---|---|
| `named` | Explicit ID or a unique name lookup |
| `task_field` | A compiled term occurs as a contiguous normalised phrase within one value of a task field |
| `context_only` | A compiled match came only from other fields or separated words |
| `wording_only` | Only words from the original question matched |

`method.task_fields` lists the fields used for this check by index.
`matched_terms[].contiguous_task_fields` can include a different field
from the one contributing the highest lexical score. A named tool can
also have a task hit. `task_phrase_count` includes those records, while
`review_group_counts` counts each result once before truncation. No task
hit signals limited coverage and is distinct from a failed search or zero
matches. Neither term hits nor positions determine scientific relevance,
polarity, eligibility or transfer to a different species.

Term and field weights remain visible. Aliases have weight 8 in each index;
therefore alias coverage can change the result order. Benchmarks and model
platforms retain distinct roles. No semantic ranking model has been added.

`match_basis` distinguishes `curated_terms` (a compiled domain, outcome, synonym
or required term matched), `explicit_nomination` (nominated by name or ID
without a compiled-term match, even if some original words also matched),
and `original_wording_only` (only raw question words matched). Per-index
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

## Saved evidence and current entries

A returned candidate, exact label match or register notice includes a
`catalogue_url` based on the public ID. This link opens the reader as it is
today. The saved fields, `source_urls`, version, date, checksum and any pinned
URL describe the evidence used in the search. Looking up a label or building
the link makes no network request.

A `catalogue_correction` flags a documented issue with an older release.
It names the field, corrected version and evidence URL. Science Agents 2.5.1
and 2.5.2 labelled Science Sandboxes open-source. When that label is present,
an open-source requirement now remains `unknown` in light of the
[2.5.3 correction](https://github.com/MichaLie/autonomous-stem-agents-wiki/blob/v2.5.3/evidence/2026-12-20-access-review.md).
Three records from Biological Foundation Models 2.5.0 also carry a
[reference update](https://github.com/MichaLie/bio-foundation-models-wiki/blob/v2.5.1/evidence/RELEASE_2026-12-20.md).
These notices cover specific versions. A missing notice gives no assurance
of freshness. Scores, original evidence and saved snapshots stay intact.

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

A result contains the Navigator/result version, query-profile version, the
canonicalized profile hash, query-schema hash, catalogue and manifest provenance,
visible weights and an explicit timestamp. Supplying the same timestamp and the
same input files/profile produces identical result objects. Evidence comparison
and readiness planning remain separate human-mediated stages.
