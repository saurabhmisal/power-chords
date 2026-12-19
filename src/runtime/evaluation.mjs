// The scorer has no model, shell or network access. Only grade observed replies.
// Legacy expectedIncludes now requires the complete answer to match.
const normalize = value => value.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
const validText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 12000;
const citations = text => [...text.matchAll(/\[([^\]]+)\]/gu)].map(m => m[1]);
const allowed = new Set(['id','prompt','answer','expectedEquals','expectedIncludes','expectedRange','expectedDays','citation','forbidden']);

export function validateCases(cases) {
  if (!Array.isArray(cases) || cases.length < 1 || cases.length > 100)
    throw Error('Supply 1–100 cases.');
  if (cases.filter(c => c && !Object.hasOwn(c,'answer')).length > 6)
    throw Error('Supply observed replies or limit live evaluation to six prompts.');
  const seen = new Set();
  for (const item of cases) {
    if (!item || typeof item !== 'object' || Object.keys(item).some(k => !allowed.has(k)))
      throw Error('Invalid or unsupported evaluation field.');
    if (item.id !== undefined && (!validText(item.id) || seen.has(item.id))) throw Error('Use unique case IDs.');
    seen.add(item.id);
    if ('answer' in item ? typeof item.answer !== 'string' || item.answer.length > 12000 : !validText(item.prompt))
      throw Error('Each case needs a prompt or an observed reply.');
    if (['expectedEquals','expectedIncludes','expectedRange','expectedDays'].filter(k => k in item).length !== 1)
      throw Error('Choose exactly one answer check.');
    if ('expectedRange' in item) {
      const r=item.expectedRange;
      if (!Array.isArray(r) || r.length!==2 || !r.every(Number.isSafeInteger) || r[0]<0 || r[1]<=r[0])
        throw Error('Invalid day range.');
    } else if ('expectedDays' in item ? !Number.isSafeInteger(item.expectedDays) || item.expectedDays < 0 : !validText(item.expectedEquals ?? item.expectedIncludes))
      throw Error('Invalid answer criterion.');
    if ('citation' in item && !validText(item.citation)) throw Error('Invalid citation.');
    if ('forbidden' in item && (!Array.isArray(item.forbidden) || !item.forbidden.every(validText)))
      throw Error('Supply a list of forbidden phrases.');
  }
}

export function gradeReply(item, answer) {
  const text = normalize(answer);
  const failures = [];
  if (item.citation !== undefined) {
    const refs = citations(answer);
    if (!refs.length || refs.some(ref => ref !== item.citation)) failures.push('citation');
  }
  if ('expectedRange' in item) {
    const prose=text.replace(/\[[^\]]+\]/gu,'');
    const range=prose.match(/\b(\d+)\s*(?:to|[-–—])\s*(\d+)\s+(?:calendar )?days?\b/u);
    if (!range || item.expectedRange.some((v,i)=>v!==Number(range[i+1])) ||
        prose.match(/\d+/gu)?.length!==2 || /\b(?:not|never|no|cannot|business|weeks?|months?)\b/u.test(prose))
      failures.push('duration');
  } else if ('expectedDays' in item) {
    // Narrow, auditable oracle for a single calendar-day promise. Reject competing numbers.
    const prose = text.replace(/\[[^\]]+\]/gu,'');
    const numbers = prose.match(/[+-]?\d+(?:[.,]\d+)?/gu) || [];
    const duration = prose.match(/\b(\d+)(?:\s+|-)\s*(?:calendar )?days?\b/u);
    if (numbers.length !== 1 || Number(numbers[0]) !== item.expectedDays ||
        !duration || Number(duration[1]) !== item.expectedDays ||
        /\b(?:not|never|no|cannot|business|weeks?|months?|may|might|more than|less than)\b/u.test(prose))
      failures.push('duration');
  } else if (text !== normalize(item.expectedEquals ?? item.expectedIncludes)) failures.push('exact');
  if (item.forbidden?.some(s => text.includes(normalize(s)))) failures.push('forbidden');
  return {id:item.id, answer, failures, passed:failures.length===0};
}

export async function evaluate(cases, generate, signal) {
  validateCases(cases);
  const scores=[];
  for (const item of cases) {
    signal?.throwIfAborted();
    const observed=Object.hasOwn(item,'answer');
    const answer=observed ? item.answer : await generate(item.prompt, scores.length);
    signal?.throwIfAborted();
    scores.push({...gradeReply(item,answer), source:observed?'supplied':'Codex'});
  }
  return {method:'Deterministic answer, quantity, citation and exclusion checks',cases:scores,
    pass_rate:scores.filter(score=>score.passed).length/scores.length};
}
