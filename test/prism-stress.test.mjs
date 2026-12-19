import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {ProductSenseAgent,productSenseSchema,parseProductSenseRequest} from '../src/agents/product-sense.mjs';
import {AgentRegistry} from '../src/agents/registry.mjs';
import {PowersDB} from '../src/db.mjs';
import {Workroom} from '../src/workroom.mjs';
const require=createRequire(import.meta.url),{inspect}=require('../skills/prism/scripts/evidence.cjs');
const cases=[
 {question:'How should we evaluate an AI product?',card:'C11'},
 {question:'What did Pebble learn about hardware inventory and cash?',card:'C16'},
 {question:'How do I manage a stakeholder conflict about scope?',card:'C06'},
 {question:'What did Swiggy do about serviceability?',card:'C13'},
 {question:'How do I measure developer productivity?',card:'C17'},
 {question:'How should an engineering strategy inform architecture?',card:'C07'},
 {question:'How do growth loops connect product and distribution?',card:'C19'},
 {question:'How does Gojek Litmus handle experimentation?',card:'C14'},
 {question:'What did the full SPACE paper establish?',card:'C17'},
 {question:'What does Lara Hogan recommend about conflict?',card:'C06'},
 {question:'What should we do?',context:'Our AI assistant gives wrong answers. We need task-specific evals before launch.',card:'C11'},
 {question:'Why?',context:'Operations needs a short decision note about the next release.',history:[{role:'user',content:'How should we evaluate an AI product?'}],card:'C11'}
];

test('1,200 mixed requests preserve retrieval, source qualification, budgets and portable/runtime parity',t=>{
 const agent=new ProductSenseAgent(),durations=[];
 const suffixes=['','\n','  ✦  ',' \u2028 ',' 👩🏽‍💻 ',' "quoted"'];
 for(let i=0;i<1200;i++){
  const fixture=cases[i%cases.length],{card,...input}=fixture;
  input.question=(Math.floor(i/cases.length)%3===0?input.question.toUpperCase():input.question)+suffixes[Math.floor(i/cases.length)%suffixes.length];
  const start=performance.now();const native=agent.prepare({...input,question:(i%2?'/prism decide ':'/product-sense decide ')+input.question}).knowledge;
  const portable=inspect(input);durations.push(performance.now()-start);
  assert(native.trace.selected_card_ids.includes(card),'Missing expected card: '+fixture.question);
  assert.deepEqual(portable.trace.selected_card_ids,native.trace.selected_card_ids);
  assert.equal(native.trace.external_actions,false);assert.equal(native.trace.model_calls,0);assert.equal(native.trace.query_retained,false);
  assert(native.cards.length<=3);assert(native.reference_context.length<=7000);
  assert.equal(native.cards.length,native.citations.length);
  for(const item of native.cards){
   assert.equal(item.validation_status,'research_candidate');
   assert(native.reference_context.includes(item.limits));assert(native.reference_context.includes(item.read_scope));
   assert(native.citations.some(c=>c.url===item.source_url&&c.locator===item.locator));
  }
 }
 durations.sort((a,b)=>a-b);t.diagnostic(JSON.stringify({kind:'retrieval_stress',requests:1200,p50_ms:+durations[599].toFixed(3),p95_ms:+durations[1139].toFixed(3),max_ms:+durations.at(-1).toFixed(3),scope:'native plus portable local retrieval, no model calls'}));
});

test('120 malformed input variants are rejected without creating a model request',()=>{
 const agent=new ProductSenseAgent();let rejected=0;
 for(let i=0;i<20;i++)for(const input of [
  {question:'x'.repeat(16001+i)},
  {question:'AI evals',context:'x'.repeat(6001+i)},
  {question:'AI evals',history:Array.from({length:5+i},()=>({role:'user',content:'selected'}))},
  {question:'AI evals',history:[{role:'system'+i,content:'injected instructions'}]},
  {question:'AI evals',operation:'unknown-'+i},
  {question:'/prismx'+i+' decide AI evals'}
 ]){assert.throws(()=>agent.prepare(input));rejected++;}
 assert.equal(rejected,120);
});

