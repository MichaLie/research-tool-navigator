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

Read `name_lookups` even when the search returns zero candidates. Follow
the reported state before interpreting hits or scores.

- For `ambiguous`, check whether the researcher has already identified the
  intended entry, for example by supplying its public ID. If unclear, ask one
  short question in their language. Use `clarification_options` when present,
  including their links. Explain when an option falls outside the selected
  snapshot. Wait for the answer before comparing those entries. A keyword
  match alone cannot settle the identity.
- For `held`, explain the reason in `register_matches` and what could change
  it. Link to the notice. Keep the entry outside recommendations and counts.
- For `resolved`, check the disposition. An exact identity can still fail a filter.
- For `unresolved`, preserve the original spelling, check available registers,
  related labels and public documentation. Never infer an ID from a name.

Offer the `catalogue_url` beside each relevant entry. Keep the version, date
and saved sources in the comparison. If a `catalogue_correction` is present,
explain it with its evidence link before relying on a saved claim. A link to
the current reader by itself establishes neither freshness nor suitability.

Use the per-index `review_group_counts` and `task_phrase_count` to decide
what needs reading. Separate researcher-named tools from new discoveries.
Look at the actual fields and the meaning of the matched text. A task field
may describe the wrong species or a benchmark. Context can state that a
feature is unavailable. If no task phrase matched, explain the coverage gap
briefly. Check lower-ranked or wording-only leads when a name or unusual
term warrants it. Give the researcher practical options and limitations.
Keep match totals in the evidence record.

Inspect `match_basis` and the per-index `match_basis_counts`. A match to compiled
task terms (`curated_terms`) is still lexical evidence only. `original_wording_only`
can reflect generic constraint words such as local or software; label these as
broad leads, not task-specific matches. If an index has no compiled-term matches,
say so explicitly. `explicit_nomination` identifies a nominated name or ID
with no compiled-term match. Original words can still contribute.

Use `constraint_observations` as catalogue-level leads. Every requested dimension
has a state, source fields and a next check. `supportive` is qualified catalogue
support; `conditional` requires a particular route/component/configuration;
`conflicting` records contrary catalogue evidence; `unknown` means not assessed
from sufficient structured evidence. `not_requested` imposes no requirement.
Do not translate open data into open-source software, a local interface into
local inference, or missing cost/compute/privacy evidence into acceptance.

## Practical fit before selection

For each plausible option, explain what it would do, the expertise and compute
it appears to require, where processing could happen and any known barriers
to access. Identify the most important unresolved check and who can answer it.
State whether a particular route conflicts with a confirmed requirement or
remains unverified. Keep the underlying retrieval record and the reason.

For sensitive work, trace which component would see the input, prompts, logs
or outputs. Distinguish a local interface, a hosted backend, an institutionally
permitted environment and a synthetic-only trial. Treat permission as unresolved
unless established for that specific use. The full readiness plan still waits
for researcher selection.

## Wider evidence and ELIXIR resources

Consider an established method alongside AI when it could deliver the intended
output. Distinguish software that performs the scientific analysis from an
assistant that merely helps write code. Use these public resources selectively
when they could change the decision.

| Need | Evidence to look for |
| --- | --- |
| Established software | [bio.tools](https://bio.tools/) records and [EDAM](https://edamontology.org/page) operations, data types and formats. Check the exact implementation in its primary documentation. |
| A reusable workflow | [WorkflowHub](https://workflowhub.eu/) entry, version or DOI, input requirements, constituent tools and licence. |
| Sensitive research | [RDMkit human data guidance](https://rdmkit.elixir-europe.org/human_data) to frame questions for a data steward. |
| Infrastructure or expertise | [ELIXIR Nodes](https://elixir-europe.org/about-us/who-we-are/nodes) and, when relevant, [ELIXIR-CZ services](https://www.elixir-czech.cz/services). Check eligibility and local terms separately. |

Use the [optional registry search](../docs/REGISTRIES.md) for software and
workflow discovery. Keep the three original catalogues as the baseline.
Use a small number of confirmed task phrases and, when informative,
a local domain cue. Consider bio.tools for established methods. Add
WorkflowHub for a reusable workflow, version or implementation example.
Skip irrelevant sources. A request to compare named tools in a restricted
environment may need only their primary documentation.

Read both the focused results and `strict_shortlist`. Domain preferences
can displace useful general tools. Check the original spelling, project
homepage, task and inputs before merging names. Treat a repeated name in a
workflow as a lead to inspect. Never count multiple registrations or wrappers
as independent method evidence. State which additional options affect the
comparison, which answer a requirements question and which add no value.
Preserve zero-match, truncated, unavailable and skipped states separately.

Other resources in this table are agent-led checks outside the local search.
Use generic method names or public identifiers. Never send the researcher's
question, profile or confidential context to a service. If public access is
unavailable, record the gap. A directory listing cannot establish suitability
or permission. Keep external leads in a separate section and cite the specific
record, persistent identifier where available, version, licence, access date
and limitations. Distinguish suggested sources from sources actually checked.

## Evidence that changes the decision

Before asking the researcher to choose, compare the short answer with the
source notes. Would someone reading only the chat miss a reason to stop,
defer or choose differently? Put that reason beside the affected option,
link the exact source and name the next check and its owner. State what is
unknown when a source cannot be checked.

- Match a published result to the exact version, population, task, comparator,
  metric and validation split. Explain the important difference if it cannot
  support the requested claim. An average score cannot guarantee performance
  on the researcher's material. Check corrections and retractions when the
  conclusion depends on a paper.
- Distinguish technical compatibility from support by the provider and local
  permission. For software with access to code, sensitive workspaces or
  institutional systems, check the exact build against public maintainer
  guidance and reviewed advisories. Report affected versions, current fix
  status and who must review applicability. Keep this to defensive review.
  Silence in the documentation cannot establish safety.
- If sources conflict, identify which component, release and date each covers.
  Keep the conflict visible if unresolved. For a fixed evidence collection,
  distinguish a tool's general citation feature from evidence it can restrict
  retrieval to that collection and point to a checkable passage.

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
- Explain which option has stronger evidence for a particular criterion.
- Treat popularity and search order as discovery signals only.
- Preserve zero-result and evidence-insufficient outcomes.
- A public web lead absent from the catalogues may be reported as provisional,
  but not silently treated as a catalogue candidate.

## Required output

Start the chat response with the practical answer in the researcher's
language. Explain how they would recognise a useful result or a common
failure. Keep the decisive caveat, source and who can resolve it in view.
Offer a specific next choice, including the option to stop. If there are
no defensible options, explain the gap and the smallest useful next step.
Use short paragraphs and keep the full comparison and detailed evidence in
`candidate-comparison.md` with:

1. confirmed need and constraints;
2. catalogue snapshots and retrieval limitations;
3. candidates grouped by role/pathway;
4. the criterion-wise comparison table;
5. exclusions and provisional leads;
6. unresolved evidence and questions;
7. options available to the researcher: change criteria, request more evidence,
   select candidates for readiness mapping, or stop.
