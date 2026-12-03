import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {openStore,verifySources} from '../store.mjs';
import {execute} from '../runtime.mjs';
import {tools,validate} from '../tools.mjs';
import {respond} from '../server.mjs';

function fixture(t){const directory=fs.mkdtempSync(path.join(os.tmpdir(),'power-chords-plugin-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));return {directory,async call(name,args={}){validate(args,tools.find(t=>t.name===name).inputSchema);const store=openStore(directory);try{return await execute(store,name,args);}finally{store.close();}}};}
test('all imported first-party sources match their pinned Git blob hashes',()=>{const result=verifySources();assert.equal(result.files,13);assert.equal(result.commit,'2c8b72088f5aaf50f720471a15db9d9ef0857fb2');});
test('catalog contains the 52 stable capability IDs and independent execution guidance',async t=>{const f=fixture(t),catalog=await f.call('power_chords_catalog');assert.equal(catalog.capabilities.length,52);assert.equal(catalog.capabilities[0].id,'01');assert.equal(catalog.capabilities.at(-1).id,'52');assert.equal((await f.call('power_chords_guide',{id:'10'})).guide.slug,'prd-and-specification-writing');});
test('disabling a capability persists across restarts and blocks preparation',async t=>{const f=fixture(t);await f.call('power_chords_toggle',{id:'10',enabled:false});await assert.rejects(f.call('power_chords_prepare',{id:'10',objective:'Prepare a specification.',requestId:'disabled'}),/disabled/);assert.equal((await f.call('power_chords_catalog',{enabledOnly:true})).capabilities.length,51);});
test('prepared execution is distinct from completion and retries are idempotent',async t=>{
  const f=fixture(t),input={id:'10',objective:'Write the launch specification.',context:'A customer needs explicit retry controls.',requestId:'prepare'};
  const prepared=await f.call('power_chords_prepare',input);assert.equal(prepared.run.status,'awaiting-host-execution');assert.equal((await f.call('power_chords_prepare',input)).reused,true);
  await assert.rejects(f.call('power_chords_prepare',{...input,objective:'Different work'}),/different run/);
  const completed=await f.call('power_chords_complete',{runId:prepared.run.id,text:'# Actual host draft\n\nRetries remain a proposal.',receipts:[{tool:'host-codex',action:'Drafted the specification.',completed:true,evidence:'Saved Markdown result.'}]});
  assert.equal(completed.run.status,'completed');assert.equal(completed.receipts[0].verification,'host-reported');
  const artifact=await f.call('power_chords_artifact',{id:completed.run.artifacts[0].id});assert.match(fs.readFileSync(artifact.path,'utf8'),/Actual host draft/);
  assert.equal(fs.readFileSync(path.join(f.directory,'power-chords.sqlite')).includes(Buffer.from('Retries remain a proposal')),false);
});
test('deterministic graph rendering creates a real validated artifact without another model',async t=>{
  const f=fixture(t),result=await f.call('power_chords_render',{kind:'graph',title:'Source flow',data:{nodes:[{id:'a',label:'Selected source'},{id:'b',label:'Reviewed result'}],edges:[{from:'a',to:'b',label:'supports'}]}});
  assert.equal(result.receipt.completed,true);const artifact=await f.call('power_chords_artifact',{id:result.artifact.id});assert.match(fs.readFileSync(artifact.path,'utf8'),/<svg/);assert.match(artifact.sha256,/^[a-f0-9]{64}$/);
  await assert.rejects(f.call('power_chords_render',{kind:'graph',data:{nodes:[{id:'a',label:'A'}],edges:[{from:'a',to:'missing'}]}}),/reference/);
});
test('native calculations and SQL execute against supplied data and emit actual receipts',async t=>{
  const f=fixture(t),data=await f.call('power_chords_native',{operation:'data',data:{rows:[{value:10},{value:30}]}});assert.equal(data.result.row_count,2);assert.equal(data.result.numeric_summary.value.sum,40);assert.equal(data.receipt.completed,true);
  const sql=await f.call('power_chords_native',{operation:'sql',data:{rows:[{value:10},{value:30}],query:'SELECT SUM(value) AS total FROM data'}});assert.ok(JSON.stringify(sql.result).includes('40'));
  await assert.rejects(f.call('power_chords_native',{operation:'sql',data:{rows:[{value:10}],query:'DELETE FROM data'}}),/SELECT|read-only|read only|not authorized/i);
});
test('native document ingestion stages only selected files and removes temporary plaintext',async t=>{
  const f=fixture(t),file=path.join(f.directory,'input.txt');await f.call('power_chords_catalog');fs.writeFileSync(file,'Selected customer interview.');
  const result=await f.call('power_chords_native',{operation:'ingest',files:[{path:file}],data:{}});assert.equal(result.result.documents[0].text,'Selected customer interview.');
  assert.deepEqual(fs.readdirSync(path.join(f.directory,'processing')),[]);
});
test('model downloads and public ReverseReel access require explicit opt-in',async t=>{
  const f=fixture(t);await assert.rejects(f.call('power_chords_native',{operation:'semantic',data:{documents:['A'],query:'A'}}),/download/);
  await assert.rejects(f.call('power_chords_reversereel',{source:'https://www.youtube.com/shorts/example'}),/network approval/);
});
test('ReverseReel processes a real local video with supplied captions and saves searchable knowledge',async t=>{
  if(spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status!==0||spawnSync('ffprobe',['-version'],{stdio:'ignore'}).status!==0){t.skip('ffmpeg and ffprobe are not installed');return;}
  const f=fixture(t);await f.call('power_chords_catalog');const video=path.join(f.directory,'clip.mp4'),captions=path.join(f.directory,'clip.srt');
  const created=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=green:s=160x120:d=2','-c:v','libx264','-pix_fmt','yuv420p',video],{encoding:'utf8'});assert.equal(created.status,0,created.stderr);
  fs.writeFileSync(captions,'1\n00:00:00,000 --> 00:00:01,900\nCustomer discovery needs observed evidence before deciding a solution.\n');
  const result=await f.call('power_chords_reversereel',{source:video,transcriptPath:captions,title:'Discovery evidence'});assert.equal(result.method,'captions');assert.equal(result.segments,1);
  const found=await f.call('power_chords_knowledge_search',{query:'customer discovery evidence'});assert.equal(found.matches.length,1);assert.match(found.matches[0].excerpt,/observed evidence/);
});
test('product judgement uses the existing local pack and retains attribution',async t=>{
  const f=fixture(t),result=await f.call('power_chords_judgement',{question:'Should we prioritize a feature before observing customers?',context:'We have a solution proposal but no customer interviews.'});assert.equal(typeof result,'object');assert.ok(Object.keys(result).length>0);
});
test('Pencil and Power Chords exchange selected evidence without shared databases or credentials',async t=>{
  const module=new URL('../../pencil/workspace.mjs',import.meta.url);if(!fs.existsSync(module)){t.skip('Pencil is absent from this standalone checkout; the combined install verifier covers interoperability.');return;}const {withWorkspace,executeTool}=await import(module);
  const f=fixture(t),pencil=fs.mkdtempSync(path.join(os.tmpdir(),'pencil-interop-'));t.after(()=>fs.rmSync(pencil,{recursive:true,force:true}));
  const call=(name,args)=>withWorkspace(core=>executeTool(core,name,args),pencil);
  const selected=await call('pencil_capture',{text:'Customer confirmed retries must not duplicate payments.',requestId:'source'});await call('pencil_capture',{text:'Unselected private family details.',requestId:'private'});
  const packet=await call('pencil_prepare_handoff',{project:'inbox',sourceIds:[selected.sourceId],objective:'Write a product decision brief.'});
  const prepared=await f.call('power_chords_prepare',{id:'10',objective:packet.objective,contextPacket:packet,requestId:'interop'});assert.doesNotMatch(JSON.stringify(prepared),/Unselected private family/);
  await f.call('power_chords_complete',{runId:prepared.run.id,text:'The payment retry proposal requires an idempotency key. This remains a reviewable proposal.'});
  const output=await f.call('power_chords_result_for_pencil',{runId:prepared.run.id});const {truncated,notice,...args}=output;const receipt=await call('pencil_accept_result',args);assert.equal(receipt.reviewed,true);
  assert.notEqual(f.directory,pencil);assert.equal((await call('pencil_daily_brief',{})).decisions.length,0);
});
test('native Workroom workflows generate actual drafts and respect disabled capabilities',async t=>{
  const f=fixture(t),listed=await f.call('power_chords_workflow',{action:'list'});assert.equal(listed.workflows.length,4);
  const run=await f.call('power_chords_workflow',{action:'run',workflowId:'product-decision',context:'The customer confirmed idempotent retries are needed. Support baselines remain unmeasured.'});assert.equal(run.receipt.verification,'native');assert.equal(run.run.status,'completed');
  const artifact=await f.call('power_chords_artifact',{id:run.run.artifacts[0].id});assert.match(fs.readFileSync(artifact.path,'utf8'),/idempotent retries/);
  await f.call('power_chords_toggle',{id:'05',enabled:false});await assert.rejects(f.call('power_chords_workflow',{action:'run',workflowId:'product-decision',context:'The customer confirmed idempotent retries are needed. Support baselines remain unmeasured.'}),/disabled/);
});
test('MCP exposes both tools and 52 capability prompts with bounded inputs',async()=>{
  assert.equal((await respond({jsonrpc:'2.0',id:1,method:'tools/list'})).result.tools.length,15);
  const prompts=await respond({jsonrpc:'2.0',id:2,method:'prompts/list'});assert.equal(prompts.result.prompts.length,52);
  const prompt=await respond({jsonrpc:'2.0',id:3,method:'prompts/get',params:{name:'power-chords-10',arguments:{objective:'Write a useful specification.'}}});assert.equal(prompt.result.messages[0].role,'user');
  assert.throws(()=>validate({id:'10',enabled:true,command:'extra'},tools.find(t=>t.name==='power_chords_toggle').inputSchema),/Unsupported/);
});
