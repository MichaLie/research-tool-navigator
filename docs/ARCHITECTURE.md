# Architecture

## Entry points

The [README](../README.md) and [static orientation page](index.html) offer
one starter message. The researcher stays in their coding agent. The page has
no chat, upload form, analytics or model connection. A repository URL lets
the agent obtain a working copy when permitted. The default comparison uses Node.js and the same reviewed snapshot as browser search. The optional full consultation uses Python 3.10+. The agent's own data handling and network
access depend on its environment.

The [ALS consultation](als-example.html) is a fictional example with a
[replayable search](../evals/als-example.md). Its text and linked PDF work
without an agent. The HTML and its print stylesheet are the source of the PDF.

## Design rationale

The simplest test of the product idea is an expert-mediated agent workspace,
not a new multi-agent platform. One assistant preserves conversational context;
small instruction contracts separate responsibilities; deterministic code
makes catalogue retrieval inspectable and repeatable.

```text
researcher question
        |
        v
short interview + visible interpretation
        |
        v
confirmed metadata-only query profile
        |
        v
deterministic read-only catalogue retrieval
        |
        v
evidence comparison, practical constraints and next checks
        |
        +----> refine or stop
        |
 researcher selects candidate(s)
        |
        v
optional readiness mapping ----> stop before acquisition or execution
```

## Instruction hierarchy

There are not separate autonomous personalities for Layer 1 and Layer 2.

| Contract | Responsibility | Authority |
|---|---|---|
| `AGENTS.md` | Start the conversation and select the procedure | Governs the whole workspace |
| `navigator/AGENTS.md` | Compare records in the saved catalogue | Standard search and offline kit |
| `instructions/FULL_CONSULTATION.md` | Interview, optional external lookups and evidence record | Only on request |
| `instructions/RESEARCH_INTERVIEW.md` | Translate ordinary language into a researcher-confirmed query profile | Conversation and interpretation only |
| `instructions/CANDIDATE_DISCOVERY.md` | Retrieve, verify, and compare candidates | Layer 1; no winner selection or execution |
| `instructions/TRIAL_READINESS.md` | Triage trial routes, then map researcher-selected routes and their blockers | Layer 2; planning only |

The root instructions direct ordinary comparisons to the self-contained kit. The following description covers the optional full consultation.

## Deterministic retrieval component

`scripts/navigator.py` uses only the Python standard library. It:

- validates the closed query-profile contract;
- rejects real-data, secret, sequence-like, and opaque payload indicators;
- validates catalogue record IDs, duplicate keys and available sidecar schemas;
- searches selected fields using visible query-term and field weights;
- applies required and excluded terms as hard filters;
- resolves supplied names and aliases separately from catalogue IDs,
- separates named records, direct task-field matches and broader leads,
- reports the matched fields and contribution of each term;
- returns a bounded list per index with explicit nomination/exclusion/truncation diagnostics;
- records qualified observations for every requested constraint; and
- records counts, versions, schema/metadata hashes and optional release-manifest binding.

The score orders retrieval results within each review group. It does not combine
scientific fit, evidence quality, cost, governance, or feasibility and is never
presented as a recommendation.

## Catalogue boundary

The navigator reads three catalogue files and never writes to them:
`models_final.json` (Foundation Models), `agents_final.json` (Autonomous
Agents), and `tools.json` (Coding Agents). They come from sibling repository
checkouts or, in a standalone clone, from the published distributions fetched
by `scripts/fetch_catalogues.py` (see [local setup](LOCAL_USE.md)).

Catalogue metadata establishes discovery context. Candidate comparison must
check current primary documentation, papers, artifacts, licences, and relevant
independent evidence. A public lead absent from the catalogues may be discussed
but must remain visibly provisional. The [comparison instructions](../instructions/CANDIDATE_DISCOVERY.md)
guide separate checks of established tools, workflows and ELIXIR resources.

The optional [registry path](REGISTRIES.md) separates network access from
profile processing. `scripts/fetch_registries.py` previews and captures
public metadata. It has no profile argument. `scripts/registry_sources.py`
projects and validates that metadata. `scripts/registry_search.py` reads
saved snapshots locally and explains the matches. The existing `search`
command can attach this evidence without changing the three-index counts,
scores, exclusions or nominations. Other public evidence checks remain
agent-led.

## State and reproducibility

Each research need receives a new `runs/<request-id>/` directory. The confirmed
profile, retrieval output, comparison, readiness plan, and provenance are kept
together. Query-profile hashes and catalogue hashes allow later reconstruction
of what the retrieval engine actually saw. Tagged source URLs locate released
bytes when manifest binding succeeds; local drafts remain explicitly identified.
The [retrieval contract](RETRIEVAL_CONTRACT.md) defines the result version and its states.

## Authority boundary

The pilot stops after comparison or planning. It cannot acquire a
candidate, install dependencies, call authenticated services, upload data, run
code, approve scientific use, or make an institutional decision. Adding any of
those capabilities would be a separate product and governance decision.
