import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const startSteps = [
  ['Describe your task.', 'Tell the app what you want to do and what you want back.'],
  ['Add your material.', 'Attach or paste the notes or files the app is allowed to use.'],
  ['Use one request.', 'Copy the starter prompt, fill in the brackets, and review the draft you get back.']
];

export const starterPrompt = `My goal is [what I want to do]. Use [the material attached or pasted below]. Give me [the result I want].

Use the Power Chords skills that fit this goal. Use each step’s result in the next step. Return one draft with the sources you used, what you completed, and anything I should check. Keep the work in draft. If a tool or source is missing, say what you could do with the material provided.

If you cannot read installed skills or the attached guide, follow this sequence in the chat: find the issues and cite the notes, turn the strongest evidence into a plan with checks for success, then create the requested draft or describe it in text. Use only the steps that fit my goal.`;

export const starterExample = 'Use these signup complaints to find what to fix first, write a short plan, and sketch the improved signup screen.';
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

export function startHereMarkup({guide = '', pencil = true} = {}) {
  return `<section class="pc-start-here" data-start-here aria-label="Start Here">
    <h3>Start Here</h3>
    <ol>${startSteps.map(([label, body])=>`<li><strong>${label}</strong> ${body}</li>`).join('')}</ol>
    <p><strong>Example</strong> ${starterExample}</p>
    <label>Starter prompt<textarea data-starter-prompt readonly rows="5">${escape(starterPrompt)}</textarea></label>
    <div class="pc-starter-actions"><button type="button" data-copy-starter hidden>Copy starter prompt</button><span data-starter-status role="status"></span></div>
    <p>In a chat app, paste the prompt and attach the skill instructions or the compact guide. If you already installed the skills, paste the prompt into a new chat.${guide ? ` <a href="${escape(guide)}">Open the compact guide</a>.` : ''}</p>
    ${pencil ? '<p>In Pencil with the one-request workflow, choose Documents → Create a draft → From one request. Review the steps and sources before you run it.</p>' : ''}
  </section>`;
}

export function startHereMarkdown() {
  return ['## Start Here', ...startSteps.map(([label, body],i)=>`${i+1}. **${label}** ${body}`),
    '', `**Example** ${starterExample}`, '', '### Starter prompt', '',
    ...starterPrompt.split('\n').map(line=>line ? '> '+line : '>'), '',
    'Paste the prompt into your AI app. Attach the skill instructions or the compact guide if the app can read files. If you have already installed the skills, the app can look up the right instructions.',
    '', 'In Pencil with the one-request workflow, choose Documents → Create a draft → From one request. Review the steps and sources before you run it.'].join('\n');
}

export async function buildRequestCatalog(root, skills) {
  const {categories,examples} = JSON.parse(await readFile(join(root,'data/skill-library-copy.json'),'utf8'));
  return skills.map(skill => ({
    id: skill.slug, name: skill.name, category: categories[skill.family],
    task: examples[skill.slug], inputs: skill.inputs, steps: skill.steps, outputs: skill.outputs
  }));
}

export function requestGuide(catalog) {
  return `# Power Chords · One request

${startHereMarkdown()}

## How the skills work together

Choose only the skills that help reach the requested result. Match each step’s output to what the next step needs. Use the notes or files supplied by the user as evidence. Tell the user which claims need checking and what is missing. Where an app lacks a tool, give a text draft or plan and mark the step that needs the tool.

Example sequence for the signup task: Customer Discovery Compass → PRD Blueprint → App Prototyping Foundry. Group the complaints with their supporting quotes, turn the findings into a brief with success checks, then use that brief to sketch the updated form.

## Skill guide

${catalog.map(skill=>`### ${skill.name}
ID: \`${skill.id}\` · ${skill.category}

Example: ${skill.task}

- **Bring** ${skill.inputs.join(' · ')}
- **Steps** ${skill.steps.join(' → ')}
- **Produces** ${skill.outputs.join(' · ')}
`).join('\n')}`;
}
