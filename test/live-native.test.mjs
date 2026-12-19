import test from 'node:test';
import assert from 'node:assert/strict';
import {liveChecks} from '../scripts/live-checks.mjs';

// Exercise the scoring rules with synthetic values only. No runtime or account is needed.
function check(id, fixture, valid, ...invalid) {
  const {run,description}=liveChecks.get(id);
  test(id+' accepts the expected result',async()=>{
    assert.equal(await run(fixture(...valid)),true,description);
  });
  test(id+' rejects near misses',async()=>{
    for(const args of invalid)assert.equal(await run(fixture(...args)),false,description);
  });
}
const result=computed=>({job:{computed}});
const rows=total=>[{revenue:3500},{revenue:total-3500}];

check('07',text=>result({ocr:{text}}),['Sample PC-204'],['Sample PC-240']);
check('09',document=>result({semantic:{matches:[{document},{document:3-document}]}}),[1],[2]);
check('19',passed=>result({javascript:{passed}}),[true],[false],['true']);
check('24',width=>result({cad:{dimensions_mm:{width}}}),[40],[41]);
check('25',(provider,completed)=>({job:{receipts:[
  {provider:'Codex',completed:true},{provider,completed}
]}}),['Codex',true],['Codex',false],['Fixture',true]);

function chain(total,reverse=false,status='completed',hash='b'){
  const source=rows(total);
  const children={
    'jobs/query':{computed:{sql:{rows:source}}},
    'jobs/view':{computed:{dashboard:{source_rows:reverse?[...source].reverse():source}}}
  };
  return {
    job:{child_runs:['query','view'],computed:{chain:[{status:'completed',sha256:'a'},{status,sha256:hash}]}},
    api:async path=>children[path]
  };
}
check('28',chain,[6050],[6051],[6050,true],[6050,false,'failed'],[6050,false,'completed','']);
check('29',decision=>result({policy:[{decision}]}),['blocked_until_release_approval'],['read_allowed']);
check('30',total=>result({sql:{rows:rows(total)}}),[6050],[6051]);
check('32',rate=>result({funnel:{funnel:[{conversion_from_previous:.25},{conversion_from_previous:rate}]}}),[.25],[.24]);
check('33',(pass_rate,...sources)=>result({evaluation:{pass_rate,cases:sources.map(source=>({source}))}}),
  [1,'Codex','Codex'],[.5,'Codex','Codex'],[1,'Codex'],[1,'Codex','Fixture']);
check('34',next_period=>result({forecast:{forecast:{next_period}}}),[2000],[1999]);
check('35',(total,state)=>result({invoice:{total,state}}),[1375,'paid'],[1374,'paid'],[1375,'draft']);
check('36',contribution=>result({finance:{unit_economics:{contribution}}}),[2700],[2699]);
check('39',text=>result({transcribe:{text}}),['Review the prototype on Friday.'],['Friday prototype review.']);
check('40',(duration_seconds,header)=>({
  ...result({speech:{duration_seconds}}),files:new Map([['narration.wav',Buffer.from(header)]])
}),[2.01,'RIFF'],[2,'RIFF'],[3,'FAIL']);
check('41',(count,size)=>{
  const names=['vocals','drums','bass','other'];
  const files=new Map(names.map(name=>[name+'.wav',Buffer.alloc(name==='other'?size:10001)]));
  return {...result({separate:{stems:names.slice(0,count)}}),files};
},[4,10001],[3,10001],[4,10000]);
check('42',header=>({files:new Map([['explainer.mp4',Buffer.from(header)]])}),
  ['0000ftypisom'],['invalid'],[' '.repeat(24)+'ftyp']);
check('50',(network_nodes,network_edges)=>result({geo:{network_nodes,network_edges}}),[4,3],[3,3],[4,2]);
