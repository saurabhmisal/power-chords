import {execFileSync} from 'node:child_process';
import {runtimePython} from '../src/runtime/native.mjs';
// Live acceptance runs through the same authenticated HTTP API as the browser.
// This consumes the existing Codex plan and creates private synthetic run artifacts.
import {access,writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {liveChecks,suiteVersion} from './live-checks.mjs';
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
// A fresh release checkout can reuse a Python environment without its sample data.
const localFiles={'06':['pilot-notes.docx','pilot-brief.pdf'],'07':['invoice.png'],'39':['meeting.wav'],'41':['audio-mix.wav']};
const needed=pending.flatMap(c=>localFiles[c.id]||[]);
const missing=[];
for(const name of needed){
 try{await access(join(directory,'examples',name))}catch{missing.push(name)}
}
if(missing.length){
 execFileSync(runtimePython,[join(root,'scripts/runtime/fixtures.py'),'--missing-only'],{cwd:root,stdio:'ignore',timeout:45000});
 for(const name of missing)await access(join(directory,'examples',name));
}
const runId=randomUUID();
const destination=join(directory,'verification-'+runId+'.json');
const report={run_id:runId,suite:await suiteVersion(),created_at:new Date().toISOString(),fixture_scope:'Fresh synthetic private checks. No external integration certification.',
 total:guides.capabilities.length,requested:pending.map(c=>c.id),cases:[]};
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
async function artifact(job,name){const f=job.files.find(f=>f.name===name);assert(f,'Missing artifact '+name);const response=await fetch(origin+f.url,{headers:{Cookie:cookie}});assert.equal(response.status,200);return Buffer.from(await response.arrayBuffer());}
async function inspect(c,job,example,record){
 record.stage='runtime';
 assert.equal(job.status,'completed');
 assert.equal(job.capabilityId,c.id);
 assert.equal(job.external_writes,false);
 record.stage='receipt';
 assert(job.receipts.some(r=>r.provider==='Codex'&&r.completed));
 record.model_steps=job.receipts.filter(r=>r.provider==='Codex'&&r.completed).length;
 record.native_steps=job.receipts.filter(r=>r.engine&&r.completed).length;
 record.stage='artifacts';
 assert(job.files.length>=2);
 const files=new Map();
 for(const file of job.files){
  assert(!files.has(file.name));
  const bytes=await artifact(job,file.name);
  assert(file.size>0);assert.equal(file.size,bytes.length);assert.equal(sha256(bytes),file.sha256);
  files.set(file.name,bytes);
 }
 const result=files.get('result.md').toString();
 for(const label of c.outputs)assert(result.includes('## '+label));
 record.output_files=job.files.map(f=>({name:f.name,size:f.size,sha256:f.sha256}));
 record.stage='specific';
 const text=Object.values(job.deliverables).join('\n');
 const outcome=await liveChecks.get(c.id).run({job,text,files,example,api});
 assert.equal(outcome,true);
 record.stage='complete';
}
let cursor=0;
async function worker(){
 while(cursor<pending.length){
  const c=pending[cursor++];
  const record={id:c.id,name:c.name,stage:'example',started_at:new Date().toISOString()};
  try{
   const example=await api('examples/'+c.id);
   record.example_sha256=sha256(JSON.stringify(example));
   record.stage='start';
   const started=await api('jobs',example);record.run_id=started.id;
   record.stage='poll';
   let job;
   do{
    await new Promise(r=>setTimeout(r,1000));
    job=await api('jobs/'+started.id);
   }while(['queued','running'].includes(job.status));
   await inspect(c,job,example,record);
   record.passed=true;
  }catch{
   // Never place CLI messages, prompts or generated answers in the summary.
   record.passed=false;
   record.error={example:'Fixture unavailable',start:'Run did not start',poll:'Run interrupted',runtime:'Runtime did not complete',
    receipt:'No completed Codex receipt',artifacts:'Output or file integrity check failed',specific:'Skill-specific expectation unmet'}[record.stage];
  }
  console.log(record.passed?'PASS':'FAIL',c.id,record.error||c.name);
  record.completed_at=new Date().toISOString();report.cases.push(record);
  await writeFile(join(directory,'progress-'+runId+'-'+c.id+'.json'),JSON.stringify(record),{flag:'wx'});
 }
}
await Promise.all(Array.from({length:Math.min(4,pending.length)},worker));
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
