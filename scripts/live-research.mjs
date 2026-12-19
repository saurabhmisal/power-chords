// Deterministic checks for the synthetic research and planning inputs.
// Inspect deliverables and actual job data, never prompt text or source echoes in receipts.
function check(description, predicate) {
  return {description,run:({job,text})=>{
    const answer=String(text??'').toLowerCase().replace(/[*_\x60]/g,'').replace(/[–—‑]/g,'-');
    return Boolean(answer.trim() && predicate(answer,job));
  }};
}

function near(text,first,second,gap=80) {
  const pattern=new RegExp(first.source,'g');
  for (const hit of text.matchAll(pattern)) {
    const before=text.slice(Math.max(0,hit.index-gap),hit.index);
    const after=text.slice(hit.index+hit[0].length,hit.index+hit[0].length+gap);
    if(second.test(before) || second.test(after))return true;
  }
  return false;
}

// Test real connected nodes, ignoring orphan labels. Use either edge orientation
// for equivalent formulations such as "owns" and "belongs to".
function graph(job) {
  const nodes=new Map((job?.structured?.nodes??[]).map(n=>[String(n.id),String(n.label||n.id).toLowerCase()]));
  const pairs=[];
  for(const {from,to} of job?.structured?.edges??[]) {
    const a=nodes.get(String(from)), b=nodes.get(String(to));
    if(a && b && from!==to)pairs.push([a,b]);
  }
  return {
    contains:pattern=>pairs.some(pair=>pair.some(label=>pattern.test(label))),
    links:(x,y)=>pairs.some(([a,b])=>(x.test(a)&&y.test(b))||(x.test(b)&&y.test(a)))
  };
}

function marketScenarios(answer) {
  // Normalize compact money units and thousands separators, then check exact amounts.
  const clean=answer.replace(/(\d)[,\u202f](?=\d{3}\b)/g,'$1');
  const amounts=new Set();
  for(const [,raw,unit] of clean.matchAll(/(?<![\d.])(\d+(?:\.\d+)?|\.\d+)\s*(thousand|million|k|m)?\b/g)) {
    const factor=unit?.startsWith('m')?1e6:unit?1e3:1;
    amounts.add(Number(raw)*factor);
  }
  return /\b500\b/.test(clean) && [120000,300000,600000].every(amount=>amounts.has(amount));
}

function scoreFor(answer,option,score) {
  // Keep a score bound to its option even in a single-line list.
  const names=/\b(?:input validation|ownership display|automated replay)\b/g;
  const rows=answer.split(/\n|;|(?=\b(?:input validation|ownership display|automated replay)\b)/);
  return rows.some(row=>option.test(row) && score.test(row.replace(names,'')));
}

const unknown=/\b(?:unknown|unconfirmed|not (?:yet )?(?:confirmed|established|set|measured|provided|known|available|supplied)|tbd|pending|open|unset|unmeasured|missing|to (?:be )?(?:measure|establish|collect)|no baseline)\b/;

// Match a status attached to the baseline. An unknown target or an open
// approval elsewhere in the plan says nothing about the current measurement.
function unmeasuredBaseline(answer) {
  const clauses=answer.split(/[.;!?\n]/).filter(s=>/\bbaseline\b/.test(s));
  if(clauses.some(s=>/\bbaseline\s*(?:(?:is|was|measured|recorded|established|at|of)\s*|[:=|]\s*)*\d/.test(s)))return false;
  return clauses.some(s=>
    /\b(?:no|unknown|missing|unmeasured|unavailable|unset|unconfirmed)\s+(?:measured |current )?baseline\b/.test(s) ||
    /\bbaseline\b[\s:|=-]*(?:(?:is|remains|status|value|currently|still)\s*[:|=-]?\s*)*(?:unknown|unmeasured|missing|unavailable|unset|unconfirmed|pending|tbd|not (?:yet )?(?:known|measured|provided|established|recorded|available|supplied|set)|(?:yet )?to be (?:measured|collected|established|determined))\b/.test(s) ||
    /\b(?:measure|collect|establish|capture)\s+(?:the |a )?(?:current |initial )?baseline\b/.test(s));
}

function roadmapCapacity(answer) {
  // Accept headcount prose and label-first tables, but never use a sprint
  // number or a count belonging to the other role as a substitute.
  const engineers=/\b(?:2|two)[ \t]+(?:[x×][ \t]*)?(?:software )?engineers\b|\b(?:software )?engineers[ \t]*[:=|][ \t]*(?:2|two)\b/;
  const designer=/\b(?:1|one|a)[ \t]+(?:[x×][ \t]*)?(?:(?:product|ux) )?designer\b|\bdesigners?[ \t]*[:=|][ \t]*(?:1|one)\b/;
  return engineers.test(answer)&&designer.test(answer);
}

