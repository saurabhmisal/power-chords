'use strict';

// Shared with the public page. No network, storage or model calls.
function createLab(data) {
  const {lessons, drills, build} = data;
  const entries = [...lessons, ...drills];
  const normalize = value => value.normalize('NFKD').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const index = entries.map(entry => ({
    entry, terms: [entry.id, entry.title, ...entry.aliases].map(normalize)
  }));
  function search(question) {
    const query = normalize(question);
    if (!query) return [];
    const exact = index.find(row => row.terms.includes(query));
    if (exact) return [structuredClone(exact.entry)];
    return index.filter(row => row.terms.some(term =>
      (term !== 'inspired' || /\b(book|chapter|cagan|study|read)\b/.test(query)) &&
      (' ' + query + ' ').includes(' ' + term + ' '))).map(row => structuredClone(row.entry));
  }

  function lessonText(item) {
    const lines = [item.id + ' · ' + item.title];
    if (item.url) {
      lines.push(item.lesson, 'Scope · ' + item.scope, 'Limit · ' + item.limit, item.url);
    }
    lines.push('Try it · ' + item.exercise);
    const drill = drills.find(d => d.id === item.drill) || item;
    lines.push('Check your work · ' + drill.rubric);
    if (item.drill) lines.push('Next drill · ' + drill.id + ' ' + drill.title);
    else lines.push('Related reading · ' + lessons.filter(s => s.drill === item.id)
      .map(s => s.id + ' ' + s.title).join(' / '));
    return lines.join('\n\n');
  }

  function study(question) {
    const term = normalize(question);
    if (!term || ['all','list','catalogue','curriculum','moe ali'].includes(term)) {
      return {title:'27 readings and 12 drills', content:[
        data.credit, data.inspiration,
        'Give equal time to reading and practice. Pick an ID, then try its exercise on a real product.',
        ...entries.map(item => item.id + ' · ' + item.title)
      ].join('\n')};
    }
    const matches = search(question);
    if (!matches.length) return {title:'No study match',content:'Try a title, author or ID. Use study list for the full index.'};
    return {title:matches.length === 1 ? matches[0].title : matches.length + ' study matches',
      items:matches, content:matches.map(lessonText).join('\n\n')};
  }

  // Each token represents one distinct, observed user. Never impute missing outcomes.
  function fieldwork(question) {
    const instructions = build.map((line,i) => (i+1) + '. ' + line);
    const help = 'To review actual usage, enter results followed by one status per distinct user (up to ten). Use paid, declined, pending or unoffered. Add a short anonymous reason to a decline, such as declined:timing. Leave unknown reasons blank.';
    if (!/^results(?:\s|$)/i.test(question)) {
      return {title:'Build for ten users',content:[
        question ? 'Product idea · ' + question : 'Start with a product idea.',
        ...instructions, help
      ].join('\n\n')};
    }
    const tokens = question.split(/\s+/).slice(1);
    const valid = /^(paid|declined(?::[a-z0-9_-]{1,32})?|pending|unoffered)$/i;
    if (!tokens.length || tokens.length > 10 || !tokens.every(s => valid.test(s))) {
      return {title:'Check your results',content:help};
    }
    const counts = {used:tokens.length,paid:0,declined:0,pending:0,unoffered:0};
    const reasons = new Map(), missing = [];
    tokens.forEach((token,i) => {
      const [status,reason] = token.toLowerCase().split(':');
      counts[status]++;
      if (status !== 'declined') return;
      if (!reason) missing.push('U'+(i+1));
      else reasons.set(reason,(reasons.get(reason)||0)+1);
    });
    const offered = counts.used - counts.unoffered;
    const lines = [
      counts.used + '/10 used the product. ' + offered + ' saw an offer. ' + counts.paid + ' paid.',
      counts.declined + ' declined, ' + counts.pending + ' pending, ' + counts.unoffered + ' without an offer.',
      counts.paid ? 'First payment reported. Check why the buyer switched.' : 'No completed payment reported yet.',
      ...Array.from(reasons,([label,n]) => 'Reported reason · ' + label + ' (' + n + ')')
    ];
    if (missing.length) lines.push('Missing reasons for ' + missing.join(', ') + '. Ask what they chose instead and why.');
    if (counts.pending) lines.push('Check unresolved offers before classifying them.');
    if (counts.unoffered) lines.push('Investigate why some users never saw an offer.');
    if (counts.used < 10) lines.push('Observe ' + (10-counts.used) + ' more independent users.');
    lines.push(build.at(-1));
    return {title:'Review this cohort',counts,missing,content:lines.join('\n\n')};
  }
  function run(operation,question='') {
    if (typeof question !== 'string' || question.length > 16000) throw Error('Invalid Prism input.');
    if (operation === 'study') return study(question.trim());
    if (operation === 'build') return fieldwork(question.trim());
    throw Error('Expected study or build.');
  }
  return {run,search,lessonText};
}
module.exports = { createLab };
