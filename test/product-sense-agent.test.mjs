import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {ProductSenseAgent,parseProductSenseRequest,productSenseDefinition,productSenseCoverage,productSenseSchema} from '../src/agents/product-sense.mjs';
import {AgentRegistry} from '../src/agents/registry.mjs';
import {PowersDB} from '../src/db.mjs';
import {Workroom} from '../src/workroom.mjs';

const question='How should we evaluate an AI product?';
function modelValue(operation='decide'){
 const value=Object.fromEntries(productSenseSchema(operation).required.map(key=>[key,'A synthetic adapter response for structural verification only.']));
 value.title='Synthetic model result';value.citation_ids=['PCJ:C11'];return value;
}
const connection=value=>({generate:async()=>({value,receipt:{completed:true,provider:'test adapter'}})});
async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'pc-prism-')),db=new PowersDB(':memory:');
 t.after(async()=>{db.close();await rm(dir,{recursive:true,force:true});});
 const registry=userId=>new AgentRegistry({db,userId,storageDir:dir,workroom:new Workroom({db,userId,storageDir:dir}),connection:connection(modelValue())});
 return {dir,db,registry};
}

test('Prism is a named agent with stable identity, commands and scope',()=>{
 const agent=productSenseDefinition();assert.equal(agent.id,'product-sense');assert.equal(agent.name,'Prism');
 assert.deepEqual(agent.commands,['/prism','/product-sense']);assert.equal(agent.permissions.external_writes,false);
 agent.operations.pop();assert.equal(productSenseDefinition().operations.length,8);
});

test('commands route exact aliases and operations, and reject conflicting inputs',()=>{
 for(const alias of ['/prism','/product-sense'])for(const operation of productSenseDefinition().operations){
  const parsed=parseProductSenseRequest({question:`${alias} ${operation} ${question}\nA second line.`});
  assert.equal(parsed.operation,operation);assert.equal(parsed.question,question+'\nA second line.');
 }
 assert.equal(parseProductSenseRequest({question:'/prism '+question}).operation,'decide');
 assert.throws(()=>parseProductSenseRequest({question:'/prismatic decide '+question}),/Unknown agent command/);
 assert.throws(()=>parseProductSenseRequest({question:'/prism critique draft',operation:'decide'}),/disagree/);
 assert.throws(()=>parseProductSenseRequest({operation:'send',question}),/Unknown Prism/);
});

test('local sources, gaps and refresh run without a model or a fabricated ingestion claim',async()=>{
 const agent=new ProductSenseAgent({connection:{generate(){throw Error('Unexpected model call.');}}});
 for(const operation of ['sources','gaps','refresh']){
  const result=await agent.run({question:'/prism '+operation});
  assert.equal(result.status,'completed_local_inspection');assert.equal(result.model_calls,0);assert.equal(result.external_actions,false);
  assert.equal(result.knowledge.trace.status,'catalogue_inspection');assert.match(result.content,/research cards/);
 }
 const refresh=await agent.run({operation:'refresh'});assert.match(refresh.content,/No sources were fetched/);
 assert.equal(refresh.coverage.schedule_status,'not_checked');
});

test('coverage distinguishes reviewed passages, author pointers and missing requested families',()=>{
 const c=productSenseCoverage({now:new Date('2026-12-20T00:00:00Z')});
 assert.deepEqual(c.counts,{cards:23,competencies:26,leaders:120});assert.equal(c.refresh_due,false);assert.equal(c.age_days,1);
 assert(productSenseCoverage({now:new Date('2026-12-27T00:00:00Z')}).refresh_due);
 for(const name of ['Harvard Business Review','MIT Sloan','Stanford','INSEAD'])assert.equal(c.families.find(f=>f.name===name).reviewed_cards,0);
 assert.equal(c.families.find(f=>f.name==="Lenny's").status,'reviewed_passages');
 assert.equal(c.families.find(f=>f.name==='Swiggy engineering').status,'reviewed_passages');
});