export const checks={
  '01':check('checks the six-of-eight sample, spreadsheet use and the 18-minute median',answer=>
    /\b(?:6|six)\s*(?:\/|of|out of|in)\s*(?:8|eight)\b/.test(answer) &&
    /\bspreadsheet/.test(answer) && near(answer,/\bmedian\b/,/\b18[ -]?(?:min(?:ute)?s?|m)\b/)),
  '02':check('checks for 500 eligible companies and annual scenarios of $120,000, $300,000 and $600,000',marketScenarios),
  '03':check('checks the two price points, replay controls and the single-tenant limit',answer=>
    /\b200\b/.test(answer) && /\b650\b/.test(answer) && /\breplay\b/.test(answer) &&
    /\b(?:single|one|1)[ -]tenant\b/.test(answer) && /\bcsv\b/.test(answer) && /\baudit (?:log|trail)/.test(answer)),
  '04':check('looks for the CIO’s budget role, privacy approval and the single sign-on requirement',answer=>
    near(answer,/\bcio\b/,/\bbudget\b/) && near(answer,/\bprivacy officer\b/,/approv|sign[- ]off|authoriz/) &&
    /\b(?:sso|single sign[- ]on)\b/.test(answer) && near(answer,/\bbudget\b/,unknown,135)),
  '05':check('checks for connected retry and ownership evidence and a customer satisfied with the status page',(answer,job)=>{
    const g=graph(job);
    return g.contains(/retr(?:y|ies)|duplicat/) && g.contains(/owner|accountab/) &&
      near(answer,/status (?:page|view|screen)/,/sufficien|enough|satisf|adequate|works|meets|counter|no (?:need|change)/);
  }),
  '06':check('checks both source references and verifies that each extraction contains its own pilot requirement',(answer,job)=>{
    const docs=job?.computed?.ingest?.documents??[];
    return docs.length===2 && ['pilot-notes.docx','pilot-brief.pdf'].every(name=>answer.includes(name)) &&
      docs.some(d=>d.name==='pilot-notes.docx' && /automatic retries are excluded/i.test(d.text)) &&
      docs.some(d=>d.name==='pilot-brief.pdf' && /security review is open/i.test(d.text));
  }),
  '08':check('checks the customer, order, delivery, dispatcher, partner, event and incident links in the graph',(_,job)=>{
    const g=graph(job);
    return g.links(/customer/,/order/) && g.links(/order/,/deliver/) && g.links(/dispatch/,/deliver/) &&
      g.links(/partner/,/event/) && g.links(/event/,/incident/);
  }),
  '10':check('looks for the automatic retry exclusion and an owner lookup time metric with an unknown baseline',answer=>
    near(answer,/auto(?:matic(?:ally)?|mated)?[ -]retr(?:y|ies)/,/exclud|no\b|non[- ]goal|out of scope|without|never|must not|cannot|disabled|prohibit|reject|not (?:in|allowed)/) &&
    near(answer,/\btime\b|duration|seconds/,/owner|accountab/) && unmeasuredBaseline(answer)),
  '11':check('checks connected journey steps and the identity, inventory and unavailable customer exceptions',(answer,job)=>{
    const g=graph(job);
    return g.contains(/identity|verif|kyc/) && g.contains(/shift/) && g.contains(/pickup|pick.?up/) &&
      near(answer,/identity|verification/,/reject|fail|deni/) && near(answer,/inventory|stock/,/missing|out of|unavailable|short|lack|absent/) &&
      near(answer,/customer|recipient/,/unavailable|absent|no.?show|not (?:present|home|available)|unreachable|away/);
  }),
  '12':check('checks the team size, partner API access and a security review in the dependency graph',(answer,job)=>{
    const g=graph(job);
    return roadmapCapacity(answer) &&
      g.contains(/\bapi\b/) && g.contains(/security/);
  }),
  '13':check('compares the ownership, validation and replay scores with impact times confidence divided by effort',answer=>
    scoreFor(answer,/ownership display/,/(?<![\d.])3\.15(?:0*)\b/) &&
    scoreFor(answer,/input validation/,/(?<![\d.])2\.13(?:3*)\b/) &&
    scoreFor(answer,/automated replay/,/(?<![\d.])0?\.450*\b/)),
  '14':check('looks for a seven-day activation window, error rate and support guardrails, and a comparison group',answer=>
    near(answer,/\b(?:7|seven)[- ]days?\b|\b168[- ]hours?\b/,/activat|complet|setup/) &&
    /error[- ]rate/.test(answer) && near(answer,/\bsupport\b/,/contact|ticket|case|request/) &&
    /\b(?:control|comparison (?:group|arm)|holdout)\b/.test(answer))
};
