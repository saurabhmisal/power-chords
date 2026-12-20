import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {publicFollowup,fullRunSummary,loadLatest,latestResults,publicSnapshot,validateSnapshot,stages,outcomeDetail,compareRuns,loadPrevious} from '../scripts/live-results.mjs';
import {liveResult,runEvidence} from '../scripts/skill-sections.mjs';
import guides from '../data/capability-guides.json' with {type:'json'};
import notes from '../data/skill-live-notes.json' with {type:'json'};
import saved from '../data/skill-live-results.json' with {type:'json'};

const version='a'.repeat(64);
const time='2026-12-18T12:00:00.000Z';
function sample(){
  const cases=guides.capabilities.map(({id,name})=>({
    id,name,passed:true,stage:'complete',run_id:randomUUID(),example_sha256:version,
    started_at:time,completed_at:time,model_steps:1,native_steps:0,
    output_files:['result.md','execution-receipt.json'].map(name=>({name,size:90,sha256:version})),
    error:'excluded message',prompt:'excluded example'
  }));
  return {run_id:randomUUID(),suite:version,created_at:time,updated_at:time,total:cases.length,
    requested:cases.map(c=>c.id),passed:cases.length,cases};
}

test('a full import allows only public outcome fields, even on a failure',()=>{
  const r=sample();
  Object.assign(r.cases[0],{passed:false,stage:'specific'});
  r.passed--;
  const snapshot=publicSnapshot(r,version);
  assert.equal(snapshot.results[0].stage,'specific');
  assert.equal(snapshot.results[0].files,2);
  const serialized=JSON.stringify(snapshot);
  for(const literal of ['excluded',r.run_id,r.cases[0].run_id,'receipt.json','sha256'])assert(!serialized.includes(literal));
  assert.throws(()=>validateSnapshot({...snapshot,criteria:'stale'}),/criteria have changed/);
  snapshot.results[0].prompt='extra';
  assert.throws(()=>validateSnapshot(snapshot),/Unexpected/);
});

test('a subset, incorrect fixture, stale check or conflicting evidence cannot certify a sweep',()=>{
  for(const mutate of [
    r=>r.requested.pop(),r=>r.cases.pop(),r=>r.cases[0].id='02',r=>r.cases[0].name='wrong',
    r=>r.cases[0].run_id=r.cases[1].run_id,r=>r.suite='b'.repeat(64),r=>r.passed--,
    r=>r.cases[0].stage='specific',r=>r.cases[0].model_steps=0,r=>r.cases[0].example_sha256='bad',
    r=>r.cases[0].output_files[0].size=0,r=>r.cases[0].output_files.pop(),
    r=>r.cases[0].output_files[0].sha256='bad',r=>r.cases[0].completed_at='invalid',
    r=>r.cases[0].completed_at='2027-01-01T00:00:00.000Z'
  ]){
    const r=sample();
    mutate(r);
    assert.throws(()=>publicSnapshot(r,version),mutate.toString());
  }
});

test('all stages render explicitly and do not credit unverified files',()=>{
  for(const [stage,[label]] of Object.entries(stages)){
    const r=sample(), first=r.cases[0];
    first.stage=stage;
    if(stage!=='complete'){first.passed=false;r.passed--}
    if(!['specific','complete'].includes(stage))delete first.output_files;
    const live=publicSnapshot(r,version).results[0];
    const html=liveResult(live,'checks a synthetic example');
    assert(html.includes('<strong>'+label+'</strong>'));
    assert.equal(runEvidence(live).includes('files verified'),Boolean(first.output_files));
  }
});

