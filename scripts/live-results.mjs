// Only these scalar fields and fixed status codes may enter a skill page.
// Keep the full authenticated verification report and its job artifacts private.
import {createHash} from 'node:crypto';
import {readFile,writeFile,rename} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {liveChecks,suiteVersion} from './live-checks.mjs';
import guides from '../data/capability-guides.json' with {type:'json'};
import notes from '../data/skill-live-notes.json' with {type:'json'};

const root=resolve(import.meta.dirname,'..');
const target=join(root,'data/skill-live-results.json');
const previous=join(root,'data/skill-live-previous.json');
const followup=join(root,'data/skill-live-followup.json');
const catalog=guides.capabilities;
// Pages preserve the verdict at the time of the live run. Later matcher fixes
// must not relabel an old result or silently attach it to a different example.
const criteria=createHash('sha256')
  .update(await readFile(new URL('../src/runtime/examples.mjs',import.meta.url)))
  .update(JSON.stringify(catalog.map(c=>[c.id,liveChecks.get(c.id).description])))
  .digest('hex');
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const digest=/^[a-f0-9]{64}$/;
const stamp=value=>typeof value==='string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString()===value;
const count=value=>Number.isSafeInteger(value)&&value>=0;
const requireKeys=(record,keys)=>assert.deepEqual(Object.keys(record).sort(),keys.split(' ').sort(),'Unexpected public result fields');
export const stages={
  example:['Blocked','The test input was unavailable.'],
  start:['Blocked','The runtime could not start this case.'],
  poll:['Blocked','The verifier lost contact with the run.'],
  runtime:['Failed','The runtime did not complete a read-only run.'],
  receipt:['Blocked','The verifier could not confirm a completed Codex call.'],
  artifacts:['Failed','A required output or file integrity check failed.'],
  specific:['Failed','The files passed the shared checks. The evaluator could not confirm the skill-specific requirement.'],
  complete:['Passed','The result met the skill-specific requirement and passed the shared checks.']
};

// A reviewer's diagnosis only applies to the specific attempt they inspected.
export function outcomeDetail(live){
  const review=notes[live.id];
  if(review?.stage===live.stage && review.completed===live.completed)return review.note;
  return stages[live.stage][1];
}

export function validateSnapshot(snapshot){
  return validateRows(snapshot,catalog);
}

function validateRows(snapshot,expected){
  requireKeys(snapshot,'schema suite criteria started finished results');
  assert(snapshot.schema===1 && digest.test(snapshot.suite) && snapshot.criteria===criteria,'Examples or criteria have changed. Run the full suite before updating results.');
  assert(stamp(snapshot.started)&&stamp(snapshot.finished)&&snapshot.started<=snapshot.finished,'Invalid evaluation interval');
  assert(Array.isArray(snapshot.results)&&snapshot.results.length===expected.length,'Expected one result per skill');
  const byId=new Map();
  for(const c of expected){
    const result=snapshot.results.find(r=>r.id===c.id);
    assert(result && result.slug===c.slug && liveChecks.has(c.id),'Missing or mismatched result for '+c.id);
    requireKeys(result,'id slug completed stage modelCalls toolCalls files');
    assert(stamp(result.completed)&&result.completed>=snapshot.started&&result.completed<=snapshot.finished,'Invalid result date');
    assert(Object.hasOwn(stages,result.stage),'Unknown result stage');
    assert([result.modelCalls,result.toolCalls,result.files].every(count),'Invalid check counts');
    if(['specific','complete'].includes(result.stage))assert(result.modelCalls>=1&&result.files>=2,'Missing live evidence');
    else assert(result.files===0,'Unverified files cannot count as checked');
    byId.set(c.id,result);
  }
  return byId;
}

export function publicSnapshot(report,version) {
  return extractResults(report,version,catalog);
}

function extractResults(report,version,expected){
  assert(report.total===catalog.length && report.cases?.length===expected.length &&
    report.requested?.length===expected.length && expected.every(c=>report.requested.includes(c.id)),'Need a full verification run');
  assert(uuid.test(report.run_id)&&report.suite===version,'Missing run identity or outdated suite');
  assert(report.passed===report.cases.filter(r=>r.passed).length,'Incorrect pass count');
  const seen=new Set();
  const results=expected.map(c=>{
    const r=report.cases.find(v=>v.id===c.id);
    assert(r && r.name===c.name && r.passed===(r.stage==='complete'),'Wrong identity or conflicting outcome for '+c.id);
    assert(stamp(r.started_at)&&report.created_at<=r.started_at&&r.started_at<=r.completed_at,'Invalid case timing');
    if(r.stage!=='example')assert(digest.test(r.example_sha256),'Missing fixture hash');
    if(!['example','start'].includes(r.stage)){
      assert(uuid.test(r.run_id)&&!seen.has(r.run_id),'Reused or missing job ID');
      seen.add(r.run_id);
    }
    if(['complete','specific'].includes(r.stage)){
      assert(r.output_files?.some(f=>f.name==='result.md') && r.output_files.some(f=>f.name==='execution-receipt.json') &&
        r.output_files.every(f=>digest.test(f.sha256)&&count(f.size)&&f.size>0),'Invalid checked files');
    }
    return {id:c.id,slug:c.slug,completed:r.completed_at,stage:r.stage,modelCalls:r.model_steps??0,
      toolCalls:r.native_steps??0,files:r.output_files?.length??0};
  });
  const snapshot={schema:1,suite:version,criteria,started:report.created_at,finished:report.updated_at,results};
  validateRows(snapshot,expected);
  return snapshot;
}

