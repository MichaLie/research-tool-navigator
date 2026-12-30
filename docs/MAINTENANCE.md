# Maintaining the Navigator

For maintainers. Researchers start from the [README](../README.md) or the
[guide](index.html).

## What has to stay in step

One reviewed search build is published in four places. A release updates all
of them together, from the same three catalogue files and the same Navigator
vocabulary.

| Place | What it is |
| --- | --- |
| `docs/search/<sha256>/` | The browser search and its release metadata. The folder name is the checksum of `Explore.html`. |
| `navigator/` | The reviewed search an agent runs after setting up the project. |
| `docs/Try_Navigator.zip` | The offline copy of the same search. |
| The Portal lock | The published checksums of the three catalogues that the build was made from. |

The root [AGENTS.md](../AGENTS.md), the guide's browser link, the starter
prompt in the guide and the README, and the Portal entry describe this build.
Change them in the same release.

## Monthly refresh

1. Rebuild the browser search, the `navigator/` folder and the offline copy
   from the current catalogue files. Check each published data digest against
   the Portal lock.
2. Put the new browser build and its release metadata in
   `docs/search/<sha256>/`. Update the guide's browser link and the Portal
   entry together.
3. Replace `navigator/` and `docs/Try_Navigator.zip` with that build's files.
4. Keep the previous `docs/search/<sha256>/` folder while any supported page
   links to it.
5. For changes to coding tools, follow the search owner's `MONTHLY_REFRESH.md`
   and the coding catalogue's `MAINTENANCE.md`. Check the reviewed location
   records for edited, added and removed IDs. Compare the assembled browser
   search with the offline copy before accepting a new build.

Use the private monthly kit to stage and check a candidate. From this checkout run the following command using the matching candidate, local Portal checkout and JSON output of the candidate check.

```bash
python3 scripts/package_navigator.py "$CANDIDATE_DIR" "$PORTAL" "$CHECK_REPORT" --draft
python3 -m unittest discover -s tests
node --test tests/one_link.test.cjs
```

The draft switch is only for local testing. For a release, run the private release check first and omit `--draft`. Use a clean staging copy and review the diff. This command updates the local Portal entry and the guide together and generates the offline archive from the same files as the checkout. It never publishes. Keep the candidate report, previous reviewed build, source receipts and private reading history outside public directories. Do not copy a draft into the next monthly baseline.

Before publishing, check a fresh setup using the exact prompt in the guide, README and browser. For local trials change only the repository address to the local mirror. Verify the download checksums. Search with and without hardware and interface constraints. Check an early result and a later comparison choice. Confirm removed, held and superseded IDs cannot re-enter through an explicit ID or the offline kit. Merge only tested releases into the public default branch, after explicit authorisation.

## Checks before release

Run from the repository root.

```bash
python3 -m unittest discover -s tests
```

- The browser search opens without an agent, on a phone and on a desktop.
- `navigator/` and the offline copy contain the same search as the browser
  build, and the instructions in each still match what it runs.
- The starter prompt is identical in the guide and the README.
- A first-use check: in a clean folder, give a coding agent only the starter
  prompt and a fictional question. Confirm that it sets up the project, reads
  the root `AGENTS.md`, works in `navigator/`, asks for the goal when none was
  given, downloads no catalogues and installs nothing. Repeat with an older
  checkout present. Check the commit in the actual workspace used for the
  comparison and verify that the older checkout remains unchanged.
- The reviewed search needs Node.js. The full consultation in
  [instructions/FULL_CONSULTATION.md](../instructions/FULL_CONSULTATION.md)
  needs Python 3.10+. Keep the two sets of setup instructions separate.

Run the regression suite after changing search behaviour, schemas or workflow
instructions. Record observed results and limitations.
