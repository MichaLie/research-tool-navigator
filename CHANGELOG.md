# Changelog

## 0.2.0 — 2026-09-11

- Replaced broad openness/local-running heuristics with explicit catalogue
  observations, qualification fields and complete coverage of requested constraints.
- Added alias retrieval in every index, native benchmark/platform roles, explicit
  nomination dispositions, lexical exclusion explanations and truncation details.
- Distinguished matches to compiled query terms, explicit nominations and words
  from the original question, with per-index counts for each match basis.
- Bound catalogue inputs to schemas, metadata and optional portal release manifests;
  preserved local draft and unbound input modes with visible status.
- Added complete tagged-download snapshots, validation before activation, atomic
  snapshot pointers, stored-file checks and preservation of prior snapshots.
- Used the query schema as the structural runtime contract, retained profile
  version 0.1.0 and added optional budget basis. Result version is now 0.2.0.
- Protected inputs against output collisions, including `--force`, symlinks and
  hardlinks. Added offline regressions and a GitHub test workflow.

Validation: 56 offline regression tests pass with Python site packages disabled.
The bounded schema validator agrees with an independent reference engine on 56
valid/invalid cases. A synthetic annotation query produced identical candidates,
observations and diagnostics using local and downloaded v2.2.0 catalogue inputs
(919 records across the three indexes).

Known limitation: generic words in the original question can produce broad
discovery leads. Match-basis labels expose this distinction; they do not establish
task suitability. Evaluation with unseen researcher questions remains necessary.
No candidate research tool was executed during validation.
