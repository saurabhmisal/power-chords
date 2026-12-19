import test from 'node:test';
import assert from 'node:assert/strict';
import {templateFor, renderTemplate} from '../scripts/workflow-templates.mjs';
import {formatTemplate} from '../landing/workflow-template.js';

const slugs = ['customer-problem-discovery','rapid-application-prototyping','hypothesis-and-experiment-design'];
test('each template exports a complete distinct brief', () => {
  assert.equal(new Set(slugs.map(slug => templateFor(slug).title)).size, 3);
  for (const slug of slugs) {
    const t = templateFor(slug);
    const text = formatTemplate(t);
    assert.ok(text.startsWith('# ' + t.title + '\n'));
    for (const field of [t.question, t.purpose, t.outcome, t.guardrail]) assert.ok(text.includes(field));
    assert.equal((text.match(/^### [1-4][.]/gm) || []).length, 4);
    for (const {title, text: detail} of t.steps) assert.ok(text.includes(title + '\n' + detail));
    assert.match(renderTemplate(t, 'Test & check'), /Test &amp; check/);
  }
});
test('both prototyping workflows share a brief and unrelated workflows have none', () => {
  assert.equal(templateFor('interactive-prototype-construction'), templateFor(slugs[1]));
  assert.equal(templateFor('prd-and-specification-writing'), undefined);
});
test('optional inputs keep the original defaults, formatting and editor limits', () => {
  const t = templateFor(slugs[0]);
  assert.equal(formatTemplate(t, ' \n ', '   '), formatTemplate(t));
  assert.ok(!formatTemplate(t).includes('## Your context'));
  const text = formatTemplate(t, '  How\n\ncan setup improve?  ', ' One\nTwo ');
  assert.ok(text.includes('## Your question\nHow can setup improve?'));
  assert.ok(text.includes('## Your context\nOne\nTwo\n'));
  const long = formatTemplate(t, 'Q'.repeat(500), 'N'.repeat(2500));
  assert.ok(long.includes('Q'.repeat(280)) && !long.includes('Q'.repeat(281)));
  assert.ok(long.includes('N'.repeat(1800)) && !long.includes('N'.repeat(1801)));
});
