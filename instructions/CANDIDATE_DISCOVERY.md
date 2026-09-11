# Candidate discovery and comparison contract

## Objective

Use the confirmed query profile, the three read-only catalogues, and current
public evidence to produce a defensible candidate set. Explain why every
compared candidate remains relevant and what is not known.

## Retrieval sequence

1. Validate the confirmed query profile.
2. Run `scripts/navigator.py search` against the bound catalogue snapshots.
3. Inspect matched fields and terms. A high retrieval score means only that the
   catalogue record matched the confirmed vocabulary strongly.
4. Check whether expected roles or obvious terminology were missed. If needed,
   propose visible synonym changes and ask the researcher before rerunning.
5. Select a manageable set for evidence review, preserving more than one
   pathway when the roles are not interchangeable.
6. Investigate current public evidence. Do not rely on catalogue prose alone
   for consequential suitability claims.

Inspect `catalogue_snapshots` for version, checksums, schema validation and
manifest binding before describing the source set. A local draft is allowed;
report its differences rather than describing it as the published release.
`matches_release_manifest` compares the supplied files and manifest, not the
current state of GitHub. Files without sidecars are explicitly unbound.

Read `nomination_dispositions` and `diagnostics_by_index`: explain every named
candidate that was excluded, held, retired, absent or below the display limit.
Do not silently relax a required or excluded term. Held/retired records supply
context only and do not re-enter the canonical result set. Preserve benchmark,
platform and other role distinctions when grouping pathways.

Inspect `match_basis` and the per-index `match_basis_counts`. A match to compiled
task terms (`curated_terms`) is still lexical evidence only. `original_wording_only`
can reflect generic constraint words such as local or software; label these as
broad leads, not task-specific matches. If an index has no compiled-term matches,
say so explicitly. `explicit_nomination` means only the named ID supplied a match.

Use `constraint_observations` as catalogue-level leads. Every requested dimension
has a state, source fields and a next check. `supportive` is qualified catalogue
support; `conditional` requires a particular route/component/configuration;
`conflicting` records contrary catalogue evidence; `unknown` means not assessed
from sufficient structured evidence. `not_requested` imposes no requirement.
Do not translate open data into open-source software, a local interface into
local inference, or missing cost/compute/privacy evidence into acceptance.

## Candidate comparison

Compare each candidate on separate dimensions rather than one composite score:

| Dimension | Question |
| --- | --- |
| Scientific-task fit | Does the documented operation and output match the confirmed need? |
| Evidence strength | What primary and independent evidence directly supports this use? |
| Artifact clarity | Is the exact usable artifact, version and provenance identifiable? |
| Access and licence | Can it lawfully and practically be obtained or accessed? |
| Operational fit | Do interface, dependencies, compute and support match the constraints? |
| Data and governance fit | Are data location, telemetry, account and institutional implications clear? |

Use states such as `supportive`, `mixed`, `insufficient`, `conflicting`, or
`not_applicable`, each with a short rationale and sources. Do not sum these
states into a hidden total.

## Result language

- Distinguish “catalogue match” from “evidence-supported candidate.”
- Say “stronger evidence for criterion X,” not “best overall,” unless the
  researcher has explicitly defined and accepted an aggregation rule.
- Treat popularity and search order as discovery signals only.
- Preserve zero-result and evidence-insufficient outcomes.
- A public web lead absent from the catalogues may be reported as provisional,
  but not silently treated as a catalogue candidate.

## Required output

Create `candidate-comparison.md` with:

1. confirmed need and constraints;
2. catalogue snapshots and retrieval limitations;
3. candidates grouped by role/pathway;
4. the criterion-wise comparison table;
5. exclusions and provisional leads;
6. unresolved evidence and questions;
7. options available to the researcher: change criteria, request more evidence,
   select candidates for readiness mapping, or stop.
