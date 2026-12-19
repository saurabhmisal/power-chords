// Live acceptance runs through the same authenticated HTTP API as the browser.
// This consumes the existing Codex plan and creates private synthetic run artifacts.
import {writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import guides from '../data/capability-guides.json' with {type:'json'};
const root=resolve(import.meta.dirname,'..'),origin=process.env.POWER_CHORDS_RUNTIME_ORIGIN||'http://127.0.0.1:4333';
const opening=await fetch(origin+'/workspace.html');if(!opening.ok)throw Error('The working preview is not running.');
const cookie=opening.headers.get('set-cookie')?.split(';')[0];if(!cookie)throw Error('The private runtime session is missing.');
async function api(path,body){const response=await fetch(origin+'/api/runtime/'+path,{headers:{Cookie:cookie,Origin:origin,...(body?{'Content-Type':'application/json'}:{})},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});const value=await response.json();if(!response.ok)throw Error(value.error);return value;}
const directory=join(root,'.local/runtime');
await mkdir(directory,{recursive:true});
const requested=[...new Set(process.argv.slice(2))];
const pending=guides.capabilities.filter(c=>!requested.length||requested.includes(c.id));
if(requested.length && requested.length!==pending.length)throw Error('Unknown capability ID.');
// Never reuse old successes. Subsets keep their own reports and cannot certify a full sweep.
const runId=randomUUID();
const destination=join(directory,'verification-'+runId+'.json');
const report={run_id:runId,created_at:new Date().toISOString(),fixture_scope:'Fresh synthetic private checks. No external integration certification.',
 total:guides.capabilities.length,requested:pending.map(c=>c.id),cases:[]};
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
async function artifact(job,name){const f=job.files.find(f=>f.name===name);assert(f,'Missing artifact '+name);const response=await fetch(origin+f.url,{headers:{Cookie:cookie}});assert.equal(response.status,200);return Buffer.from(await response.arrayBuffer());}
async function inspect(c,job){
 assert.equal(job.status,'completed',job.error);assert(job.files.length>=2);assert(job.receipts.some(r=>r.provider==='Codex'&&r.completed));
 const result=(await artifact(job,'result.md')).toString();for(const label of c.outputs)assert(result.includes('## '+label));
 for(const file of job.files){
  const bytes=await artifact(job,file.name);
  assert(file.size>0,file.name);assert.equal(file.size,bytes.length);assert.equal(sha256(bytes),file.sha256);
 }
 if(c.id==='07')assert.match(job.computed.ocr.text,/PC.?204/i);
 if(c.id==='09')assert.equal(job.computed.semantic.matches[0].document,1);
 if(c.id==='19')assert.equal(job.computed.javascript.passed,true);
 if(c.id==='24')assert.equal(job.computed.cad.dimensions_mm.width,40);
 if(c.id==='25')assert.equal(job.receipts.filter(r=>r.provider==='Codex').length,2);
 if(c.id==='28'){assert.equal(job.computed.chain.length,2);assert(job.computed.chain.every(c=>c.status==='completed'&&c.sha256));
  const [sql,dashboard]=await Promise.all(job.child_runs.map(id=>api('jobs/'+id)));
  assert.deepEqual(dashboard.computed.dashboard.source_rows,sql.computed.sql.rows);
  assert.equal(sql.computed.sql.rows.reduce((sum,r)=>sum+r.revenue,0),6050);}
 if(c.id==='29')assert(job.computed.policy.some(a=>a.decision==='blocked_until_release_approval'));
 if(c.id==='30')assert.equal(job.computed.sql.rows.reduce((total,row)=>total+row.revenue,0),6050);
 if(c.id==='32')assert.equal(job.computed.funnel.funnel[1].conversion_from_previous,.25);
 if(c.id==='33'){
  assert.equal(job.computed.evaluation.pass_rate,1);
  assert.equal(job.computed.evaluation.cases.length,2);
  assert(job.computed.evaluation.cases.every(c=>c.source==='Codex'));
 }
 if(c.id==='34')assert.equal(job.computed.forecast.forecast.next_period,2000);
 if(c.id==='35'){assert.equal(job.computed.invoice.total,1375);assert.equal(job.computed.invoice.state,'paid');}
 if(c.id==='36')assert.equal(job.computed.finance.unit_economics.contribution,2700);
 if(c.id==='39')assert.match(job.computed.transcribe.text,/prototype.*Friday/i);
 if(c.id==='40'){assert(job.computed.speech.duration_seconds>2);assert.equal((await artifact(job,'narration.wav')).toString('ascii',0,4),'RIFF');}
 if(c.id==='41'){assert.equal(job.computed.separate.stems.length,4);for(const stem of ['vocals','drums','bass','other'])assert((await artifact(job,stem+'.wav')).length>10000);}
 if(c.id==='42')assert((await artifact(job,'explainer.mp4')).toString('ascii',0,24).includes('ftyp'));
 if(c.id==='50'){assert.equal(job.computed.geo.network_nodes,4);assert.equal(job.computed.geo.network_edges,3);}
 return {output_files:job.files.map(f=>({name:f.name,size:f.size,sha256:f.sha256})),model_steps:job.receipts.filter(r=>r.provider==='Codex').length,native_steps:job.receipts.filter(r=>r.engine).length};
}
let cursor=0;
async function worker(){
 while(cursor<pending.length){
  const c=pending[cursor++];
  const record={id:c.id,name:c.name,started_at:new Date().toISOString()};
  try{
   const example=await api('examples/'+c.id);
   record.example_sha256=sha256(JSON.stringify(example));
   const started=await api('jobs',example);record.run_id=started.id;
   let job;
   do{
    await new Promise(r=>setTimeout(r,1000));
    job=await api('jobs/'+started.id);
   }while(['queued','running'].includes(job.status));
   Object.assign(record,await inspect(c,job),{passed:true});
  }catch(error){record.passed=false;record.error=error.message;}
  console.log(record.passed?'PASS':'FAIL',c.id,record.error||c.name);
  record.completed_at=new Date().toISOString();report.cases.push(record);
 }
}
await Promise.all([worker(),worker()]);
report.cases.sort((a,b)=>a.id.localeCompare(b.id));
report.updated_at=new Date().toISOString();
report.passed=report.cases.filter(v=>v.passed).length;
const payload=JSON.stringify(report,null,2);
await writeFile(destination,payload,{flag:'wx'});
if(pending.length===report.total){
 const temp=destination+'.tmp';
 await writeFile(temp,payload,{flag:'wx'});
 await rename(temp,join(directory,'verification.json'));
}
console.log('Fresh checks: '+report.passed+'/'+pending.length+'. Report: '+destination);
if(report.passed!==pending.length)process.exitCode=1;
