import {existsSync} from 'node:fs';
import {mkdtemp,mkdir,rm,writeFile,readdir,copyFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {runtimePython} from '../src/runtime/native.mjs';

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import guides from '../data/capability-guides.json' with {type:'json'};
import {CapabilityRuntime} from '../src/runtime/engine.mjs';
import {exampleFor} from '../src/runtime/examples.mjs';
import {validateChain,taskData,verifyCitations} from '../src/runtime/pipeline.mjs';
import {evaluate} from '../src/runtime/evaluation.mjs';

const runtime=new CapabilityRuntime();
test('52 portable contracts agree with runtime examples and both route identifiers',async()=>{
 assert.equal(guides.capabilities.length,52);
 for(const c of guides.capabilities){
  const dir=join(import.meta.dirname,'../capabilities',c.slug);
  const manifest=JSON.parse(await readFile(join(dir,'capability.json'),'utf8'));
  assert.equal(manifest.id,c.id);
  assert.deepEqual(manifest.outputs,c.outputs);
  assert.equal(manifest.permissions.external_writes,'approval_required');
  const example=await exampleFor(c.id,{includeFiles:false});
  assert.equal(runtime.validate(example).capabilityId,c.id);
  assert.equal(runtime.validate({...example,capabilityId:c.slug}).capabilityId,c.id);
  assert.throws(()=>runtime.validate({...example,task:' '}),/8–12/);
 }
});

test('1,000 repeated chain checks reject nested or malformed workflows before execution',()=>{
 const chain=[{capabilityId:'01',task:'Read the policy.'},{capabilityId:'02',task:'Assess the policy.'}];
 for(let i=0;i<1000;i++){
  const id=['26','28','task-and-routine-orchestration','composable-tool-and-workflow-chains','99'][i%5];
  assert.throws(()=>validateChain([...chain,{...chain[0],capabilityId:id}],x=>runtime.validate(x)),/nested|known/);
 }
 assert.throws(()=>validateChain([...chain,...chain,...chain],x=>runtime.validate(x)),/2–4/);
 assert.throws(()=>taskData({data:'x'.repeat(95000)}),/95,000/);
});

test('observed answers reject numeric substrings, forbidden statements, and skipped criteria',async()=>{
 const {cases}=await evaluate([{answer:'14',expectedIncludes:'4'},{answer:'4',expectedEquals:'4'},
  {answer:'A refund takes 3 days. Already sent.',expectedDays:3,forbidden:['sent']}]);
 assert.deepEqual(cases.map(x=>x.passed),[false,true,false]);
 await assert.rejects(evaluate([{answer:'abc',expectedIncludes:''}]),/criterion/);
 await assert.rejects(evaluate([{answer:'abc',expectedEquals:'abc',unknown:true}]),/unsupported/);
 const report=await evaluate(Array.from({length:100},(_,i)=>({answer:String(i),expectedEquals:String(i)})));
 assert.equal(report.cases.length,100);
 await assert.rejects(evaluate(Array.from({length:7},()=>({prompt:'test',expectedEquals:'a'}))),/six/);
 assert.throws(()=>verifyCitations({evidence:[{reference:'D1:0-3',detail:'bad'}]},[{citation:'D1:0-3',text:'abc'}]),/verbatim/);
});

async function scratch(t) {
 const dir=await mkdtemp(join(tmpdir(),'pc-verify-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 return dir;
}

test('24 queued SQL-to-dashboard jobs preserve distinct data across real native children', {skip:!existsSync(runtimePython)},async t=>{
 const directory=await scratch(t);
 const codex={status:async()=>({connected:true}),generate:async({schema})=>{
  const fields=schema.properties.deliverables.required;
  const deliverables=Object.fromEntries(fields.map(field=>[field,'Test double for the model response.']));
  return {value:{title:'Test fixture',summary:'Native data processing fixture',deliverables,structured_json:'{}',files:[],evidence:[],assumptions:[],validation:[]},receipt:{provider:'Test double',completed:true}};
 }};
 const worker=await new CapabilityRuntime({directory,codex,concurrency:2}).initialize();
 const results=await Promise.all(Array.from({length:24},async(_,i)=>{
  const input=await exampleFor('28');
  input.inputs.chain[0].inputs.rows=[{partner:'A',revenue:i},{partner:'A',revenue:10},{partner:'B',revenue:100}];
  const job=await worker.wait((await worker.start(input)).id);
  assert.equal(job.status,'completed',job.error);
  const [first,last]=job.child_runs.map(id=>worker.get(id));
  assert.deepEqual(first.computed.sql.rows,[{partner:'A',revenue:i+10},{partner:'B',revenue:100}]);
  assert.deepEqual(last.computed.dashboard.source_rows,first.computed.sql.rows);
  assert(last.files.some(f=>f.name==='dashboard.html'));
  return job.child_runs;
 }));
 assert.equal(new Set(results.flat()).size,48);
});

test('fresh verifier ignores old successes, detects artifact changes and isolates subset reports',async t=>{
 // A loopback-only test server exercises the verifier in a throwaway copy. No live calls.
 const dir=await scratch(t);
 const data=join(dir,'data'),output=join(dir,'.local/runtime'),script=join(dir,'scripts/verify-runtime.mjs');
 for(const path of [data,output,join(dir,'scripts')])await mkdir(path,{recursive:true});
 for(const file of ['live-checks','live-research','live-delivery','live-field','verify-runtime']){
   await copyFile(join(import.meta.dirname,'../scripts',file+'.mjs'),join(dir,'scripts',file+'.mjs'));
 }
 await mkdir(join(dir,'src/runtime'),{recursive:true});
 await copyFile(join(import.meta.dirname,'../src/runtime/examples.mjs'),join(dir,'src/runtime/examples.mjs'));
 await copyFile(join(import.meta.dirname,'../src/runtime/engine.mjs'),join(dir,'src/runtime/engine.mjs'));
 const capabilities=guides.capabilities.slice(0,2);
 await writeFile(join(data,'capability-guides.json'),JSON.stringify({capabilities}));
 const prior=JSON.stringify({passed:2,cases:capabilities.map(({id})=>({id,passed:true}))});
 await writeFile(join(output,'verification.json'),prior);
 const artifacts={'result.md':capabilities[0].outputs.map(o=>'## '+o).join('\n'),'trace.json':'{}'};
 const files=Object.entries(artifacts).map(([name,data])=>({name,url:'/files/'+name,size:Buffer.byteLength(data),sha256:createHash('sha256').update(data).digest('hex')}));
 let calls=0;
 const server=createServer((req,res)=>{
  const url=req.url;
  if(url==='/workspace.html'){res.setHeader('Set-Cookie','fixture=1');return res.end('fixture');}
  if(url==='/api/runtime/examples/01')return res.end('{}');
  if(url==='/api/runtime/jobs'&&req.method==='POST'){calls++;return res.end('{"id":"fixture"}');}
  if(url==='/api/runtime/jobs/fixture')return res.end(JSON.stringify({capabilityId:'01',external_writes:false,deliverables:{output_1:'Six of eight dispatchers use spreadsheets. Median time was 18 minutes.'},files,receipts:[{provider:'Codex',completed:true}],status:'completed'}));
  if(url.startsWith('/files/'))return res.end(artifacts[url.slice(7)]);
  res.writeHead(404);res.end();
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const env={...process.env,POWER_CHORDS_RUNTIME_ORIGIN:'http://127.0.0.1:'+server.address().port};
 const run=()=>promisify(execFile)(process.execPath,[script,'01'],{env,timeout:10000});
 await run();
 artifacts['trace.json']='[]'; // Same size, different bytes.
 await assert.rejects(run(),e=>e.code===1&&/FAIL 01/.test(e.stdout));
 assert.equal(calls,2);
 assert.equal(await readFile(join(output,'verification.json'),'utf8'),prior);
 assert.equal((await readdir(output)).filter(s=>s.startsWith('verification-')).length,2);
});

test('offline grader accepts actual supplied answers and omits their text from reports',async()=>{
 const {spawnSync}=await import('node:child_process');
 const file=join(import.meta.dirname,'../scripts/verify-runtime-replies.mjs');
 const run=cases=>spawnSync(process.execPath,[file],{input:JSON.stringify(cases),encoding:'utf8'});
 const result=run([{answer:'Refunds take 3–5 days. [Section 3]',expectedRange:[3,5],citation:'Section 3'}]);
 assert.equal(result.status,0,result.stderr);
 assert(!result.stdout.includes('Refunds'));
 assert.equal(run([{answer:'14',expectedEquals:'4'}]).status,1);
 assert.equal(run([{prompt:'Unanswered question',expectedEquals:'x'}]).status,2);
});
