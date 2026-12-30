// Shared by the browser, prompt builder and both local readers.
(function (root) {
  'use strict';
  const guidance = Object.freeze({
    starter: "Use a fresh clone of https://github.com/MichaLie/research-tool-navigator in a new folder. Leave existing copies alone. Follow its AGENTS.md.\nAsk what data I have and what result I need if I haven’t already said. Compare examples and explain what to check first.\nUse descriptions only. Leave my files closed.",
    heading: 'Examples to explore',
    start: 'Describe your data and the result you need.',
    retry: 'Try fewer words or a broader term. Keep the key detail.',
    notice: 'These examples give a quick overview. The list isn’t exhaustive. Check the inputs, outputs and limits.',
    scope: 'This search isn’t exhaustive.',
    empty: 'No close matches for this wording.',
    next: 'Try a broader term or one step at a time.'
  });
  if (typeof module === 'object' && module.exports) module.exports = guidance;
  else root.SearchGuidance = guidance;
})(globalThis);
