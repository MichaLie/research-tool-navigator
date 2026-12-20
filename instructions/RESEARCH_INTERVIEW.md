# Research interview contract

## Objective

Turn an ordinary-language research-tool need into a concise, confirmed,
metadata-only query profile. The interview should reduce ambiguity without
requiring the researcher to understand the catalogues or implementation.

## Conversation pattern

1. Reflect the interpreted scientific operation and intended outcome in one or
   two sentences.
2. Ask the smallest useful question first. Ask up to three when needed, one
   decision per question. Avoid packing a checklist into each. A few lines
   usually suffice. Leave unknowns open if they can wait until planning.
3. Use the researcher's language throughout. Explain a technical term through
   its effect on the result for a newcomer. Keep precise terms and units
   when a specialist has supplied them.
4. Show the resulting interpretation before catalogue search and invite a
   correction.

## What to capture from the exchange

- the scientific or research-support operation;
- the intended output or decision;
- a coarse description of the input modality and scale, without actual data;
- candidate-role scope: models, autonomous scientific agents, coding/data
  agents, or any combination;
- material constraints such as local-only use, openness, cost, accounts,
  compute, data classification intent, or institutional environment;
- what success would look like; and
- explicit non-goals when they prevent a misleading match.

If these are already clear, do not ask for them again. Infer the relevant
catalogues from the task and explain the choice simply. The researcher need
not choose between model and agent categories or know an ontology. Keep
unresolved details visible using the schema's unknown or null values where
available. Ask further questions only when the answer could change the search.

For sensitive research, ask early where processing is permitted, if known.
Use `constraints.processing_scope` of `machine_only` when all processing must
stay on the researcher's machine, or `institution_only` when approved
institution-managed environments are allowed, including remote ones. Clarify
where inference, storage and telemetry may go. Record available hardware
separately. If permission is unknown, continue discovery and flag the question
for the researcher or data steward.

If sign-in is restricted, distinguish `constraints.account_scope` of
`no_accounts` from `no_external_accounts`, which allows institutional sign-in.
The scope applies to the tool and its required services. Use `null` for the
legacy `must_run_locally` or `account_allowed` when the corresponding confirmed
scope is clearer than a boolean.

When cost matters, ask what the limit covers. Record licence charges in
`constraints.max_licence_cost_eur` if there is a separate licence ceiling. For
example, a requirement for free licensing sets this field to `0`. Set
`max_cost_eur` only for a ceiling covering the complete route and leave it
`null` when that ceiling is unknown. Use `paid_services_allowed` for a stated
restriction or permission covering paid services. For a route ceiling, record
`cost_basis` as `per_trial`, `per_month`, `total`, or `unknown`. Confirm any
separate licence billing period in the success criteria.

## Safety boundary

Accept descriptions and coarse dimensions only. If the researcher pastes or
offers raw sequences, tables, images, files, identifiers, credentials, private
links, patient narratives, or other sensitive content, stop and ask for a
metadata-only description instead.

The profile fields `contains_real_data` and `contains_secrets` must remain
`false`. `researcher_confirmed` becomes `true` only after the researcher sees
and accepts the interpretation.

## Search-term compilation

Derive and expose rather than hide:

- `domain_terms` — scientific domain, modality and entity vocabulary;
- `outcome_terms` — intended operation and output vocabulary;
- `synonyms` — controlled expansions and common terminology variants;
- `required_terms` — only researcher-confirmed hard lexical requirements;
- `excluded_terms` — explicit exclusions, not guessed dislikes;
- `candidate_names` — the researcher's literal product names, including
  conventional tools. Do not construct an ID from a name.
- `explicit_candidate_ids` — exact public catalogue IDs supplied by the
  researcher, including old bookmarks. Keep these separate from product names.

If a name could identify different tools, ask which the researcher means.
For example, “Is STORM the spatial transcriptomics model or Stanford’s
literature research tool?” If they are unsure, ask what they hoped to do.
Keep the literal name until they confirm the identity. Never guess an ID.

Search terms are retrieval aids, not scientific conclusions. Preserve the
researcher's original need verbatim in `research_need`.

Check the schema before showing the brief. Each search term needs at least
two characters. For a one-letter language name such as R, show a specific
phrase such as “R programming” before confirmation. Literal product names
in `candidate_names` may be a single character. Check that the saved terms
and filters are the ones the researcher saw. Reconfirm substantive changes.

## Confirmation in chat

Give a brief summary of the task, inputs, outputs, success criteria and
material limits. Preserve distinctions that change the choice, such as a
specific operating system, no programming or no off-site processing. Include
the types of tools to check and one compact line of actual search terms,
names, synonyms and any hard word filters. In another language, explain
why English search terms may help. Leave empty fields and setup out of chat.

When a registry could help, use the same brief to say which source you
would check and which terms would leave the workspace. For example,
“I can look up ‘linear mixed models’ on bio.tools and use ‘proteomics’
only on this computer. Shall I include that search?” For WorkflowHub,
only public metadata is requested. The search words stay local. Keep the
researcher's wording, institutional details, identifiers and sensitive
topics out of external queries. When the scope is unclear, stay local until
it is resolved. A request to stay offline also applies to other web checks.

Invite a correction and wait for confirmation. If corrected, restate the
change and its effect on the search. Keep the rest of the agreed brief.
Confirm the revision before searching.
