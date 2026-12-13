// The prompt is static. Reading and copying it never requires a request.
const promptText = document.getElementById('starter');
const promptBox = document.getElementById('prompt');
const copy = document.getElementById('copy');
const toggle = document.getElementById('toggle');
const hint = document.querySelector('.hint');

function showPrompt(visible) {
  promptBox.hidden = !visible;
  toggle.setAttribute('aria-expanded', String(visible));
  toggle.querySelector('span').textContent = visible ? 'Hide prompt' : 'View prompt';
}

showPrompt(false);
document.querySelector('.actions').hidden = false;
toggle.addEventListener('click', () => showPrompt(promptBox.hidden));
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent.trim());
    copy.querySelector('span').textContent = 'Copy again';
    hint.textContent = 'Copied. Paste into your coding agent in a clean workspace.';
  } catch {
    // Includes local previews and browsers that deny clipboard access.
    showPrompt(true);
    const selection = window.getSelection();
    if (selection) selection.selectAllChildren(promptText);
    hint.textContent = 'Automatic copy is unavailable. Copy the text below manually.';
  }
});

const choices = document.querySelector('.choices');
const options = choices.querySelectorAll('button');

function displayExample(active) {
  for (const option of options) {
    const selected = option === active;
    option.setAttribute('aria-pressed', String(selected));
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  }
}

for (const option of options) {
  option.addEventListener('click', () => displayExample(option));
}
displayExample(options[0]);
choices.hidden = false;
