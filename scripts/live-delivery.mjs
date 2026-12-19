import {isDeepStrictEqual as same} from 'node:util';

// Inspect only returned data. Never execute an agent-generated script or open its URLs.
const artifact=(files,name)=>files?.get(name)?.toString('utf8') ?? '';
const has=(text,...patterns)=>patterns.every(pattern=>pattern.test(text));
function readJSON(files,name) {
  try { return JSON.parse(artifact(files,name)); } catch { return null; }
}
function graph({job,files}) {
  const {nodes=[],edges=[]}=job?.structured ?? {};
  if(!Array.isArray(nodes)||!Array.isArray(edges)||!edges.length||
     !has(artifact(files,'workflow.svg'),/<svg\b/i,/<path\b/i))return '';
  const labels=new Map(nodes.map(n=>[String(n.id),[n.id,n.label].join(' ')]));
  if(edges.some(e=>!labels.has(String(e.from))||!labels.has(String(e.to))))return '';
  return edges.map(e=>[labels.get(String(e.from)),e.label,labels.get(String(e.to))].join(' ')).join('\n');
}
function prototype(files) {
  const html=artifact(files,'prototype.html').replace(/<!--[\s\S]*?-->/g,'');
  if(!has(html,/<input\b/i,/<(?:button\b|input\b[^>]*type=["']?submit)/i,/<script\b[^>]*>[\s\S]*?<\/script>/i,
      /addEventListener\s*\(|on(?:click|submit|change|input)\s*=/i))return '';
  if(/\b(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\()|<(?:script|link|img)\b[^>]*\b(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i.test(html))return '';
  return html;
}
function tableMatches(html,rows) {
  const body=html.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i)?.[1] ?? '';
  const actual=[...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map(row=>[...row[1].matchAll(/<td\b[^>]*>([^<]*)<\/td>/gi)].map(cell=>cell[1]));
  return same(actual,rows.map(row=>Object.values(row).map(String)));
}

export const checks={
  '15':{
    description:'checks the POST /orders fields, signed order.updated webhook and duplicate delivery handling',
    run:input=>has(input.text,/POST[\s\W]*\/orders\b/i,/\bexternal[_ -]id\b/i,/\bitems\b/i,
      /\border\.updated\b/i,/sign(?:ed|ature|ing)/i,/idempoten|dedup|duplicat/i)
      && /order|webhook/i.test(graph(input))
  },
  '16':{
    description:'looks for partner, reference, severity, filtering, owner and resolution controls in the interactive HTML',
    run:({files})=>has(prototype(files),/partner/i,/reference|\bref\b/i,/severity/i,/filter|search/i,
      /owner|assign/i,/resolv|resolution/i,/required|validity|invalid|validation/i)
  },
  '17':{
    description:'checks the call from handle to authenticate, the missing token error and the demo tenant',
    run:input=>has(input.text,/\bhandle\b/i,/\bauthenticate\b/i,/token/i,/unauthenticated/i,/tenant/i,/\bdemo\b/i)
      && /(?:handle|server\.mjs).*(?:authenticate|auth\.mjs)/i.test(graph(input))
  },
  '18':{
    description:'looks for a queue in the diagram, partner and event deduplication, tenant isolation and audited replay',
    run:input=>/queue|broker|topic|stream/i.test(graph(input))
      && has(input.text,/dedup|idempoten|duplicate/i,/partner.{0,55}event|event.{0,55}partner/i,
        /tenant/i,/isola|partition|segregat|row.level|scop/i,/replay/i,/audit/i)
  },
  '20':{
    description:'checks for a release hold, open security review and an untested rollback',
    run:({text})=>{
      const words=text.replace(/[^\p{L}\p{N}]+/gu,' ');
      return has(words,/\b(?:no go|hold|halt|block(?:ed|er|s)?|defer|not ready|do not (?:deploy|ship|release))\b/i,
        /securit\w*.{0,64}(?:open|pending|incomplete|outstanding|unresolved|not (?:closed|complete|approved))|(?:open|pending|incomplete|outstanding).{0,36}security/i,
        /rollback.{0,64}(?:un(?:tested|proven|verified|rehearsed|exercised)|not (?:yet |been )*(?:test|exercise|drill|rehears|validat|verif)|no (?:test|drill|exercise|rehearsal))|(?:un(?:tested|proven|rehearsed|exercised)|no (?:test|drill|rehearsal)).{0,32}rollback/i);
    }
  },
  '21':{
    description:'checks the wireframe for an incident list, detail and empty states, ownership and retry review',
    run:({files})=>has(artifact(files,'wireframe.html'),/<(?:section|main|article|div)\b/i,/incident/i,
      /queue|list|<table\b/i,/detail|selected|inspect/i,/empty|no (?:open |matching )?(?:incidents|results)/i,
      /owner|assign/i,/review|confirm|approv/i,/retry|retries/i)
  },
  '22':{
    description:'checks for company and API steps, navigation, validation and confirmation in self-contained HTML',
    run:({files})=>has(prototype(files),/company|organization/i,/api/i,/next|continue|proceed|forward/i,
      /back|previous|prev\b/i,/required|validity|invalid|validation/i,/confirm|success|complete/i)
  },
  '23':{
    description:'checks the gateway, queue and worker flow, database deduplication and HTTP 401 on signature failure',
    run:input=>has(graph(input),/gateway/i,/queue/i,/worker/i,/database|\bdb\b|dedup/i)
      && has(input.text,/signatur/i,/\b401\b/,/dedup|duplicate|idempoten/i,
        /(?:no\b|not\b|never|without|skip\w*|before|prevent\w*|stop\w*).{0,55}(?:en)?queu|(?:en)?queue.{0,35}(?:skipped|blocked|not reached|not called)/i)
  },
  '26':{
    description:'verifies a daily Customer Discovery draft with the original task and no automatic activation',
    run:({job,files,example})=>{
      const routine=example?.inputs?.routine;
      return routine?.capabilityId==='01' && routine.interval_seconds===86400 && same(job?.proposed_routine,routine)
        && same(readJSON(files,'routine.json'),{...routine,status:'draft_requires_activation'}) && job.external_writes===false;
    }
  },
  '27':{
    description:'checks an HTTP 200 response from the exact sample GET target and verifies no write took place',
    run:({job,files,example})=>{
      const req=example?.inputs?.request, response=job?.computed?.http;
      return req?.method==='GET' && response?.status===200 && response.url===req.url
        && /Incident ownership for operations/.test(response.body) && same(readJSON(files,'http-response.json'),response)
        && job.external_writes===false && !job.pending_action;
    }
  },
  '31':{
    description:'checks the four revenue rows, their 6,050 total, a four-point chart and the table filter',
    run:({job,files,example})=>{
      const data=job?.computed?.dashboard, rows=example?.inputs?.rows;
      const chart=artifact(files,'chart.svg'), html=artifact(files,'dashboard.html');
      return rows?.length===4 && data?.numeric_summary?.revenue?.sum===6050 && same(data.source_rows,rows)
        && tableMatches(html,rows) && has(html,/<input\b[^>]*id="filter"/i,/addEventListener\(['"]input['"]/)
        && html.includes(chart) && (chart.match(/<circle\b/g)??[]).length===4;
    }
  },
  '37':{
    description:'checks both incident rows and their owners, plus a note that the dashboard is a snapshot',
    run:({job,files,example,text})=>{
      const rows=example?.inputs?.rows;
      return rows?.length===2 && same(job?.computed?.data?.source_rows,rows)
        && tableMatches(artifact(files,'dashboard.html'),rows)
        && has(text,/I-01/i,/I-02/i,/snapshot|not (?:a )?(?:real.time|live)|point.in.time|static/i);
    }
  },
  '38':{
    description:'checks 54 of 60 engineering hours, 14 of 20 design hours and six hours of spare capacity',
    // Normalize unit suffixes without changing the expected quantities.
    run:({text})=>has(String(text??'').replace(/(\d)(?:h|hrs?|hours?)\b/gi,'$1 hours'),/engineer|eng\b/i,/design|UX/i,/\b54\b/,/\b60\b/,/\b14\b/,/\b20\b/,
      /\b(?:6|six)\b.{0,55}(?:buffer|spare|slack|unallocated|reserve|free|remain|headroom|unused|available)|(?:buffer|spare|slack|unallocated|reserve|free|remain|headroom|unused|available).{0,55}\b(?:6|six)\b/i)
  }
};