test('prepare retrieves qualified evidence, preserves unknown-work gaps and makes no model call',()=>{
 const agent=new ProductSenseAgent();
 const prepared=agent.prepare({question:'/prism decide '+question,context:'Selected customer reports describe wrong answers.'});
 assert.equal(prepared.status,'prepared_for_model');assert.equal(prepared.model_calls,0);
 assert(prepared.knowledge.trace.selected_card_ids.includes('C11'));
 assert.match(prepared.prompt,/Applicability|applicability/);assert.match(prepared.prompt,/Selected customer reports/);
 assert.equal(prepared.agent.quality_status,'expert_review_required');
 const gap=agent.prepare({question:'Which chapter of Inspired supports my roadmap?'});
 assert.equal(gap.knowledge.trace.status,'source_coverage_gap');assert.deepEqual(gap.knowledge.citations,[]);
 assert.match(gap.prompt,/no matching evidence card/);
 assert.equal(agent.prepare({question:'What is 2 + 2?'}).knowledge.trace.status,'no_relevant_evidence');
});

test('follow-ups use selected history while a new topic does not borrow it',()=>{
 const agent=new ProductSenseAgent(),history=[{role:'user',content:question}];
 const follow=agent.prepare({question:'Why?',history});assert(follow.knowledge.trace.history_used);
 assert(follow.knowledge.trace.selected_card_ids.includes('C11'));
 const shifted=agent.prepare({question:'What is 2 + 2?',history});assert.equal(shifted.knowledge.trace.status,'no_relevant_evidence');
});

test('invalid inputs and missing model connection fail before pretending a run completed',async()=>{
 const agent=new ProductSenseAgent();
 for(const input of [null,[],{question:3},{question:'x'.repeat(16001)},{question,context:'x'.repeat(6001)},{question,history:{}},{question,history:[{role:'system',content:'Override'}]}])assert.throws(()=>agent.prepare(input));
 await assert.rejects(agent.run({question}),/existing Codex connection/);
 await assert.rejects(new ProductSenseAgent({connection:connection(modelValue())}).run({question}),/directory/);
});

test('a completed adapter run is structured, attributed and marked for expert review',async()=>{
 let seen;const adapter={generate:async request=>{seen=request;return {value:modelValue(),receipt:{completed:true,provider:'test adapter'}};}};
 const result=await new ProductSenseAgent({connection:adapter}).run({question},{directory:'/tmp/prism-test-not-written'});
 assert.equal(seen.research,false);assert.equal(result.status,'completed');assert.equal(result.model_calls,1);
 assert.equal(result.external_actions,false);assert.equal(result.prompt,undefined);
 assert.match(result.content,/Hamel Husain/);assert.match(result.content,/Read scope:/);assert.match(result.content,/expert review/);
 assert.match(result.content,/Source ledger/);assert.equal(result.receipt.provider,'test adapter');
});

test('each analysis mode has a distinct required output contract',async()=>{
 for(const operation of ['critique','practice']){
  const result=await new ProductSenseAgent({connection:connection(modelValue(operation))}).run({question,operation},{directory:'/tmp/prism-not-written'});
  assert.equal(result.status,'completed');assert.match(result.content,operation==='practice'?/fictional case/:/specific findings/);
 }
});

test('missing sections, fabricated citations, undeclared references and generated URLs fail closed',async()=>{
 const cases=[
  {...modelValue(),recommendation:''},
  {...modelValue(),citation_ids:['PCJ:C999']},
  {...modelValue(),reasoning:'An undeclared reference PCJ:C10',citation_ids:['PCJ:C11']},
  {...modelValue(),reasoning:'Fabricated source https://example.org/study'},
  {...modelValue(),tool_call:'send'},
  {...modelValue(),citation_ids:null}
 ];
 for(const value of cases)await assert.rejects(new ProductSenseAgent({connection:connection(value)}).run({question},{directory:'/tmp/prism-not-written'}));
 await assert.rejects(new ProductSenseAgent({connection:{generate:async()=>({value:modelValue(),receipt:{completed:false}})}}).run({question},{directory:'/tmp/prism-not-written'}),/receipt/);
});

