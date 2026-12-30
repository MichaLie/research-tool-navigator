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
    hint.textContent = 'Copied. Paste into your agent with the prototype folder open.';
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

function exampleFromHash() {
  return Array.from(options).find(option => option.getAttribute('aria-controls') === location.hash.slice(1));
}

for (const option of options) {
  option.addEventListener('click', () => {
    displayExample(option);
    // Keep a link to this example without adding a Back step for every choice.
    try {
      history.replaceState(history.state, '', '#' + option.getAttribute('aria-controls'));
    } catch {
      // Some local file viewers restrict history updates. The choice still works.
    }
  });
}

function openLinkedExample() {
  const example = exampleFromHash();
  if (!example) return;
  displayExample(example);
  // Use the actual height of the title and wrapped buttons for native fragment jumps.
  const panel = document.getElementById(example.getAttribute('aria-controls'));
  const title = document.getElementById('example-title');
  const offset = panel.getBoundingClientRect().top - title.getBoundingClientRect().top;
  panel.style.scrollMarginTop = 'calc(' + offset + 'px + 1.8rem)';
  panel.scrollIntoView({block: 'start'});
}

choices.hidden = false;
displayExample(exampleFromHash() || options[0]);
window.addEventListener('load', () => {
  // Firefox can land on #resources before the prompt and inactive examples collapse.
  const resources = document.querySelector('#resources:target');
  if (resources) resources.scrollIntoView({block: 'start'});
  else openLinkedExample();
});
window.addEventListener('hashchange', openLinkedExample);
