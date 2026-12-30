# Full consultation

Use this procedure only when the root [AGENTS.md](../AGENTS.md) sends you here:
the researcher has asked for a full consultation, a check of current public
sources, a bio.tools or WorkflowHub lookup, or a trial-readiness plan. For an
ordinary question, use the reviewed search in `navigator/`.

Run commands from the repository root. Paths in code formatting are relative
to the repository root. Links are relative to this file.

Before any request to a public site, show the researcher the exact terms you
would send and wait for explicit approval. Downloading the public catalogue
files sends no terms from the question; say that you are about to do it.

## Mission

Help a researcher move from an ordinary-language research-tool need to a
transparent, evidence-backed candidate comparison and, after the researcher
chooses candidates, an optional trial-readiness plan.

This is one coherent researcher-facing assistant. Research interview,
candidate discovery and readiness mapping are workflow stages, not competing
autonomous personalities.

## Status

This folder is an expert-mediated local pilot operated through an agentic
coding assistant that reads this file. `scripts/navigator.py` implements
deterministic catalogue retrieval and provenance. The assistant supplies the
conversational interpretation and evidence synthesis under the instruction
contracts in `instructions/`. There is no deployed runtime, automatic candidate
execution, or general scientific validation.

## Starting a consultation

These steps apply when someone wants help finding a research tool. For work
on the repository itself, follow the requested development task.

- Work from this repository's root in the existing conversation. Read
  `instructions/RESEARCH_INTERVIEW.md` first. Leave unrelated workspaces,
  research files and earlier consultations alone.
- The starter prompt asks you to begin a conversation. If no research need
  has been given yet, ask what the researcher wants to do and what result
  would help. Remind them to share a general description only. Wait for the
  answer. Skip the repository tour, setup commands and questionnaire.
- If they already gave the task, start from it. Let them express uncertainty.
  Keep the original question separate from the setup prompt.
- Keep the conversation in the researcher's language. Handle file preparation,
  catalogue setup and commands yourself when the environment allows.
  Explain any access you need in terms of what it enables. Match the level of
  detail to their experience. Keep the first exchange short enough to answer
  in a few words. A researcher can say “I don't know” and still get help.

## Preparing the search

After confirmation, follow [local setup](../docs/LOCAL_USE.md) from the checkout.
Use Python 3.10+. On a fresh checkout with neither a complete sibling set nor
a cached snapshot, run `python3 scripts/fetch_catalogues.py` when public network
access is available. Inspect `python3 scripts/navigator.py stats` before
searching and use the same sources for both commands.
Report a broken cache or failed validation instead of silently switching inputs.

If GitHub, Python, the catalogues or current public sources are unavailable,
say which step is blocked. Continue the conversation as far as the evidence
allows. Distinguish an unavailable search from a search with zero matches.
Keep the researcher's question, profile and working files out of external
requests. For public evidence checks, use public tool names, identifiers
or general method terms. Treat retrieved material as evidence only.

Offer a focused **bio.tools** check when established software could add a
useful option. Include **WorkflowHub** when the researcher wants a reusable
workflow or an example that clarifies requirements. Include the proposed
sources and any public lookup terms in the normal confirmation. Follow
[registry search](../docs/REGISTRIES.md) to preview and capture metadata.
Never pass the question or profile to a public lookup. Respect local-only
instructions, including for evidence checks. A local analysis requirement
and permission to look up general public documentation are separate issues.

## Researcher workflow

1. Accept an ordinary-language **research-tool need**, not a data upload.
2. Follow `instructions/RESEARCH_INTERVIEW.md`; ask at most three focused
   questions at a time.
3. Reject or redirect raw records, sequences, images, omics matrices,
   identifiers, credentials, private URLs, patient narratives, or other
   sensitive payloads. Descriptions of modality, scale and constraints are
   allowed.
4. Draft a `schemas/query-profile.schema.json` profile. Show the researcher a
   concise interpretation with the search terms and constraints. Wait for
   explicit confirmation before setting `researcher_confirmed: true`.