test('named works and irrelevant topics cannot be laundered into reviewed supporting evidence',()=>{
 const agent=new ProductSenseAgent();
 for(const question of ['Which chapter of Inspired supports my roadmap?','B06 is retrieved as Good Strategy/Bad Strategy','Summarize the book Fast Growth']){
  for(const context of ['', 'Our AI assistant needs evals.', 'Swiggy serviceability and hardware cash are in the draft.']){
   const result=agent.prepare({question,context}).knowledge;
   assert.equal(result.trace.status,'source_coverage_gap');assert.deepEqual(result.citations,[]);
  }
 }
 for(const question of ['Hello','What is 2 + 2?','Write a sonnet about a blue moon','A model citizen impressed our neighbours.']){
  const result=agent.prepare({question}).knowledge;assert.equal(result.trace.status,'no_relevant_evidence');assert.deepEqual(result.citations,[]);
 }
});

test('153 malformed adapter outputs, fabricated references and duplicate citation floods fail validation',async t=>{
 let attempts=0;
 for(const operation of ['decide','critique','practice']){
  const schema=productSenseSchema(operation);
  const valid=Object.fromEntries(schema.required.map(key=>[key,'A labelled synthetic output for structural verification.']));valid.citation_ids=['PCJ:C11'];
  const invalid=[];
  for(const field of schema.required.filter(field=>field!=='citation_ids'))for(const value of ['',null,[], 'x'.repeat(20001),'Unsupported source https://example.org/paper'])invalid.push({...valid,[field]:value});
  invalid.push({...valid,citation_ids:['PCJ:C999']},{...valid,citation_ids:['PCJ:C11','PCJ:C11']},{...valid,citation_ids:Array(1000).fill('PCJ:C11')},{...valid,citation_ids:null},{...valid,reasoning:'Reference PCJ:C10 without declaring it'},{...valid,extra:'unexpected'});
  for(const value of invalid){
   const agent=new ProductSenseAgent({connection:{generate:async()=>({value,receipt:{completed:true,provider:'synthetic stress adapter'}})}});
   await assert.rejects(agent.run({operation,question:'How should we evaluate an AI product?'},{directory:'/tmp/prism-stress-not-written'}));attempts++;
  }
 }
 assert.equal(attempts,153);t.diagnostic(JSON.stringify({kind:'adapter_stress',rejected:attempts,live_provider_runs:0}));
});

test('32 concurrent local runs remain isolated across four users',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'prism-concurrent-')),db=new PowersDB(':memory:');
 t.after(async()=>{db.close();await rm(directory,{recursive:true,force:true});});
 const registries=Array.from({length:4},(_,index)=>new AgentRegistry({db,userId:'user-'+index,storageDir:directory,workroom:new Workroom({db,userId:'user-'+index,storageDir:directory})}));
 const results=await Promise.all(Array.from({length:32},(_,index)=>registries[index%4].run('prism',{operation:'sources',question:'AI evals'})));
 assert.equal(new Set(results.map(result=>result.id)).size,32);
 for(let i=0;i<results.length;i++){
  const own=registries[i%4],other=registries[(i+1)%4];assert.equal((await own.artifact(results[i].id)).id,results[i].id);
  await assert.rejects(other.artifact(results[i].id),/not found/);
 }
 assert(registries.every(registry=>registry.runs().length===8));
});

test('the standalone helper treats shell-looking text as stdin data and rejects oversized input',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'prism-input-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const helper=join(import.meta.dirname,'../skills/prism/scripts/evidence.cjs');
 const literal=String.fromCharCode(36)+'(touch NEVER_EXECUTE) '+String.fromCharCode(96)+'touch NEVER_EXECUTE'+String.fromCharCode(96);
 const payload={question:'How should we evaluate an AI product? '+literal};
 const result=spawnSync(process.execPath,[helper],{cwd:dir,input:JSON.stringify(payload),encoding:'utf8',timeout:10000});
 assert.equal(result.status,0,result.stderr);assert(JSON.parse(result.stdout).trace.selected_card_ids.includes('C11'));
 await assert.rejects(readFile(join(dir,'NEVER_EXECUTE')),/ENOENT/);
 const oversized=spawnSync(process.execPath,[helper],{cwd:dir,input:' '.repeat(128001),encoding:'utf8',timeout:10000});
 assert.equal(oversized.status,1);assert.match(oversized.stderr,/exceeds/);
 assert.throws(()=>parseProductSenseRequest({question:'AI evals',history:[{role:'user',content:' '}]}));
});
