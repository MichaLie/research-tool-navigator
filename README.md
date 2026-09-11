# Research Tool Navigator

Local, expert-mediated pilot for turning a researcher's ordinary-language tool
need into an evidence-backed candidate comparison and, when requested, a
trial-readiness plan.

The scope is narrow by design:

> Describe a research task; receive a transparent set of relevant candidate
> tools, the evidence and uncertainty attached to each, and a clear account of
> what would be required to evaluate the candidates you choose.

## What the pilot provides

The pilot provides:

1. a workspace instruction contract for the researcher conversation;
2. a concise research-interview protocol;
3. a confirmed metadata-only query profile;
4. deterministic read-only retrieval across the three sibling catalogues;
5. transparent retrieval explanations and catalogue provenance;
6. a criterion-wise candidate-comparison protocol; and
7. an optional trial-readiness protocol after researcher selection, opening
   with a routed feasibility triage (hosted free, hosted paid, local
   workstation, institutional compute, or not currently runnable).

It does **not** acquire, install, run, rank a winner, submit data, use private
accounts, or authorize scientific or institutional use. No API key or deployed
service is required for this pilot.

## Use it with an agentic assistant

Requirements: any agentic coding assistant that reads `AGENTS.md`, plus local
Python 3.10 or newer. No API keys, no installs, no network beyond optionally fetching the
published catalogues.

Open this folder as the workspace and start with a normal request such as:

> I need a research tool that can perform [scientific operation] and produce
> [intended output] under [important constraints].

The assistant reads `AGENTS.md` (`CLAUDE.md` points there for tools that use
it), conducts the short interview, shows the interpreted query profile for
confirmation, calls the deterministic catalogue search, and then prepares the
comparison. The front door accepts any **metadata-only research-tool need**;
it may legitimately return no catalogue candidates.

The pilot was developed and exercised with one assistant (OpenAI Codex) and
audited with another (Claude Code); the contracts themselves are plain
Markdown and deterministic Python with no tool-specific dependency.

## Local commands

Show the bound local catalogue snapshots, schema checks and release provenance:

```bash
python3 scripts/navigator.py stats
```

Validate a confirmed query profile:

```bash
python3 scripts/navigator.py validate-profile path/to/query-profile.json
```

Search the three sibling catalogues:

```bash
python3 scripts/navigator.py search \
  --profile path/to/query-profile.json \
  --output runs/<request-id>/retrieval-results.json
```

Run the install-free regression suite:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p 'test_*.py' -v
```

## Standalone use

The navigator normally reads the three catalogues and their schema/metadata
sidecars from sibling checkouts. A standalone clone can download a complete
snapshot identified by the public portal's release manifest:

```bash
python3 scripts/fetch_catalogues.py
```

The helper fetches catalogue JSON, schemas, metadata and available hold/retired-ID
registers from the matching release tags. It checks the three data checksums
against the portal manifest, validates schemas and metadata, and activates the
complete snapshot through `catalogues/current.json`. Failed downloads or invalid
files leave the previous active snapshot unchanged. Older snapshots remain
available under `catalogues/snapshots/`.

```bash
python3 scripts/navigator.py stats --snapshot catalogues/current.json
python3 scripts/navigator.py search --snapshot catalogues/current.json \
  --profile path/to/query-profile.json \
  --output runs/<request-id>/retrieval-results.json
```

Without explicit paths, sibling checkouts take precedence when all three exist;
otherwise an available downloaded snapshot is used as a complete set. Explicit
`--foundation-catalogue`, `--autonomous-catalogue`, and `--coding-catalogue`
paths remain supported. Files without sidecars are labelled unbound and checked
for identity only; they do not claim full schema or release validation.

`--portal-lock path/to/child_catalogs.lock.json` compares local inputs with a
supplied manifest without network access. The sibling portal lock is used by
default when present. Local drafts remain searchable with visible differences;
downloaded snapshots must match their frozen manifest. Manifest matching does
not claim that an online release was rechecked during a search.

## Reading the results

Navigator/result version 0.2.0 accepts existing query-profile version 0.1.0.
The profile adds optional `constraints.cost_basis` (`per_trial`, `per_month`,
`total`, or `unknown`). Missing cost basis remains unknown. The schema is the
single structural validator; cross-field and metadata-only checks are additional.

Every requested constraint receives a catalogue observation: `supportive`,
`conditional`, `conflicting`, or `unknown`; unconstrained dimensions are
`not_requested`. Evidence fields and next checks accompany the state. These
observations do not filter candidates or authorize their use.

Aliases are searched in every index. Benchmarks and platforms retain their
resource roles. Results explain lexical exclusions, matches below the display
limit, and the disposition of every explicit nomination, including held,
retired or absent IDs when the corresponding register is available.

See `docs/RETRIEVAL_CONTRACT.md` for field meanings and compatibility details.

The numeric `retrieval_score` orders search results only. It is not a
suitability score, scientific assessment, or recommendation.

## Project map

```text
AGENTS.md                         the governing workspace contract
CLAUDE.md                         pointer to AGENTS.md for tools that read it
instructions/RESEARCH_INTERVIEW.md
instructions/CANDIDATE_DISCOVERY.md
instructions/TRIAL_READINESS.md
schemas/query-profile.schema.json
scripts/navigator.py              read-only deterministic catalogue search
scripts/fetch_catalogues.py       fetch published catalogues for standalone use
scripts/catalogue_sources.py      schemas, metadata, manifests and registers
scripts/constraint_rules.py       conservative constraint observations
scripts/schema_checks.py          bounded, install-free schema vocabulary
tests/                            synthetic regression fixtures and tests
docs/PRODUCT_SPEC.md              pilot scope and boundaries
docs/ARCHITECTURE.md              one-assistant architecture
evals/                            unseen-query evaluation protocol
templates/                        comparison and readiness output contracts
runs/                             gitignored per-query working packages
```

The three source catalogues remain read-only siblings:

- `../Foundation_models/models_final.json`
- `../Autonomous_Agents/agents_final.json`
- `../Coding_Agents/tools.json`

## Status

This is a local prototype for supervised evaluation, not an ELIXIR-endorsed
service or production system. Evaluation with unseen researcher questions
(protocol in `evals/`) will determine whether the candidate comparison is
useful.

## Submitting a question

The evaluation depends on real research-tool questions phrased in
researchers' own words. Submit one through the
[structured issue form](../../issues/new?template=submit-question.yml)
(metadata only — no data, identifiers, or private links). If your research
need itself cannot be public, email the steward instead.

Design discussion, catalogue-coverage observations, and retrieval findings are
also welcome as ordinary issues.

## Stewardship and licences

Curated and published by **Michaela Liegertová**
([michaela.liegertova@img.cas.cz](mailto:michaela.liegertova@img.cas.cz)),
affiliated with the [Institute of Molecular Genetics of the Czech Academy of
Sciences](https://www.img.cas.cz/en/). Dedicated to the
[ELIXIR-CZ](https://www.elixir-czech.cz/) community.

IMG affiliation and the ELIXIR-CZ dedication provide context; they do not
imply institutional publication authority or endorsement.

Instruction contracts, schemas, templates, and documentation are licensed
under [CC BY 4.0](LICENSE-CONTENT.md). Retrieval and maintenance software are
licensed under the [MIT License](LICENSE-CODE). The three source catalogues
carry their own licences in their own repositories.
