# Research Tool Navigator

### ELIXIR-connected, scientifically impartial and researcher-led.

*Find tools, foundation models and agents for your data.*

Start with the result you need.

[Explore the guide](https://michalie.github.io/research-tool-navigator/) or open [the local preview](docs/index.html). Search in your browser or compare examples in Codex, Claude Code, Antigravity or OpenCode.

## Start a conversation

1. In your coding agent, open a new, empty folder outside your research projects.
   Then paste this message into the chat.

```text
Use a fresh clone of https://github.com/MichaLie/research-tool-navigator in a new folder. Leave existing copies alone. Follow its AGENTS.md.
Ask what data I have and what result I need if I haven’t already said. Compare examples and explain what to check first.
Use descriptions only. Leave my files closed.
```

2. Describe what you want to learn. Plain language is enough. You can say
   “I don't know” about hardware, costs or where the analysis can run.
   Ask in your own language. If a colleague suggested a tool, mention its
   name so the agent can check it alongside other options.

> **Keep the data out of the chat.** Share only a description suitable for your
> agent. Leave out patient details, identifiers, files, raw data, credentials and
> private links. The catalogue search runs locally. Your agent may process the
> conversation remotely, depending on its settings.

Your agent sets up the Navigator in a folder of its own. It may ask before it
downloads the project or runs a command. Read each request before you allow
it. The search needs [Node.js](https://nodejs.org/) on your computer. Without
it, use the [browser search](https://michalie.github.io/research-tool-navigator/).

Working offline, or your agent cannot open a GitHub link? Extract
[the offline copy](docs/Try_Navigator.zip) and follow its `Try.md`.

<details>
<summary>I’ve never used a coding agent. Where do I start?</summary>

A coding agent is an assistant that can open files and run commands.
You can ask questions in your own language. Open an agent you’re allowed to
use, away from your research files, and paste the starter message above into
its chat. It should ask about your goal. Try a fictional question first. Each
example in the answer should give an input, an output and something to check.

**No agent?** You can [browse all three indexes](https://michalie.github.io/#main)
or [read a worked example](docs/als-example.pdf) in your browser.

</details>

## An example

[Read the complete fictional consultation](https://michalie.github.io/research-tool-navigator/als-example.html)
or [download the PDF](docs/als-example.pdf). Follow the comparison and see why
the team chooses to pause.

**Researcher** · “I have sensitive omics data from an ALS study. Could AI help me analyse it?”

**Navigator** · “What kind of omics data do you have? What would you like to
learn from it? Do you already know where your institution allows the analysis
to run? A general description is enough.”

Suppose you have bulk RNA-seq counts and want to compare gene expression
between groups. Your agent could investigate established R packages such as
[DESeq2](https://bioconductor.org/packages/release/bioc/html/DESeq2.html)
and [edgeR](https://bioconductor.org/packages/release/bioc/html/edgeR.html).
AI assistance with code is a separate choice. Your agent should explain
what would run where, which components could see the data and what your
institution would still need to confirm.

You can follow up with *“What if we have no GPU?”* or *“What should I ask
our data steward?”* [See more examples](https://michalie.github.io/research-tool-navigator/#examples).

## What you get

- **A question first.** Your agent asks what data you have and what result you
  need before it searches.
- **A comparison with sources.** See what each example takes in, what it
  produces, the source that supports it and its limits. A search can return
  no defensible match.
- **A next step you choose.** Refine the question, ask for more evidence or
  stop. Navigator stops before acquiring or running candidate tools. Only your
  institution can confirm which environments it permits for your data.

**Ask for a full consultation** when you want more: a saved record of the
question and its sources, a check of current public sources, a lookup in
bio.tools or WorkflowHub, or a plan to evaluate a candidate with synthetic
inputs. It needs Python 3.10+ and can contact public sites. Your agent shows
you the exact search terms first. [Full consultation setup](docs/LOCAL_USE.md)

## Where the evidence comes from

The local search covers three [AI for Science](https://michalie.github.io/)
catalogues of [biological foundation models](https://michalie.github.io/bio-foundation-models-wiki/),
[autonomous science agents](https://michalie.github.io/autonomous-stem-agents-wiki/)
and [coding and data agents](https://michalie.github.io/research-coding-agents-wiki/).
Search order reflects word matches. A full consultation also checks current sources.

Each result links to the current catalogue entry alongside the saved evidence.
If you ask about “STORM”, your agent should first check whether you mean the
[spatial transcriptomics model](https://michalie.github.io/bio-foundation-models-wiki/#bfm-storm)
or [Stanford’s literature research tool](https://michalie.github.io/autonomous-stem-agents-wiki/#asa-storm-stanford-oval).
In a full consultation, when the review register explains why an entry is
missing, your agent can show you that explanation while keeping the entry out
of the comparison.

In a full consultation your agent can also search **bio.tools** for established
software and check **WorkflowHub** for a reusable analysis or an example to
learn from. You can ask for either or both.

> “Check established software too. Show me what you would send to bio.tools.
> I’d like to keep the study details private.”

The agent can include a few public method terms or product names in the
brief you confirm. Only those lookups go to bio.tools. WorkflowHub supplies
public descriptions that the agent searches on your computer. If even the
topic is sensitive, use saved sources only and ask your agent to stay offline.
Your coding agent’s own chat settings still apply.

| Research question | Where to look |
| --- | --- |
| Is there established software for this task? | [bio.tools](https://bio.tools/) and [EDAM](https://edamontology.org/page) terms for operations, inputs and outputs |
| Has someone shared a workflow I could evaluate? | [WorkflowHub](https://workflowhub.eu/) for documented workflows and versions |
| What should I check about sensitive data? | [RDMkit](https://rdmkit.elixir-europe.org/human_data) for questions to discuss with a data steward |
| Where could I find local support? | [ELIXIR Nodes](https://elixir-europe.org/about-us/who-we-are/nodes) and [ELIXIR-CZ services](https://www.elixir-czech.cz/services) |

The optional [registry search](docs/REGISTRIES.md) keeps software and workflow
leads separate from the AI catalogues. Your agent should preserve identifiers,
versions, licences, source links and dates where available. This supports
[FAIR reuse](https://www.gofair.foundation/fair-principles) while keeping your
question and working files out of public records.

## Inside the pilot

[AGENTS.md](AGENTS.md) sends your agent to the reviewed search in `navigator/`.
It runs on Node.js from a catalogue saved with the project. A
[full consultation](instructions/FULL_CONSULTATION.md) uses standard-library
Python for reproducible retrieval and keeps each confirmed request in its own
Git-ignored `runs/` folder. Treat those files as private working notes.
Review the evidence with a domain expert before relying on it.

[Local commands and troubleshooting](docs/LOCAL_USE.md) ·
[How it works](docs/ARCHITECTURE.md) ·
[How to read results](docs/RETRIEVAL_CONTRACT.md) ·
[Evaluation protocol](evals/README.md) ·
[First-visit usability test](evals/first-visit.md) ·
[Maintenance](docs/MAINTENANCE.md) ·
[Changelog](CHANGELOG.md)

To help evaluate the pilot, you can [contribute a public example question](https://github.com/MichaLie/research-tool-navigator/issues/new?template=submit-question.yml).
GitHub issues are public. Keep confidential topics out of issues and email.
Contact the steward to discuss participation.

## Stewardship and licences

Created and curated by **Michaela Liegertová**
([michaela.liegertova@img.cas.cz](mailto:michaela.liegertova@img.cas.cz)),
affiliated with the [Institute of Molecular Genetics of the Czech Academy of Sciences](https://www.img.cas.cz/en/).
An independent pilot dedicated to the [ELIXIR-CZ](https://www.elixir-czech.cz/)
community. Affiliation and dedication imply no institutional endorsement.

[CC BY 4.0](LICENSE-CONTENT.md) covers the instructions, schemas, documentation
and templates. The code uses the [MIT License](LICENSE-CODE). The catalogues
and linked resources have their own licences.
