import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {withWorkspace,executeTool} from '../workspace.mjs';
import {tools,validate} from '../tools.mjs';
import {respond} from '../server.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
async function fixture(t){
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'pencil-codex-test-'));
  t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
  return {directory,call:async(name,args={})=>{validate(args,tools.find(tool=>tool.name===name).inputSchema);return withWorkspace(core=>executeTool(core,name,args),directory);}};
}
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');

test('native plugin manifest and bundled engine integrity',()=>{
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'.codex-plugin/plugin.json')));
  const mcp=JSON.parse(fs.readFileSync(path.join(root,'.mcp.json')));
  assert.equal(manifest.name,'pencil');assert.equal(manifest.mcpServers,'./.mcp.json');
  assert.deepEqual(mcp.mcpServers.pencil.args,['./server.mjs']);assert.equal(mcp.mcpServers.pencil.cwd,'.');
  const provenance=JSON.parse(fs.readFileSync(path.join(root,'dist/provenance.json')));
  assert.equal(hash(path.join(root,'dist/engine.mjs')),provenance.bundleSha256);
  assert.equal(provenance.engineVersion,'0.9.6');assert.ok(provenance.inputs.length>20);
});
test('empty workspace contains no demo data and requires no desktop',async t=>{
  const f=await fixture(t),status=await f.call('pencil_status');
  assert.deepEqual(status.counts,{projects:1,sources:0,tasks:0,conversations:0,recaps:0});
  assert.equal(status.desktopRequired,false);assert.equal(status.timezone,'Asia/Kolkata');
  assert.equal((fs.statSync(f.directory).mode&0o777),0o700);
  assert.equal((fs.statSync(path.join(f.directory,'workspace.key')).mode&0o777),0o600);
});
test('capture persists across reopen and is encrypted on disk',async t=>{
  const f=await fixture(t),secret='Private launch evidence 748392: the green launch is approved.';
  const note=await f.call('pencil_capture',{text:secret,requestId:'note-1'});
  const read=await f.call('pencil_read_source',{id:note.sourceId});assert.equal(read.text,secret);
  assert.equal(fs.readFileSync(path.join(f.directory,'pencil.sqlite')).includes(Buffer.from(secret)),false);
});
test('capture retries are idempotent and reject conflicting request IDs',async t=>{
  const f=await fixture(t),args={text:'We approved the launch.',requestId:'same'};
  const one=await f.call('pencil_capture',args),two=await f.call('pencil_capture',args);
  assert.equal(one.sourceId,two.sourceId);assert.equal(two.reused,true);
  await assert.rejects(f.call('pencil_capture',{...args,text:'Different note.'}),/different content/);
});
test('project scope prevents memory from crossing company boundaries',async t=>{
  const f=await fixture(t),a=await f.call('pencil_create_project',{name:'Alpha'}),b=await f.call('pencil_create_project',{name:'Beta'});
  await f.call('pencil_capture',{text:'Alpha launch is November 14.',project:a.project.id,requestId:'a'});
  await f.call('pencil_capture',{text:'Beta launch is December 21.',project:b.project.id,requestId:'b'});
  const result=await f.call('pencil_search',{query:'launch',project:a.project.id});
  assert.match(JSON.stringify(result),/November 14/);assert.doesNotMatch(JSON.stringify(result),/December 21/);
});
test('restricted, corrected and revoked sources remain unavailable',async t=>{
  const f=await fixture(t);
  const hidden=[];
  for(const [index,change] of [{restricted:true},{correctedBy:'newer-source'},{status:'revoked'}].entries()){
    const item=await f.call('pencil_capture',{text:'Hidden launch password secret '+index,requestId:'a-'+index});hidden.push(item);
    await withWorkspace(core=>{Object.assign(core.state.pencil.memory.sources.find(s=>s.id===item.sourceId),change);core.persist();},f.directory);
  }
  assert.deepEqual((await f.call('pencil_search',{query:'password'})).matches,[]);
  for(const item of hidden)await assert.rejects(f.call('pencil_read_source',{id:item.sourceId}),/unavailable/);
});
test('search enforces the total character budget across projects',async t=>{
  const f=await fixture(t);
  for(let i=0;i<8;i++){
    const p=await f.call('pencil_create_project',{name:'Project '+i});
    await f.call('pencil_capture',{project:p.project.id,text:('Launch evidence '+i+'. ').repeat(70),requestId:'source-'+i});
  }
  const result=await f.call('pencil_search',{query:'launch',budget:1800});
  assert.ok(result.characters<=1800);assert.ok(result.matches.length>0);
});
test('decision requires a verbatim source and explicit acceptance',async t=>{
  const f=await fixture(t),s=await f.call('pencil_capture',{text:'Saurabh confirmed the launch is Friday.',requestId:'s'});
  const args={sourceId:s.sourceId,title:'Launch',value:'Friday',quote:'Saurabh confirmed the launch is Friday.',status:'accepted',requestId:'d'};
  await assert.rejects(f.call('pencil_record_decision',args),/explicit user confirmation/);
  await assert.rejects(f.call('pencil_record_decision',{...args,userConfirmed:true,quote:'An invented quote'}),/verbatim/);
  const d=await f.call('pencil_record_decision',{...args,userConfirmed:true});assert.equal(d.decision.status,'accepted');
});
test('saved conversations preserve roles and can be recalled',async t=>{
  const f=await fixture(t),args={conversationId:'launch-discussion',userText:'Could we launch on Monday?',assistantText:'Monday is a proposal; approval is pending.',requestId:'conv'};
  await f.call('pencil_save_conversation',args);const again=await f.call('pencil_save_conversation',args);assert.equal(again.reused,true);
  const result=await f.call('pencil_recall',{query:'Monday launch'});assert.ok(result.matches.length>0);
  assert.equal(result.historical,true);assert.equal((await f.call('pencil_daily_brief')).decisions.length,0);
});
test('task engine persists, orders deadlines and rejects stale edits',async t=>{
  const f=await fixture(t);
  const later=await f.call('pencil_create_task',{title:'Later',due:'2027-02-02',requestId:'later'});
  await f.call('pencil_create_task',{title:'Earlier',due:'2027-01-01',requestId:'earlier'});
  const list=await f.call('pencil_tasks');assert.equal(list.tasks[0].title,'Earlier');
  const retry=await f.call('pencil_create_task',{title:'Later',due:'2027-02-02',requestId:'later'});assert.equal(retry.reused,true);
  await f.call('pencil_update_task',{id:later.task.id,version:later.task.version,status:'done'});
  await assert.rejects(f.call('pencil_update_task',{id:later.task.id,version:later.task.version,title:'stale'}),/changed/);
  assert.equal((await f.call('pencil_tasks',{status:'done'})).tasks.length,1);
});
test('invalid task date is rejected without losing work',async t=>{
  const f=await fixture(t);
  await assert.rejects(f.call('pencil_create_task',{title:'Impossible',due:'2026-02-30',requestId:'bad'}),/valid due date/);
  assert.equal((await f.call('pencil_tasks')).tasks.length,0);
});
test('tasks retain source links, enforce project boundaries and hide revoked evidence',async t=>{
  const f=await fixture(t),s=await f.call('pencil_capture',{text:'Please verify the launch checklist.',requestId:'source'});
  const other=await f.call('pencil_create_project',{name:'Other company'});
  await assert.rejects(f.call('pencil_create_task',{project:other.project.id,title:'Wrong company',sourceId:s.sourceId,requestId:'bad-task'}),/belong to its project/);
  const created=await f.call('pencil_create_task',{title:'Verify launch checklist',sourceId:s.sourceId,requestId:'task'});
  assert.equal(created.task.sourceRefs[0].sourceId,s.sourceId);
  await withWorkspace(core=>{core.state.pencil.memory.sources.find(item=>item.id===s.sourceId).status='revoked';core.persist();},f.directory);
  assert.equal((await f.call('pencil_tasks')).tasks.length,0);
});
test('missing key does not generate a replacement over an existing workspace',async t=>{
  const f=await fixture(t);await f.call('pencil_status');
  const file=path.join(f.directory,'workspace.key');fs.unlinkSync(file);
  await assert.rejects(f.call('pencil_status'),/key is missing/);assert.equal(fs.existsSync(file),false);
});
test('dangling workspace database symlinks are refused',async t=>{
  const f=await fixture(t);await f.call('pencil_status');
  fs.unlinkSync(path.join(f.directory,'pencil.sqlite'));
  const target=path.join(f.directory,'must-not-create.sqlite');fs.symlinkSync(target,path.join(f.directory,'pencil.sqlite'));
  await assert.rejects(f.call('pencil_status'),/symbolic link/);assert.equal(fs.existsSync(target),false);
});
test('recaps are idempotent and export passes Pencil restore validation',async t=>{
  const f=await fixture(t);
  await f.call('pencil_create_task',{title:'Test recap',requestId:'task'});
  const one=await f.call('pencil_daily_recap'),two=await f.call('pencil_daily_recap');assert.equal(one.id,two.id);assert.equal(two.created,false);
  const exported=await f.call('pencil_export');
  const preview=await f.call('pencil_import',{path:exported.path,action:'preview'});
  assert.equal(preview.summary.counts.tasks,1);
});
test('import needs a matching digest and revision, retains recovery and leaves original intact',async t=>{
  const f=await fixture(t);
  await f.call('pencil_capture',{text:'Original import source.',requestId:'old'});
  const exported=await f.call('pencil_export'),originalHash=hash(exported.path);
  const preview=await f.call('pencil_import',{path:exported.path,action:'preview'});
  await f.call('pencil_capture',{text:'Later note to recover.',requestId:'later'});
  await assert.rejects(f.call('pencil_import',{path:exported.path,action:'apply',sha256:preview.sha256,expectedRevision:preview.revision}),/changed/);
  const current=await f.call('pencil_import',{path:exported.path,action:'preview'});
  const applied=await f.call('pencil_import',{path:exported.path,action:'apply',sha256:current.sha256,expectedRevision:current.revision});
  assert.equal(hash(exported.path),originalHash);assert.equal(applied.counts.sources,1);
  const recovery=await f.call('pencil_import',{path:applied.recovery,action:'preview'});
  assert.equal(recovery.summary.counts.notes,2);
  await f.call('pencil_import',{path:applied.recovery,action:'apply',sha256:recovery.sha256,expectedRevision:recovery.revision});
  assert.equal((await f.call('pencil_status')).counts.sources,2);
});
test('changed import file is rejected even when workspace revision matches',async t=>{
  const f=await fixture(t),exported=await f.call('pencil_export');
  const preview=await f.call('pencil_import',{path:exported.path,action:'preview'});
  fs.appendFileSync(exported.path,'\n');
  await assert.rejects(f.call('pencil_import',{path:exported.path,action:'apply',sha256:preview.sha256,expectedRevision:preview.revision}),/changed/);
});
test('desktop directory and symlink imports are refused',async t=>{
  const f=await fixture(t);await f.call('pencil_status');const desktop=path.join(f.directory,'desktop');fs.mkdirSync(desktop);fs.writeFileSync(path.join(desktop,'pencil.sqlite'),'keep');
  await assert.rejects(withWorkspace(()=>{},desktop),/already contains data/);
  assert.equal(fs.readFileSync(path.join(desktop,'pencil.sqlite'),'utf8'),'keep');
  await f.call('pencil_status');const exported=await f.call('pencil_export');
  const link=path.join(f.directory,'linked.json');fs.symlinkSync(exported.path,link);
  await assert.rejects(f.call('pencil_import',{path:link,action:'preview'}),/symbolic link/);
});
test('schema rejects injected fields, malformed values and unbounded queries',async()=>{
  const tool=tools.find(t=>t.name==='pencil_capture');
  assert.throws(()=>validate({text:'data',requestId:'a',command:'rm'},tool.inputSchema),/Unsupported field/);
  assert.throws(()=>validate({text:' '.repeat(3),requestId:'a'},tool.inputSchema),/invalid/);
  const invalid=await respond({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'pencil_tasks',arguments:{limit:100000}}});assert.equal(invalid.result.isError,true);
});
test('MCP negotiation, notifications and protocol errors are well formed',async()=>{
  const init=await respond({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}});
  assert.equal(init.result.protocolVersion,'2025-06-18');assert.equal(init.result.serverInfo.name,'pencil');
  assert.equal(await respond({jsonrpc:'2.0',method:'notifications/initialized'}),null);
  const unknown=await respond({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'not-a-tool'}});assert.equal(unknown.error.code,-32602);
  assert.equal((await respond([])).error.code,-32600);
});
test('real stdio transport remains clean and supports the complete workflow',async t=>{
  const f=await fixture(t),child=spawn(process.execPath,[path.join(root,'server.mjs')],{env:{...process.env,PENCIL_CODEX_DATA_DIR:f.directory},stdio:['pipe','pipe','pipe']});
  t.after(()=>child.kill());let buffer='',stderr='';const pending=new Map();let n=0;
  child.stdout.on('data',data=>{buffer+=data;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);const reply=JSON.parse(line);pending.get(reply.id)?.(reply);pending.delete(reply.id);}});
  child.stderr.on('data',data=>stderr+=data);
  const request=(method,params)=>new Promise((resolve,reject)=>{const id=++n;const timeout=setTimeout(()=>reject(new Error('stdio timeout: '+stderr)),10000);pending.set(id,value=>{clearTimeout(timeout);resolve(value);});child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');});
  assert.equal((await request('initialize',{protocolVersion:'2025-06-18'})).result.serverInfo.name,'pencil');
  assert.equal((await request('tools/list')).result.tools.length,tools.length);
  const result=await request('tools/call',{name:'pencil_capture',arguments:{text:'A real stdio capture.',requestId:'stdio'}});assert.equal(result.result.isError,false);
  const status=await request('tools/call',{name:'pencil_status',arguments:{}});assert.equal(status.result.structuredContent.counts.sources,1);
  assert.doesNotMatch(stderr,/Error:/);
  child.stdin.end();await new Promise(resolve=>child.once('exit',resolve));assert.equal(child.exitCode,0);
});