test('only an older, comparable run can become the previous snapshot',()=>{
  const current=publicSnapshot(sample(),version);
  const older=structuredClone(current);
  older.started=older.finished='2026-12-17T12:00:00.000Z';
  for(const row of older.results)row.completed=older.finished;
  assert.equal(compareRuns(null,current),'first');
  assert.equal(compareRuns(older,current),'next');
  assert.equal(compareRuns(current,structuredClone(current)),'same');
  assert.equal(compareRuns({...older,criteria:'other'},current),'changed');
  assert.throws(()=>compareRuns(current,older),/newer/);
  assert.throws(()=>compareRuns({...current,suite:'b'.repeat(64)},current),/different/);
  assert.throws(()=>compareRuns({...older,results:older.results.slice(1)},current),/one result/);
});

test('follow-ups require fresh jobs for exactly the missed cases with identical inputs',()=>{
  const full=sample();
  full.passed-=2;
  for(const c of full.cases.slice(0,2)){c.stage='specific';c.passed=false}
  const stored=publicSnapshot(full,version);
  const retry=sample(),later='2026-12-18T13:00:00.000Z';
  retry.cases=retry.cases.slice(0,2);
  retry.requested=retry.requested.slice(0,2);
  retry.created_at=retry.updated_at=later;
  retry.passed=2;
  for(const c of retry.cases)c.started_at=c.completed_at=later;
  const extra=publicFollowup(stored,full,retry,version);
  const combined=latestResults(stored,extra);
  assert.equal(combined.get('01').stage,'complete');
  assert.equal(combined.get('01').original.stage,'specific');
  assert.equal(stored.results[0].stage,'specific');
  const summary=fullRunSummary(stored);
  assert.equal(summary.passed,stored.results.length-2);
  const page=liveResult(combined.get('01'),'checks a synthetic case',summary);
  assert(page.includes('50/52 passed in the full run'));
  assert(!page.includes('52/52 passed'));
  assert.equal(combined.get('03').original,undefined);
  assert.equal(latestResults(stored,{...extra,fullFinished:later}).get('01').stage,'specific');
  for(const corrupt of [r=>r.cases.pop(), r=>r.cases[0].example_sha256='c'.repeat(64),
    r=>r.cases[0].run_id=full.cases[9].run_id, r=>r.created_at=time, r=>r.requested[0]='03']){
    const invalid=structuredClone(retry);
    corrupt(invalid);
    assert.throws(()=>publicFollowup(stored,full,invalid,version));
  }
});

test('review notes apply only to the recorded attempt and outcome',()=>{
  const next={id:'10',completed:time,stage:'specific'};
  assert.equal(outcomeDetail(next),stages.specific[1]);
  for(const [id,note] of Object.entries(notes)){
    const record={id,completed:note.completed,stage:note.stage};
    assert.equal(outcomeDetail(record),note.note);
    assert.equal(outcomeDetail({...record,completed:time}),stages[note.stage][1]);
    const changed=note.stage==='complete'?'specific':'complete';
    assert.equal(outcomeDetail({...record,stage:changed}),stages[changed][1]);
  }
});

test('the verification report reflects each published skill result and criterion',async()=>{
  const md=await readFile(new URL('../docs/RUNTIME_VERIFICATION.md',import.meta.url),'utf8');
  const {liveChecks}=await import('../scripts/live-checks.mjs');
  assert(md.includes(saved.suite));
  const passes=saved.results.filter(r=>r.stage==='complete').length;
  assert(md.includes(`${passes}/${saved.results.length} skills passed in one full run.`));
  if(passes===saved.results.length){
    assert.deepEqual(await loadLatest(),validateSnapshot(saved));
    assert(!md.includes('## Live follow-ups'));
  }
  const prior=await loadPrevious(saved);
  if(prior){
    assert(md.includes('skill-live-previous.json'));
    assert(md.includes(prior.finished.slice(11,19)));
  }
  for(const r of saved.results){
    const row=md.split('\n').find(line=>line.startsWith('|'+' '+r.id+' |'));
    assert(row?.includes('/'+r.slug+'/index.html#live-eval) | '+stages[r.stage][0]+' |'));
    assert(row.includes(liveChecks.get(r.id).description));
    if(r.stage!=='complete')assert(md.includes(outcomeDetail(r)));
  }
});
