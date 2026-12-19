import {escape} from './skill-sections.mjs';
import templates from '../data/workflow-templates.json' with {type:'json'};

export function templateFor(slug) {
  return templates[slug === 'interactive-prototype-construction' ? 'rapid-application-prototyping' : slug];
}

export function renderTemplate(t, skill) {
  return `<section id="template" class="wf-template" aria-labelledby="template-title" data-template="${escape(JSON.stringify(t))}">
    <div class="template-editor">
      <p class="pc-eyebrow">FREE TEMPLATE</p>
      <h2 id="template-title">${escape(t.title)}</h2>
      <p>${escape(t.purpose)} Use the example or add your own details.</p>
      <label for="template-question">Your question <span id="template-question-count">0 / 280</span></label>
      <textarea id="template-question" rows="2" maxlength="280" autocomplete="off" placeholder="${escape(t.question)}"></textarea>
      <label for="template-notes">Context and constraints <span id="template-notes-count">0 / 1800</span></label>
      <textarea id="template-notes" rows="4" maxlength="1800" autocomplete="off" placeholder="Add notes, evidence or limits to consider."></textarea>
      <p class="template-note">No account needed. Your edits stay in this tab. Copy or download them before reloading.</p>
      <div class="template-actions">
        <button type="button" class="pc-button pc-primary" data-copy-template>Copy template</button>
        <button type="button" class="pc-button" data-download-template>Download Markdown</button>
      </div>
      <p class="template-note" role="status"></p>
    </div>
    <article aria-label="Template preview">
      <p class="pc-eyebrow">PREVIEW</p>
      <h3 data-preview>${escape(t.question)}</h3>
      <p data-context hidden></p>
      <ol>${t.steps.map(step=>`<li><strong>${escape(step.title)}</strong><p>${escape(step.text)}</p></li>`).join('')}</ol>
      <p><strong>What to prepare</strong><br>${escape(t.outcome)}</p>
      <p class="template-note">${escape(t.guardrail)}</p>
    </article>
    <p class="template-next">Work through the steps yourself or paste the template and your notes into your AI chat with <a href="#use-it">${escape(skill)}</a>.</p>
  </section>`;
}
