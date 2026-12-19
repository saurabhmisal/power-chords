import test from 'node:test';
import assert from 'node:assert/strict';
import {checks} from '../scripts/live-research.mjs';

function chain(...labels) {
  const nodes=labels.map((label,id)=>({id,label}));
  const edges=nodes.slice(1).map(({id})=>({from:id-1,to:id}));
  return {structured:{nodes,edges}};
}
function withoutLastLink(job) {
  const copy=structuredClone(job);
  copy.structured.edges.pop();
  return copy;
}
const docs=[{name:'pilot-notes.docx',text:'Automatic retries are excluded.'},
  {name:'pilot-brief.pdf',text:'Security review is open.'}];
const ingest=documents=>({computed:{ingest:{documents}}});
const ownership=chain('Support evidence','Duplicate retries','Unclear ownership');
const entities=chain('Customer','Order','Delivery','Dispatcher','Partner','Delivery event','Incident');
entities.structured.edges.splice(3,1); // Two independent groups of relationships.
const journey=chain('Identity check','Choose shift','Reach pickup');
const roadmap=chain('Partner API access','Input validation','Security review');
const examples={
  '01': ['Six of eight dispatchers use spreadsheets. Median time was 18 minutes.',
         'Six of eight dispatchers use spreadsheets. Median time was 118 minutes.'],
  '02': ['500 companies, $120,000, $300k and USD 0.6 million.',
         '500 companies, $120,000, $300k and USD 1.6 million.'],
  '03': ['A offers CSV at $200. B has audit logs at $650. Replay is single-tenant.',
         'A offers CSV at $200. B has audit logs at $650. Replay is multi-tenant.'],
  '04': ['CIO owns the budget. Budget unconfirmed. Privacy officer approves data use. SSO required.',
         'CIO owns the budget. Budget confirmed. Privacy officer approves data use. SSO required.'],
  '05': ['One user found the status page sufficient.', 'Customers avoid the status page.',ownership,withoutLastLink(ownership)],
  '06': ['pilot-notes.docx and pilot-brief.pdf','pilot-notes.docx only',
         ingest(docs),ingest(docs.map((doc,i)=>({...doc,text:docs[1-i].text})))],
  '08': ['Source-backed entities','Source-backed entities',entities,withoutLastLink(entities)],
  '10': ['Exclude automatic retries. Time to find owner. Baseline unknown.',
         'Exclude automatic retries. Time to find owner. Baseline measured at 30 seconds.'],
  '11': ['Identity rejected, missing inventory and customer unavailable.',
         'Identity rejected and missing inventory.',journey,withoutLastLink(journey)],
  '12': ['Two engineers and one designer.','Two engineers and three designers.',roadmap,withoutLastLink(roadmap)],
  '13': ['Ownership display | 3.15\nInput validation | 2.13\nAutomated replay | 0.45',
         'Ownership display | 2.13\nInput validation | 3.15\nAutomated replay | 0.45'],
  '14': ['Compare activation within seven days to control. Monitor error rate and support contacts.',
         'Compare activation within 17 days to control. Monitor error rate and support contacts.']
};

for (const [id,{run}] of Object.entries(checks)) {
  test('Detects missing or incorrect research evidence in skill '+id,()=>{
    const [text,wrong,job={},broken]=examples[id];
    assert.equal(run({text,job}),true);
    assert.equal(run({text:'',job}),false);
    assert.equal(run({text:'Unrelated answer.',job:{}}),false);
    if(wrong!==text)assert.equal(run({text:wrong,job}),false);
    if(broken)assert.equal(run({text,job:broken}),false);
  });
}

test('10 recognizes future measurement and rejects invented baselines or unrelated unknowns',()=>{
  const run=status=>checks['10'].run({text:'Exclude automatic retries. Time to find the accountable owner. '+status});
  for(const text of ['Baseline remains to be measured.', 'No baseline yet.', 'Establish the baseline before launch.',
    'Baseline: not yet established.', 'Baseline value is currently unknown.'])assert.equal(run(text),true,text);
  for(const text of ['Target unknown.', 'Security review open. Baseline measured at 30 seconds.',
    'Baseline is 30 seconds. Target unknown.', 'Baseline: 5 min. Establish the baseline next week.',
    'Baseline collected. Target pending.'])assert.equal(run(text),false,text);
});

test('12 requires role-specific headcounts in prose or a table and both connected dependencies',()=>{
  const run=(text,job=roadmap)=>checks['12'].run({text,job});
  for(const text of ['2 × engineers + 1 UX designer','Engineers: 2 | Designer: 1','| Engineers | 2 |\n| Designer | 1 |',
    'Two software engineers and a product designer.'])assert.equal(run(text),true,text);
  for(const text of ['2 designers and 1 engineer','Sprint 2. Engineers and designer.','Engineers: 12 | Designer: 1',
    'One engineer and two designers','Two engineers, design TBD.'])assert.equal(run(text),false,text);
  assert.equal(run('2 engineers and 1 designer',withoutLastLink(roadmap)),false);
});