// A follow-up covers every failed or blocked case from one full run. It
// cannot replace the original sweep or silently select successful attempts.
function unresolved(full){
  const rows=validateSnapshot(full);
  const expected=catalog.filter(c=>rows.get(c.id).stage!=='complete');
  assert(expected.length>0,'The full run has no outstanding cases');
  return expected;
}

export function publicFollowup(full,original,retry,version){
  assert.deepEqual(publicSnapshot(original,full.suite),full,'Wrong parent run');
  const snapshot=extractResults(retry,version,unresolved(full));
  assert(snapshot.started>full.finished,'Follow-up must be newer');
  const jobs=new Set(original.cases.map(c=>c.run_id).filter(Boolean));
  for(const r of retry.cases){
    const old=original.cases.find(c=>c.id===r.id);
    assert(!jobs.has(r.run_id),'Reused job ID');
    if(old.example_sha256 && r.example_sha256)assert.equal(r.example_sha256,old.example_sha256,'Example changed');
  }
  return {fullFinished:full.finished,snapshot};
}

export function latestResults(full,extra){
  const rows=validateSnapshot(full);
  if(!extra || extra.fullFinished!==full.finished)return rows;
  requireKeys(extra,'fullFinished snapshot');
  const cases=validateRows(extra.snapshot,unresolved(full));
  assert(extra.snapshot.started>full.finished,'Invalid follow-up date');
  for(const [id,row] of cases)rows.set(id,{...row,original:rows.get(id)});
  return rows;
}

// Compute the full-run score before considering any separate follow-ups.
export function fullRunSummary(snapshot){
  const rows=validateSnapshot(snapshot);
  return {started:snapshot.started,finished:snapshot.finished,total:rows.size,
    passed:snapshot.results.filter(r=>r.stage==='complete').length};
}

export async function loadLatest(full){
  return latestResults(full??await optionalSnapshot(target),await optionalSnapshot(followup));
}

export async function loadResults(){
  return validateSnapshot(JSON.parse(await readFile(target,'utf8')));
}

async function optionalSnapshot(path){
  try{return JSON.parse(await readFile(path,'utf8'))}
  catch(error){if(error.code==='ENOENT')return null;throw error}
}

export async function loadPrevious(current){
  const prior=await optionalSnapshot(previous);
  if(!prior || prior.criteria!==current.criteria || prior.finished>current.started)return null;
  validateSnapshot(prior);
  return prior;
}

// Re-rendering a run never rotates its own results into the comparison.
export function compareRuns(old,current){
  validateSnapshot(current);
  if(!old)return 'first';
  if(old.finished===current.finished){
    assert.deepEqual(old,current,'Two different reports claim the same completion timestamp');
    return 'same';
  }
  assert(old.finished<current.started,'Expected a newer, non-overlapping live run');
  if(old.criteria!==current.criteria)return 'changed';
  validateSnapshot(old);
  return 'next';
}

async function save(path,snapshot){
  const temporary=path+'.tmp';
  await writeFile(temporary,JSON.stringify(snapshot,null,2)+'\n');
  await rename(temporary,path);
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=JSON.parse(await readFile(join(root,'.local/runtime/verification.json'),'utf8'));
  const old=await optionalSnapshot(target);
  if(process.argv[2]==='--follow-up'){
    const name=process.argv[3]??'';
    assert(/^verification-[a-f0-9-]{36}\.json$/.test(name),'Expected a private verification report filename');
    const retry=await optionalSnapshot(join(root,'.local/runtime',name));
    const fresh=publicFollowup(old,report,retry,await suiteVersion());
    const prior=await optionalSnapshot(followup);
    if(prior?.fullFinished===old.finished)assert(fresh.snapshot.finished>=prior.snapshot.finished,'Older follow-up');
    await save(followup,fresh);
    console.log('Recorded '+retry.passed+' of '+retry.cases.length+' follow-up passes separately.');
  }else{
    // A recorded sweep can be rendered again after a matcher change only
    // when compareRuns verifies that the entire public snapshot is identical.
    const version=old?.finished===report.updated_at ? old.suite : await suiteVersion();
    const snapshot=publicSnapshot(report,version);
    const change=compareRuns(old,snapshot);
    if(change==='next')await save(previous,old);
    if(change!=='same')await save(target,snapshot);
    console.log(`${change==='same'?'Verified':'Recorded'} ${report.passed} passes in ${report.total} fresh cases. Private output stays local.`);
  }
}
