export function formatTemplate(template, question = '', notes = '') {
  const heading = question.replace(/\s+/g, ' ').trim().slice(0, 280) || template.question;
  const context = notes.trim().slice(0, 1800);
  return [
    '# ' + template.title,
    '## Your question\n' + heading,
    '## Intent\n' + template.purpose,
    ...(context ? ['## Your context\n' + context] : []),
    '## Working steps',
    ...template.steps.map(({title, text}, i) => '### ' + (i + 1) + '. ' + title + '\n' + text),
    '## Take forward\n' + template.outcome,
    '## Keep in mind\n' + template.guardrail,
  ].join('\n\n') + '\n';
}

function setupTemplate(section) {
  const data = JSON.parse(section.dataset.template);
  const question = section.querySelector('#template-question');
  const notes = section.querySelector('#template-notes');
  const status = section.querySelector('[role="status"]');
  const preview = section.querySelector('[data-preview]');
  const context = section.querySelector('[data-context]');
  const markdown = () => formatTemplate(data, question.value, notes.value);

  function update() {
    status.textContent = '';
    preview.textContent = question.value.trim() || data.question;
    context.textContent = notes.value.trim();
    context.hidden = !context.textContent;
    for (const field of [question, notes]) {
      section.querySelector('#' + field.id + '-count').textContent = field.value.length + ' / ' + field.maxLength;
    }
  }
  section.addEventListener('input', update);
  update();
  section.querySelector('[data-copy-template]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(markdown());
      status.textContent = 'Template copied.';
    } catch {
      status.textContent = 'Clipboard unavailable. Download the Markdown file instead.';
    }
  });
  section.querySelector('[data-download-template]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([markdown()], {type:'text/markdown;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = section.closest('[data-workflow]').dataset.workflow + '-template.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Markdown download started.';
  });
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-template]').forEach(setupTemplate);
}
