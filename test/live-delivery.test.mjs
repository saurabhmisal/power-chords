import test from 'node:test';
import assert from 'node:assert/strict';
import {checks} from '../scripts/live-delivery.mjs';
import {exampleFor} from '../src/runtime/examples.mjs';
import {graphSvg,dashboardHtml} from '../src/runtime/artifacts.mjs';

const files=entries=>new Map(Object.entries(entries).map(([name,data])=>
  [name, Buffer.from(typeof data==='string'?data:JSON.stringify(data))]));
function diagram(text,...labels){
  const structured={
    nodes:labels.map((label,id)=>({id,label})),
    edges:labels.slice(1).map((_,id)=>({from:id,to:id+1}))
  };
  return {text,job:{structured},files:files({'workflow.svg':graphSvg(structured)})};
}
const prototype=content=>({files:files({'prototype.html':'<form><input required>'+content+'</form>'})});
const next='<button>Next</button><script>next.onclick=advance</script>';
const wireframe=s=>({files:files({'wireframe.html':'<main>Incident queue. Owner and details. Empty queue. '+s+'</main>'})});
const api='POST /orders requires external_id and items. Deduplicate signed order.updated webhooks.';
const trace='server.mjs handle calls authenticate. No token throws Unauthenticated. The tenant is demo.';
const service='Tenant isolation. Deduplicate with partner and event ID. Audit replay.';
const sequence='Deduplicate once. Invalid signatures return 401 without enqueueing.';
const capacity='Engineering 54 of 60 hours. Design 14 of 20. Buffer of six hours each.';
const security='Hold release. Security review is open. Rollback is documented but unexercised.';

const routine=(await exampleFor('26')).inputs.routine;
const daily=status=>({
  job:{proposed_routine:routine,external_writes:false},files:files({'routine.json':{status,...routine}})
});
const request=(await exampleFor('27')).inputs.request;
const get=url=>{
  const http={url,status:200,body:'<h1>Incident ownership for operations</h1>'};
  return {job:{computed:{http},external_writes:false},files:files({'http-response.json':http})};
};
const revenue=(await exampleFor('31')).inputs.rows;
function dashboard(total) {
  const chart='<svg>'+'<circle/>'.repeat(4)+'</svg>';
  const html=dashboardHtml({title:'Revenue',rows:revenue,chart,summary:{}});
  const data={source_rows:revenue,numeric_summary:{revenue:{sum:total}}};
  return {job:{computed:{dashboard:data}},files:files({'dashboard.html':html,'chart.svg':chart})};
}
const incidents=(await exampleFor('37')).inputs.rows;
const cockpit=rows=>({
  job:{computed:{data:{source_rows:incidents}}},
  files:files({'dashboard.html':dashboardHtml({title:'Incidents',rows,summary:{}})}),
  text:'Snapshot. I-01 is with Operations. I-02 is with Platform.'
});

const examples={
  '15':[diagram(api,'Partner','Orders'),diagram(api.replace('signed','outgoing'),'Partner','Orders')],
  '16':[prototype('Partner reference severity filter owner resolve'+next),prototype('Partner reference severity filter owner resolve')],
  '17':[diagram(trace,'handle','authenticate'),diagram(trace,'authenticate','handle')],
  '18':[diagram(service,'Validate','Event queue'),diagram(service,'Validate','Database')],
  '20':[{text:security},{text:security.replace('is open','is complete')}],
  '21':[wireframe('Review before retry'),wireframe('Retry now')],
  '22':[prototype('Company API Back Confirm'+next),prototype('Company API Back Confirm'+next+'<script>fetch("/send")</script>')],
  '23':[diagram(sequence,'Gateway','Queue','Worker','Database'),
        diagram(sequence.replace('without enqueueing','after enqueueing'),'Gateway','Queue','Worker','Database')],
  '26':[daily('draft_requires_activation'),daily('active')],
  '27':[get(request.url),get(request.url+'/other')],
  '31':[dashboard(6050),dashboard(6051)],
  '37':[cockpit(incidents),cockpit(incidents.map(row=>({...row,owner:'Other'})))],
  '38':[{text:capacity},{text:capacity.replace('54','56')}]
};

for(const [id,check] of Object.entries(checks)) {
  const [positive,negative]=examples[id];
  const example=await exampleFor(id);
  const run=result=>check.run({example,text:'',files:new Map(),job:{},...result});
  test(id+' accepts the expected delivery fixture',()=>assert.equal(run(positive),true));
  test(id+' rejects a near miss and a missing result',()=>{
    assert.equal(run(negative),false);
    assert.equal(run({}),false);
  });
}

test('38 treats abbreviated hour units as hours and preserves the spare capacity requirement',()=>{
  const text='Engineering 54h of 60h. Design 14hrs of 20hrs. Spare 6h each.';
  assert.equal(checks['38'].run({text}),true);
  assert.equal(checks['38'].run({text:text.replace('6h each','5h each')}),false);
  assert.equal(checks['38'].run({text:text.replace('6h each','6min each')}),false);
  assert.equal(checks['38'].run({text:text.replace('54h','154h')}),false);
});
