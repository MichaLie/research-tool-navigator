# Research Tool Navigator

### ELIXIR-connected, scientifically impartial and researcher-led.

*Find tools, foundation models and agents for your data.*

Start with the result you need.

[Explore the guide](https://michalie.github.io/research-tool-navigator/) or open [the local preview](docs/index.html). Search in your browser or compare examples in Codex, Claude Code or Antigravity.

## Try the local preview with an agent

Extract [the prototype](docs/Try_Navigator.zip). Open its `prototype` folder in an agent with Node.js available. Paste this message into the chat.

```text
Use the local prototype of https://github.com/MichaLie/research-tool-navigator in this folder.
Follow AGENTS.md here. Work offline and leave my data files closed.
Ask what data I have and what result I need. Compare relevant examples and explain what I should check first.
```

The instructions below describe the public repository.

<details>
<summary>I’ve never used a coding agent. Where do I start?</summary>

A coding agent is an assistant that can open files and run commands.
You can ask questions in your own language. Open a new, empty folder in
an agent you’re allowed to use. Paste the starter message below into its chat.
It should ask about your goal. Try a fictional question first and check the
agent’s summary and proposed searches before you agree.

**No agent?** You can [browse all three indexes](https://michalie.github.io/#main)
or [read a worked example](docs/als-example.pdf) in your browser.

</details>

## Start a conversation

1. Open a clean workspace in your coding agent, separate from your research files.
2. Copy this message into the chat. The agent can handle the repository and catalogue setup.

```text
Use https://github.com/MichaLie/research-tool-navigator
Open the project in its own folder. Clone it if needed.
Read and follow its AGENTS.md. Help me compare research tools in this chat.
Ask about my goal. Use descriptions only. Do not request or open my data.
```

3. Describe what you want to learn. Plain language is enough. You can say
   “I don't know” about hardware, costs or where the analysis can run.
   Ask in your own language. If a colleague suggested a tool, mention its
   name so the agent can check it alongside other options.

> **Keep the data out of the chat.** Share only a description suitable for your
> agent. Leave out patient details, identifiers, files, raw data, credentials and
> private links. The catalogue search runs locally. Your agent may process the
> conversation remotely, depending on its settings.

If your agent cannot open a GitHub link, [download the repository](https://github.com/MichaLie/research-tool-navigator/archive/refs/heads/main.zip),
unzip it, open that folder as the workspace and paste the same message.
The agent needs Python 3.10+ and permission to run local commands for the search.
A fresh checkout needs access to the public catalogues. [Setup and offline use](docs/LOCAL_USE.md)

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

- **A chance to correct the question.** Your agent checks the intended output,
  search terms and constraints with you before searching.
- **A comparison with sources.** See what each option does, how strong the
  evidence is, what it costs where known, where data would go and what remains
  uncertain. A search can return no defensible match.
- **A next step you choose.** Refine the question, ask for more evidence, stop,
  or pick a candidate for a plan to evaluate it with synthetic inputs. Navigator
  stops before acquiring or running candidate tools. Only your institution can
  confirm which environments it permits for your data.

## Where the evidence comes from

The local search covers three [AI for Science](https://michalie.github.io/)
catalogues of [biological foundation models](https://michalie.github.io/bio-foundation-models-wiki/),
[autonomous science agents](https://michalie.github.io/autonomous-stem-agents-wiki/)
and [coding and data agents](https://michalie.github.io/research-coding-agents-wiki/).
Search order reflects word matches. Your agent checks current sources separately.

Each result links to the current catalogue entry alongside the saved evidence.
If you ask about “STORM”, your agent should first check whether you mean the
[spatial transcriptomics model](https://michalie.github.io/bio-foundation-models-wiki/#bfm-storm)
or [Stanford’s literature research tool](https://michalie.github.io/autonomous-stem-agents-wiki/#asa-storm-stanford-oval).
When the review register explains why an entry is missing, your agent can show
you that explanation while keeping the entry out of the comparison.

For established software, your agent can also search **bio.tools**. If you need
a reusable analysis or an example to learn from, it can check **WorkflowHub**.
You can ask for either, both or a local search only.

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

[AGENTS.md](AGENTS.md) guides the conversation. Standard-library Python
handles reproducible retrieval. The agent keeps each confirmed request in its
own Git-ignored `runs/` folder. Treat those files as private working notes.
Review the evidence with a domain expert before relying on it.

[Local commands and troubleshooting](docs/LOCAL_USE.md) ·
[How it works](docs/ARCHITECTURE.md) ·
[How to read results](docs/RETRIEVAL_CONTRACT.md) ·
[Evaluation protocol](evals/README.md) ·
[First-visit usability test](evals/first-visit.md) ·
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

## Refreshing the two local entry points

Rebuild the browser search and coding-agent package from the same three current catalogue files and Navigator vocabulary. Check each published data digest against the portal lock. Put the new browser build and its release metadata in `docs/search/<sha256>/`, update the guide’s browser link and the portal entry together, and replace `docs/Try_Navigator.zip` with that build’s agent package. Retain the previous version while any supported page links to it.

Run `python3 -m unittest discover -s tests -p 'test_guide_release.py'` and the orientation tests. Confirm that the browser opens without an agent, the extracted package contains the same search and the instructions still match its runtime. Review both routes on a phone and a desktop. The public Python repository and the local Node.js preview have different setup instructions.
