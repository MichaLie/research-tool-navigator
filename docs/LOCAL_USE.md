# Running a full consultation

For an ordinary comparison, use the [starter prompt](../README.md#start-a-conversation). The standard search uses the local Node.js kit. The following steps apply only to a full consultation requested by the researcher.
The coding agent can do the steps below. Run commands from this repository's
root using Python 3.10 or later. Navigator uses only the Python standard
library and needs no API key. Your coding agent has its own access requirements.

## First use

Use an existing checkout when available. Otherwise, in a clean workspace
separate from research data, clone the public project into a new directory.

```bash
git clone https://github.com/MichaLie/research-tool-navigator.git
cd research-tool-navigator
```

Follow [the full consultation instructions](../instructions/FULL_CONSULTATION.md). Obtain approval before contacting external services.
Once the researcher confirms the interpretation, check the catalogue inputs.
If you already have all three sibling checkouts or an active snapshot, run
`python3 scripts/navigator.py stats` and inspect the source paths and dates.

On a **fresh standalone checkout**, fetch the public catalogue files once.

```bash
python3 scripts/fetch_catalogues.py
python3 scripts/navigator.py stats --snapshot catalogues/current.json
```

The helper reads a [public release manifest](https://michalie.github.io/child_catalogs.lock.json)
and downloads tagged JSON files, schemas, metadata and available held or retired
ID registers. No research question is needed for this download. Checksums and
validation must pass for all three catalogues before the helper activates
`catalogues/current.json`. Check for `matches_release_manifest` on each source.
Run the same fetch command for an intentional refresh. Failed downloads leave
the previous snapshot in place. Earlier copies remain under `catalogues/snapshots/`.

## Running a confirmed search

Create a new `runs/<request-id>/` for each research need. Save the confirmed
[profile](../schemas/query-profile.schema.json) there. Substitute its actual
directory in the example below. Use the same source selection for stats and
search. Omit `--snapshot catalogues/current.json` for sibling catalogues.

```bash
run=runs/rtn-example
python3 scripts/navigator.py validate-profile "$run/query-profile.json" &&
python3 scripts/navigator.py search --snapshot catalogues/current.json \
  --profile "$run/query-profile.json" --output "$run/retrieval-results.json"
```

Proceed only after validation succeeds. Preserve the retrieval results,
comparison and provenance in the run directory. Add a readiness plan only
for a researcher-selected option. Keep these records private. Git ignores
the directory, but your agent, computer or backup service may retain copies.

## Source selection and troubleshooting

- **Missing input on first use.** A standalone checkout needs the public
  download above. Without network access or a previous snapshot, continue the
  interview and explain that retrieval is pending. Never report zero matches
  for a search that could not run.
- **Offline use.** An existing snapshot supports offline search. State its
  date and distinguish unavailable current evidence from a completed review.
- **Unexpected version.** With no flags, complete sibling sources take
  precedence over the cache. Use `--snapshot catalogues/current.json` to
  select the frozen download explicitly. Its manifest verifies the saved
  release, with no live check during search.
- **Invalid files.** Report the failing input. Keep any known-good snapshot
  intact. Do not ignore a checksum failure or substitute an unverified source.
- **Developer inputs.** The default sibling paths are
  `../Foundation_models/models_final.json`,
  `../Autonomous_Agents/agents_final.json` and `../Coding_Agents/tools.json`.
  Override them with `--foundation-catalogue`, `--autonomous-catalogue` and
  `--coding-catalogue`. Files without sidecars have identity checks only.
  `--portal-lock path/to/child_catalogs.lock.json` compares local sources
  against a supplied manifest. Navigator uses the sibling portal lock when
  present. Local drafts retain visible differences.

See the [retrieval contract](RETRIEVAL_CONTRACT.md) for scores, constraint
states, nomination dispositions, compatibility and source hashes.

For the optional software and workflow sources, follow
[searching bio.tools and WorkflowHub](REGISTRIES.md). The default command
above remains entirely local. The separate public metadata helper previews
the requests before any download.

## Offline regression checks

The test suite uses synthetic fixtures. It needs no catalogue download.

```bash
python3 -B -S -m unittest discover -s tests -p 'test_*.py' -v
```

## Previewing the orientation page

Open [index.html](index.html) directly, or run the following from the
repository root and visit [the local preview](http://127.0.0.1:8000/).

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

The static files work without a build step. To publish an approved version,
use [GitHub Pages branch publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
with `main` and `/docs`. Only put public files in that folder. Publishing
serves the orientation guide only. The consultation stays in the coding agent.