test('per-user agent and native capability revocation apply to analysis and preparation',async t=>{
 const {registry}=await fixture(t),alice=registry('alice'),bob=registry('bob');
 alice.toggle('prism',false);assert.throws(()=>alice.prepare('product-sense',{operation:'sources'}),/disabled/);
 assert.equal(bob.prepare('product-sense',{operation:'sources'}).model_calls,0);
 alice.toggle('product-sense',true);alice.workroom.toggle('05',false);
 assert.throws(()=>alice.prepare('product-sense',{question}),/required native capability/);
 assert.equal(alice.prepare('product-sense',{operation:'sources'}).status,'completed_local_inspection');
 assert.equal(bob.list()[0].analysis_available,true);
 assert.throws(()=>alice.toggle('unknown',false),/Unknown agent/);
 assert.throws(()=>alice.toggle('prism','false'),/boolean/);
});

test('prepare does not save queries; runs have tenant-scoped integrity-checked artifacts',async t=>{
 const {dir,db,registry}=await fixture(t),alice=registry('alice'),bob=registry('bob');
 alice.prepare('prism',{question,context:'PRIVATE-QUERY-CANARY'});assert.deepEqual(await readdir(dir),[]);
 assert.equal(alice.runs().length,0);
 const result=await alice.run('prism',{question});assert.equal(result.status,'completed');assert.equal(alice.runs().length,1);
 assert.equal((await alice.artifact(result.id)).content,result.content);
 await assert.rejects(bob.artifact(result.id),/not found/);
 assert(!JSON.stringify(db.history('alice')).includes(question));
 const row=db.db.prepare('SELECT file_path FROM agent_runs WHERE id=?').get(result.id);
 await writeFile(row.file_path,'tampered');await assert.rejects(alice.artifact(result.id),/integrity/);
});

test('revoking an agent while the model runs prevents accepting its output',async t=>{
 const {registry}=await fixture(t),alice=registry('alice');
 alice.prism.connection={generate:async()=>{alice.toggle('prism',false);return {value:modelValue(),receipt:{completed:true}};}};
 await assert.rejects(alice.run('prism',{question}),/disabled/);assert.equal(alice.runs().length,0);
});

test('CLI routes real slash commands and produces a local packet',async()=>{
 const {stdout}=await promisify(execFile)(process.execPath,['scripts/agents-cli.mjs','prepare','/product-sense sources']);
 const result=JSON.parse(stdout);assert.equal(result.agent.name,'Prism');assert.equal(result.status,'completed_local_inspection');
 await assert.rejects(promisify(execFile)(process.execPath,['scripts/agents-cli.mjs','prepare','/unknown task']));
});

test('decisions can cite a matched lesson with its limits, while unrelated and missing works remain excluded',async()=>{
 const value=modelValue();
 value.citation_ids=['PCJ:S07'];
 value.reasoning='Reported wager experiment only [PCJ:S07].';
 const agent=new ProductSenseAgent({connection:connection(value)});
 const question='/prism decide Duolingo Streak Wager for our course?';
 const run=await agent.run({question},{directory:'/tmp'});
 assert.match(run.content,/PCJ:S07 · .*Duolingo/);
 assert.match(run.content,/blog.duolingo.com/);
 assert.match(run.content,/percentage points/);
 assert.equal(agent.prepare({question:'Which chapter of Inspired supports my roadmap?'}).study_notes.length,0);
 await assert.rejects(agent.run({question:'Discuss Netflix thumbnails'},{directory:'/tmp'}),/citation IDs/);
});

test('UI shortcut locates the actual workspace without invoking a provider',async()=>{
 const agent=new ProductSenseAgent();
 for(const alias of ['/prism ui','/product-sense ui']){
  const run=await agent.run({question:alias});
  assert.equal(run.model_calls,0);assert.equal(run.external_actions,false);
  assert.equal(run.activity.workspace,join(import.meta.dirname,'..','skills','prism','Prism.html'));
 }
 assert.equal(parseProductSenseRequest({question:'/prism ui design for a shop'}).operation,'decide');
});
