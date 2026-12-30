# Changelog

## 2026-12-30 — Simplified Navigator

- One starter prompt opens the same reviewed search as the browser. The offline download remains available. Full consultations are optional.
- Compare several records and their prerequisites in one command. Selected records may come from a later search.
- Keep hardware and interface constraints separate from coding-tool location. Distinguish an object count from a segmentation mask and check the unit of the result.
- Updated the source excerpts for igraph’s graph density calculation and clarified how parallel edges affect the result.

## Earlier changes

- Added a clarification for STORM and name or alias lookups for entries
  under editorial review. The new `held` state explains why an entry is
  absent from results. Scores and filters for confirmed identities stay the same.
- Added current catalogue links alongside saved sources, notices for four
  corrected records in older releases and two examples in the guide.
  The draft result format is 0.4.0-dev. Query profiles still use 0.1.0.

- Added first-time guidance, a way to browse without a coding agent and a
  fictional consultation with a downloadable comparison. Clarified which
  parts of the search run locally and when requests leave the workspace.
- Added a first-visit usability test for researchers.

- Added optional local [bio.tools and WorkflowHub discovery](docs/REGISTRIES.md).
  The separate metadata helper previews public requests. The offline search
  records sources, versions, context, match explanations, exclusions and
  truncation. An experimental order uses a small vocabulary of word variants
  and proximity checks, with the original phrase shortlist available alongside.

- Added a shared starter prompt to the README and a static orientation page.
  The consultation takes place in the researcher's coding agent.
- Clarified first use, offline limits and what to do when no catalogue is
  available. Moved command details to [local setup](docs/LOCAL_USE.md).
- Brought feasibility questions into the initial comparison. Added guidance
  for checking established methods, workflows and ELIXIR resources separately
  from catalogue search.
- Distinguished running on one machine from running inside an institution,
  internal sign-in from external accounts, and licence costs from the entire
  budget. The new constraint fields are optional.
- Added literal tool names, ambiguous and unresolved name reports, and
  review groups for nominated records, task terms and weaker matches. Kept
  exclusions, lower-ranked records and their explanations available for audit.
  See the [retrieval contract](docs/RETRIEVAL_CONTRACT.md).
- Asked the agent to bring decisive evidence and uncertainty into the
  conversation before selection, keep questions short and follow the
  researcher's language and level of technical detail.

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