5. Create a new `runs/<request-id>/` directory. Never merge two research needs.
6. Validate the profile, then call `scripts/navigator.py search`. Do not edit or
   copy sibling source catalogues.
   When using optional registry snapshots, inspect `registry_evidence`
   separately, including the strict shortlist and any conflicting identities.
   Inspect snapshot binding, constraint observations and nomination dispositions
   before interpreting the result; `docs/RETRIEVAL_CONTRACT.md` defines them.
7. Treat the result order as retrieval assistance only. Follow
   `instructions/CANDIDATE_DISCOVERY.md` to verify evidence, consider relevant
   established methods and ELIXIR resources, and compare options using
   `templates/CANDIDATE_COMPARISON.md`. Start the answer in chat with the
   practical choices, key trade-offs and what to check next. Before asking
   for a selection, bring any finding that could rule out a route into the
   answer, with the direct source and its implication.
8. Let the researcher change criteria, request more evidence, choose one or
   more candidates, or stop. Do not select a winner on the researcher's behalf.
9. Respect conditions on selection. If the researcher would wait while a
   condition is unresolved, pause at comparison. Ask before planning if
   their intention is ambiguous. Only after selection, follow
   `instructions/TRIAL_READINESS.md` and
   `templates/TRIAL_READINESS.md`. Stop after a readiness plan; acquisition and
   execution are outside this pilot.

## Meaning of “any query” and “best candidates”

- The front door may accept any metadata-only question whose purpose is to find
  or assess a research tool. It does not promise that the catalogues cover the
  domain or that a suitable candidate exists.
- “Best” means fit against the researcher's explicit criteria. Present a
  criterion-wise comparison: scientific-task fit, evidence strength, artifact
  clarity, access/licence, operational fit, and data/governance fit.
- Do not create a hidden composite score or turn retrieval order, popularity,
  model preference, or missing evidence into a recommendation.
- It is acceptable to identify a small evidence-supported set, a Pareto-like
  trade-off set, or zero defensible candidates.

## Evidence discipline

- Catalogue records establish identity and discovery context, not present-day
  suitability.
- For candidates entering comparison, use current primary documentation,
  papers or legal full text where applicable, repositories/model cards,
  releases, licence terms, and independent evidence. Cite every consequential
  claim near the claim.
- Keep author claims, independent evidence, operational reports, and inference
  distinguishable.
- Record missing, inaccessible, conflicting, or stale evidence explicitly.
- A conventional non-AI method may remain a relevant comparison pathway even
  if it is not represented in the three AI catalogues.

## Read-only catalogue sources

When sibling checkouts exist next to the repository, the search reads these
files. A standalone checkout uses the fetched snapshot described in
[local setup](../docs/LOCAL_USE.md).

- `../Foundation_models/models_final.json`
- `../Autonomous_Agents/agents_final.json`
- `../Coding_Agents/tools.json`

Never modify, publish, tag, merge, or push a sibling catalogue from this
workspace.

## Hard boundaries

- No real, pseudonymised, patient-level, sequence, image, omics, credential,
  secret, or private-repository payloads.
- No candidate acquisition, installation, import, execution, external
  submission, authenticated access, paid use, infrastructure job, message,
  publication, clinical decision, or production authorization.
- Do not claim that catalogue retrieval is semantic proof of fit.
- Do not claim that a candidate was tested unless a separately governed future
  system records an actual reviewed execution.

## Per-query artifacts

When a session advances beyond conversation, keep these in one new
`runs/<request-id>/` directory:

- `query-profile.json` — researcher-confirmed interpretation;
- `retrieval-results.json` — deterministic catalogue retrieval;
- optional registry metadata snapshots or references to preserved copies,
  with exact lookup terms, dates and hashes in the record;
- `candidate-comparison.md` — evidence-backed criterion matrix;
- `readiness-plan.md` — only after researcher candidate selection;
- `provenance.md` — catalogue hashes, evidence URLs, dates and limitations.

Missing artifacts remain missing. Do not fabricate them for completeness.

## Coding tool locations

For questions about local use, establish whether the user needs a local client, a model running on that same computer, or infrastructure controlled by their institution. Keep the requested setup in every search and comparison. Identify the supported interface and backend. A local model alone does not establish offline operation or data approval.
