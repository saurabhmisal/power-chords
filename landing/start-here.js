document.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy-starter]');
  if (!button) return;
  const guide = button.closest('[data-start-here]');
  const input = guide.querySelector('[data-starter-prompt]');
  const status = guide.querySelector('[data-starter-status]');
  try {
    await navigator.clipboard.writeText(input.value);
    status.textContent = 'Starter prompt copied.';
  } catch {
    input.focus();
    input.select();
    status.textContent = 'Prompt selected. Copy it with your keyboard.';
  }
});
for (const button of document.querySelectorAll('[data-copy-starter]')) button.hidden = false;
