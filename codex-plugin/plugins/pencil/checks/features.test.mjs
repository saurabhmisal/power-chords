import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {withWorkspace,executeTool} from '../workspace.mjs';
import {createService,backgroundTick} from '../service.mjs';
import {privateDirectory,readRecord} from '../records.mjs';
import {tools,validate} from '../tools.mjs';
import {respond} from '../server.mjs';
import {createBrowserWorker,connectCDP} from '../browser.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const day=new Date(Date.now()+3*86400000).toISOString().slice(0,10),at=hour=>day+'T'+String(hour).padStart(2,'0')+':00:00Z';
const ics='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Pencil Test//EN\r\nBEGIN:VEVENT\r\nUID:planning\r\nDTSTART:'+day.replaceAll('-','')+'T090000Z\r\nDTEND:'+day.replaceAll('-','')+'T100000Z\r\nSUMMARY:Planning meeting\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
function fixture(t,options={}){const directory=fs.mkdtempSync(path.join(os.tmpdir(),'pencil-features-')),service=createService(directory,options);t.after(async()=>{await service.close();fs.rmSync(directory,{recursive:true,force:true});});return {directory,service,call(name,args={}){validate(args,tools.find(t=>t.name===name).inputSchema);return service.run(core=>executeTool(core,name,args));}};}
function fakeGoogle(){const pending=new Map(),calls=[];return {calls,status:async()=>({configured:true,connected:true,mode:'edit',state:'connected',encryptionAvailable:true}),calendars:async()=>[{id:'work',name:'Work',timezone:'UTC',role:'owner'}],chooseCalendars:async()=>{},events:async()=>({complete:true,calendars:[{id:'work',name:'Work',timezone:'UTC',role:'owner'}],events:[]}),freebusy:async query=>({verified:true,complete:true,calendarIds:query.calendarIds,rangeStart:query.timeMin,rangeEnd:query.timeMax,checkedAt:Date.now(),busy:[]}),preview:async input=>{const ticket=randomBytes(24).toString('hex');pending.set(ticket,input);return {ticket,eventTitle:input.title||'Busy',expiresAt:new Date(Date.now()+120000).toISOString()};},commit:async ticket=>{calls.push('commit');const input=pending.get(ticket);assert(input);pending.delete(ticket);return {changed:true,calendarId:input.calendarId,eventId:'new-event',action:input.action};},disconnect:async()=>{}};}
test('all new tool schemas are strict and tool names are unique',()=>{assert.equal(new Set(tools.map(t=>t.name)).size,tools.length);assert.equal(tools.length,64);for(const tool of tools)assert.equal(tool.inputSchema.additionalProperties,false);});
test('ICS, focus suggestions, conflict checks, reschedule and cancellation work without a desktop',async t=>{
  const f=fixture(t);await f.call('pencil_preferences',{timezone:'UTC'});await f.call('pencil_calendar_import',{name:'Team',raw:ics,timezone:'UTC'});
  const events=await f.call('pencil_calendar_events',{start:at(0),end:at(23)});assert.equal(events.events[0].title,'Planning meeting');
  const {task}=await f.call('pencil_create_task',{title:'Prepare launch',requestId:'task'});
  const suggestions=await f.call('pencil_focus_suggestions',{taskId:task.id,startsAt:at(8),minutes:30});assert.ok(suggestions.slots.length>0);
  await assert.rejects(f.call('pencil_focus_create',{taskId:task.id,startsAt:at(9),minutes:30,requestId:'focus-conflict-0001'}),/overlaps/);
  const {session}=await f.call('pencil_focus_create',{taskId:task.id,startsAt:at(11),minutes:30,requestId:'focus-approved-0001'});
  const moved=await f.call('pencil_focus_change',{id:session.id,version:session.version,action:'reschedule',startsAt:at(13),minutes:30});assert.equal(new Date(moved.session.startsAt).getUTCHours(),13);
  const cancelled=await f.call('pencil_focus_change',{id:session.id,version:moved.session.version,action:'cancel'});assert.equal(cancelled.session.status,'cancelled');
});
test('meeting notes and evidence stay private and respect context permission',async t=>{
  const f=fixture(t);await f.call('pencil_calendar_import',{name:'Team',raw:ics,timezone:'UTC'});const events=await f.call('pencil_calendar_events',{start:at(0),end:at(23)}),event=events.events[0];const key={calendarId:event.calendarId,eventId:event.id,startsAt:event.startsAt};
  const saved=await f.call('pencil_meeting_save',{...key,version:0,notes:'Private meeting notes',project:'inbox'});assert.equal(saved.version,1);
  await assert.rejects(f.call('pencil_meeting_save',{...key,version:0,notes:'Stale'}),/changed/);
  const note=await f.call('pencil_capture',{text:'We agreed the rollout needs an audit trail.',requestId:'source'});
  const context=await f.call('pencil_meeting_context',{...key,sourceIds:[note.sourceId]});assert.equal(context.evidence.length,1);assert.equal(context.meeting.notes,'Private meeting notes');
  const calendar=(await f.call('pencil_calendar_list')).calendars[0];await f.call('pencil_calendar_preferences',{id:calendar.id,version:calendar.version,useForContext:false});
  await assert.rejects(f.call('pencil_meeting_context',key),/Enable this calendar/);
});
test('journal notes, native Power Chords drafts and document edits preserve versions',async t=>{
  const f=fixture(t);await f.call('pencil_journal_save',{id:'journal-test',day,title:'Launch review',text:'The customer confirmed a phased rollout with a measurable support baseline.',version:0,project:'inbox'});
  const notes=await f.call('pencil_journal_list',{day});assert.equal(notes.notes.length,1);
  await assert.rejects(f.call('pencil_journal_save',{id:'journal-test',day,title:'Stale',text:'Stale',version:0}),/changed/);
  const draft=await f.call('pencil_power_run',{project:'inbox',workflowId:'product-decision',title:'Rollout decision'});assert.ok(draft.text.includes('Power Chords'));
  await f.call('pencil_document_save',{id:draft.id,text:draft.text+'\nReviewed by user.',documentRevision:draft.revision});
  await assert.rejects(f.call('pencil_document_save',{id:draft.id,text:'Stale',documentRevision:draft.revision}),/changed/);
  assert.match((await f.call('pencil_document_read',{id:draft.id})).text,/Reviewed by user/);
});
test('Power Chords capability toggles survive reopening and block dependent workflows',async t=>{
  const f=fixture(t);await f.call('pencil_power_toggle',{id:'05',enabled:false});await f.service.close();
  await withWorkspace(core=>{assert.equal(core.workroom.capabilities().find(c=>c.id==='05').enabled,false);},f.directory);
});
test('Google preview state survives between MCP calls and commit requires exact confirmation',async t=>{
  const google=fakeGoogle(),f=fixture(t,{googleAdapter:google});await f.call('pencil_google_select',{ids:['work'],start:at(0),end:at(23)});const calendar=(await f.call('pencil_calendar_list')).calendars[0];
  const preview=await f.call('pencil_google_preview',{calendarId:calendar.id,action:'create',title:'Reviewed event',startsAt:at(13),endsAt:at(14),timezone:'UTC',private:true});
  await assert.rejects(f.call('pencil_google_commit',{ticket:preview.ticket,confirmed:false}),/Confirm/);assert.equal(google.calls.length,0);
  const result=await f.call('pencil_google_commit',{ticket:preview.ticket,confirmed:true});assert.equal(result.changed,true);assert.equal(google.calls.length,1);
  await assert.rejects(f.call('pencil_google_commit',{ticket:preview.ticket,confirmed:true}),/expired/);
});
test('selected file import records hashes, is retry-safe and denies binary and linked files',async t=>{
  const f=fixture(t),file=path.join(f.directory,'selected.md');await f.call('pencil_status');fs.writeFileSync(file,'Selected project knowledge.');
  const one=await f.call('pencil_import_text_file',{path:file,project:'inbox',requestId:'file'}),two=await f.call('pencil_import_text_file',{path:file,project:'inbox',requestId:'file'});assert.equal(one.sources[0].sourceId,two.sources[0].sourceId);assert.match(one.sha256,/^[a-f0-9]{64}$/);
  const link=path.join(f.directory,'linked.md');fs.symlinkSync(file,link);await assert.rejects(f.call('pencil_import_text_file',{path:link,project:'inbox',requestId:'link'}),/regular/);
});
test('hook capture is opt-in by exact directory, role-preserving and idempotent',async t=>{
  const f=fixture(t);await f.call('pencil_session_capture',{enabled:true,cwd:'/selected/project',project:'inbox'});
  const invoke=event=>{const r=spawnSync(process.execPath,[path.join(root,'hooks/capture.mjs')],{input:JSON.stringify(event),env:{...process.env,PENCIL_CODEX_DATA_DIR:f.directory},encoding:'utf8'});assert.equal(r.status,0);assert.equal(JSON.parse(r.stdout).continue,true);};
  const base={cwd:'/selected/project',session_id:'thread-test',turn_id:'turn-one'};invoke({...base,hook_event_name:'UserPromptSubmit',prompt:'The launch is a proposal.'});invoke({...base,hook_event_name:'Stop',last_assistant_message:'Approval is still pending.'});invoke({...base,hook_event_name:'Stop',last_assistant_message:'Approval is still pending.'});invoke({...base,cwd:'/unselected/project',turn_id:'turn-two',hook_event_name:'UserPromptSubmit',prompt:'Must not be captured.'});
  const status=await f.call('pencil_status');assert.equal(status.counts.conversations,2);
  const recalled=await f.call('pencil_recall',{query:'launch proposal'});assert.ok(recalled.matches.length);assert.doesNotMatch(JSON.stringify(recalled),/Must not be captured/);
});
test('background refresh is off by default, catches up only when opted in and leaves the app alone',async t=>{
  const f=fixture(t);const result=await f.service.run(backgroundTick);assert.equal(result.enabled,false);
  await f.call('pencil_background_settings',{enabled:true,recaps:true,intervalSeconds:30});const tick=await f.service.run(backgroundTick);assert.equal(tick.enabled,true);assert.ok(tick.recaps);
  const state=await f.call('pencil_background_control',{action:'status'});assert.equal(state.running,false);assert.equal(state.settings.enabled,true);
});
test('the persistent worker starts independently and stops through its authenticated local control',async t=>{
  const f=fixture(t);await f.call('pencil_background_settings',{enabled:true,recaps:false,intervalSeconds:30});
  t.after(async()=>{await withWorkspace(core=>executeTool(core,'pencil_background_control',{action:'stop'}),f.directory).catch(()=>{});});
  const started=await f.call('pencil_background_control',{action:'start'});assert.equal(started.running,true);
  assert.equal((await f.call('pencil_background_control',{action:'start'})).reused,true);
  assert.equal((await f.call('pencil_background_control',{action:'status'})).running,true);
  await f.call('pencil_background_control',{action:'stop'});
  for(let n=0;n<30;n++){if(!(await f.call('pencil_background_control',{action:'status'})).running)return;await new Promise(resolve=>setTimeout(resolve,50));}
  assert.fail('The worker did not stop.');
});
test('source credentials stay encrypted and API identity, sync and AI-sharing policy are enforced',async t=>{
  const before=process.env.PENCIL_SLACK_TOKEN;process.env.PENCIL_SLACK_TOKEN='approved-fixture-token';t.after(()=>{if(before===undefined)delete process.env.PENCIL_SLACK_TOKEN;else process.env.PENCIL_SLACK_TOKEN=before;});
  const calls=[];const fetcher=async url=>{calls.push(String(url));let data;if(String(url).includes('auth.test'))data={ok:true,team_id:'T123',user_id:'U123'};else if(String(url).includes('conversations.info'))data={ok:true,channel:{id:'C123',is_member:true}};else if(String(url).includes('conversations.history'))data={ok:true,messages:[{ts:String(Math.floor(Date.now()/1000)-60)+'.000001',text:'Alex confirmed the launch for Friday.',user:'U123'}],has_more:false};else throw new Error('Unexpected fixture route.');return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});};
  const f=fixture(t,{integrationOptions:{fetcher}}),p=await f.call('pencil_create_project',{name:'Company'});
  const added=await f.call('pencil_connection_configure',{provider:'slack',route:'api',organization:'Acme',tenant:'T123',account:'U123',project:p.project.id,scopes:[{id:'C123',name:'Product'}],permitted:true,allowAI:true,tokenEnv:'PENCIL_SLACK_TOKEN'});
  await f.call('pencil_connection_connect',{id:added.id});await f.call('pencil_connection_sync',{id:added.id,scopeId:'C123'});
  assert.ok((await f.call('pencil_search',{query:'launch Friday',project:p.project.id})).matches.length>0);
  const listed=await f.call('pencil_connections');assert.doesNotMatch(JSON.stringify(listed),/approved-fixture-token/);assert.equal(fs.readFileSync(path.join(f.directory,'pencil.sqlite')).includes(Buffer.from('approved-fixture-token')),false);
  const c=listed.connections[0];await f.call('pencil_connection_change',{id:c.id,version:c.version,action:'ai-policy',permitted:true,allowAI:false});
  assert.deepEqual((await f.call('pencil_search',{query:'launch Friday',project:p.project.id})).matches,[]);
  await assert.rejects(f.call('pencil_connection_search',{id:c.id,query:'launch'}),/does not permit/);
  assert.equal(calls.some(url=>url.includes('conversations.history')),true);
});
test('dedicated browser collection verifies account/scope, closes its collector and refuses foreign endpoints',async t=>{
  const f=fixture(t);let closed=0,account='U123';const calls=[];
  const connection={id:'browser-test',provider:'slack',tenant:'T123',account:'U123',scopes:[{id:'C123'}]};
  const launch=async()=>({cdp:{events(){},async call(method,params){calls.push([method,params]);if(method==='Target.createTarget')return {targetId:'target'};if(method==='Target.attachToTarget')return {sessionId:'session'};if(method==='Runtime.evaluate')return {result:{value:JSON.stringify({href:'https://app.slack.com/client/T123/C123',page:{state:'ready',provider:'slack',tenant:'T123',account,scope:'C123',items:[],links:[]}})}};return {}; }},async close(){closed++;}});
  await f.service.run(async core=>{
    const worker=createBrowserWorker(core,{launch,settleMs:5});const result=await worker.collect(connection,{scope:'C123',url:'https://app.slack.com/client/T123/C123'});assert.equal(result.account,'U123');assert.equal(closed,1);assert.equal(worker.status().executionVerified,true);
    account='wrong-account';await assert.rejects(worker.collect(connection,{scope:'C123',url:'https://app.slack.com/client/T123/C123'}),/account or selected scope changed/);assert.equal(closed,2);
  });
  await assert.rejects(connectCDP('ws://remote.example:9222/devtools/browser/test'),/Unexpected/);assert.equal(calls.some(([name])=>name==='Fetch.enable'),true);
});
test('Pencil handoff pins only selected evidence and rejects stale reviewed results',async t=>{
  const f=fixture(t);const a=await f.call('pencil_capture',{text:'Selected customer evidence.',requestId:'selected'});await f.call('pencil_capture',{text:'Unselected private material.',requestId:'private'});
  const packet=await f.call('pencil_prepare_handoff',{project:'inbox',sourceIds:[a.sourceId],objective:'Prepare a product decision.'});assert.equal(packet.sources.length,1);assert.doesNotMatch(JSON.stringify(packet),/Unselected private/);
  const output={project:'inbox',title:'Reviewed result',text:'A reviewed draft grounded in the selected evidence.',sourceRefs:[{id:a.sourceId,version:1}],requestId:'result'};await f.call('pencil_accept_result',output);
  await f.service.run(core=>{core.state.pencil.memory.sources.find(s=>s.id===a.sourceId).versions.push({id:'new-version',number:2,text:'Changed evidence',recorded:new Date().toISOString(),observed:new Date().toISOString()});core.persist();});
  await assert.rejects(f.call('pencil_accept_result',{...output,requestId:'result-new'}),/evidence changed/);
});
test('MCP advertises its dashboard resource and returns a complete self-contained UI',async()=>{
  const listed=await respond({jsonrpc:'2.0',id:1,method:'resources/list'});const uri=listed.result.resources[0].uri;assert.equal(uri,'ui://pencil/workspace-v2.html');
  const read=await respond({jsonrpc:'2.0',id:2,method:'resources/read',params:{uri}});assert.equal(read.result.contents[0].mimeType,'text/html;profile=mcp-app');assert.match(read.result.contents[0].text,/Memory graph/);assert.doesNotMatch(read.result.contents[0].text,/<script[^>]+src=/);
});
test('dashboard UI renders malicious source titles as text and controls task updates through tools',async t=>{
  const require=createRequire(new URL('../../../../../product/package.json',import.meta.url));const {JSDOM}=require('jsdom');
  const html=fs.readFileSync(new URL('../ui/workspace.html',import.meta.url),'utf8');
  const task={id:'task-one',title:'<img src=x onerror=alert(1)>',due:'',priority:'normal',status:'open',version:1};const data={projects:[{id:'inbox',name:'Inbox'}],tasks:[task],focusSessions:[],events:[],journal:[],graph:{nodes:[],edges:[]},timezone:'UTC'};const calls=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',beforeParse(window){window.openai={toolOutput:data,callTool:async(name,args)=>{calls.push([name,args]);if(name==='pencil_dashboard')return {structuredContent:data};return {structuredContent:{saved:true}};}};}});t.after(()=>dom.window.close());const doc=dom.window.document;doc.querySelector('[data-view="tasks"]').click();assert.match(doc.body.textContent,/<img src=x/);assert.equal(doc.querySelector('img'),null);const checkbox=doc.querySelector('input[type=checkbox]');checkbox.checked=true;checkbox.dispatchEvent(new dom.window.Event('change'));await new Promise(resolve=>setTimeout(resolve,20));assert.equal(calls[0][0],'pencil_update_task');assert.equal(calls[0][1].version,1);
});
