# Registry search pilot · 13 December 2026

**Decision.** Keep [registry discovery](../docs/REGISTRIES.md) optional and
inspect both shortlists. Use bio.tools when a comparison needs established
software. Check WorkflowHub when an actual workflow or example would help.
Keep the existing three-index search unchanged. No candidate software or
workflow was executed.

## Checks on earlier searches

All 36 earlier confirmed profiles produced byte-identical local JSON with
the recorded inputs and timestamps when registry flags were absent.
The registry comparison used 21 related task groups. Reusing the public
API captures from the preceding study reproduced all 42 initial per-source
lists. The two sources had separate five-record display limits.

| Matching variant | Displayed positions | Earlier new comparators retained | Earlier partial leads retained | Previously unreviewed positions |
| --- | ---: | ---: | ---: | ---: |
| Original literal tokens | 111 | 4 | 13 | 0 |
| Limited word forms | 111 | 4 | 13 | 12 |
| Word forms and a local domain preference | 111 | 4 | 11 | 27 |
| Also defer distant words and case-only acronyms | 77 | 4 | 11 | 18 |

These counts describe the focused display. The strict list remains available
for audit. The 77 include 41 previously judged weak or unrelated records.
The 18 new positions lack a judgement from the earlier review. The change
in count cannot establish better scientific precision. HiTIPS and scConform
left the first five in their respective groups. Both remain discoverable
in the strict list.

A direct public lookup for “linear mixed models” supplied an entry for
[msqrob2](https://bioconductor.org/packages/release/bioc/html/msqrob2.html)
whose description used the singular. Allowing that word form and giving
local priority to proteomics brought it to the first position for that
example. The package is a conditional lead for mass spectrometry. The
researcher's measurement platform was unspecified. This example informed
the rule and cannot independently validate it.

## Six fresh synthetic questions

Before fetching new results, we fixed two generic public phrases per
question, one local context phrase and expected labels. The test asked
whether a full tool label appeared among the first five results per source.
It excluded seeded name lookups. The comparison includes one negative control.

| Task | Expected labels in original top five | Expected labels in focused top five |
| --- | --- | --- |
| Particle trajectories | None | None |
| Existing tree visualisation | None | None |
| Plant names | taxize, WorldFlora | WorldFlora |
| Microscope image conversion | None | None |
| Pathway enrichment | None | None |
| Non-biological control | One unrelated workflow | No displayed results |

The five positive cases yielded two exact label hits under the original
rule and one under the focused rule. In both conditions the hits covered
one question. The test ignores longer labels containing an acronym and other
plausible alternatives. For example, the record with “TNRS” in parentheses
was present in both lists. [taxize](https://cran.r-project.org/web/packages/taxize/index.html)
moved to sixth place, while [WorldFlora](https://cran.r-project.org/web/packages/WorldFlora/index.html)
remained visible. The first page of the API can also omit suitable records.
No ranking changes were fitted to these examples. The strict list is
retained to make displaced leads inspectable.

A separate replay of 32 earlier name lookups yielded 11 unverified matches
and 21 unresolved labels. None was promoted into discovery solely by name.
For example, the [FInCH imaging plugin](https://github.com/Lee-Cody/FInCH/)
and the [finch archive reader](https://cran.r-project.org/web/packages/finch/index.html)
serve different tasks.

## Limits

These are retrieval probes from one coordinator. They cannot establish
real-user preference, permission to use a tool, or end-to-end performance.
Future checks should vary the public query vocabulary and evaluate the
first-page cutoff as well as local ordering. Keep the two effects separate.
