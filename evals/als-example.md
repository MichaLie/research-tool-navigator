# How to reproduce the worked example

The dialogue in the [guide](../docs/als-example.html) and its
[print edition](../docs/als-example.pdf) is fictional. [The example profile](als-example.json)
is a synthetic test fixture. Its confirmation flag represents the scripted
“Yes” in the dialogue. It does not record a person’s consent and must never
be used to confirm another search.

## Reproduce the catalogue search

Use the saved public snapshot from the portal manifest dated 5 December 2026.
Its SHA-256 is `03fc9a9784a885d50d55319a8e89e89cb83857f2b23ff0094a03a506fcecbe6f`.
The corresponding releases are Biological Foundation Models 2.5.0 (601),
Autonomous Science Agents 2.5.1 (697) and Coding & Data Agents 2.5.0 (80).
A new fetch can select a later manifest. Compare the versions before
interpreting differences. No live registry searches are needed.

```sh
python3 scripts/navigator.py stats --snapshot catalogues/current.json
python3 scripts/navigator.py validate-profile evals/als-example.json
python3 scripts/navigator.py search --snapshot catalogues/current.json \
  --profile evals/als-example.json --limit-per-index 10
```

On 13 December 2026, Navigator 0.3.0-dev found 560 lexical matches before
the display limit. The 30 displayed results contained all eight records in
the task-field group (four models, four science agents, zero coding agents).
Only `asa-de-rigor-agent` had both confirmed phrases in task fields. Neither
named R package resolved to its own AI catalogue identity. The fictional
researcher nominated them, so they were evaluated separately against their
public documentation. No inference about the other 530 records follows
from the displayed set.

The decision is a worked interpretation. It uses the project README
at revision `051611c5b739e97bdd5ea69276cba602c233d542` and the linked
Bioconductor 3.24 package documentation. Release links can change.
Check versions and terms before reusing the example.

## Keep the PDF aligned

Serve the guide locally, open `docs/als-example.html` in Chromium and print to PDF.
Use A4 at 100%, background graphics on, no browser headers or footers and
no additional margins. Confirm both pages, the linked evidence and the
absence of local paths in the output before updating `docs/als-example.pdf`.
