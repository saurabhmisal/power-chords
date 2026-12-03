import fs from 'node:fs';
import path from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {memory,saveKnowledgeImport,readPublicLink,integrationCatalog} from './dist/engine.mjs';
import {readRecord,writeRecord} from './records.mjs';
import {backgroundControl} from './background.mjs';

const fail=message=>{throw new Error(message);};
const secret=key=>{if(!/^PENCIL_[A-Z0-9_]+$/.test(key||''))fail('Choose a PENCIL_* environment variable.');const value=process.env[key];if(!value)fail('The selected credential environment variable is not configured in this plugin process.');return value;};
const canShare=(core,project)=>core.integrations.assertModel('codex',{conversation:project});
const range=()=>({start:new Date(Date.now()-86400000).toISOString(),end:new Date(Date.now()+31*86400000).toISOString()});
function graph(snapshot,selected,limit=300){
  const memory=snapshot.pencil.memory,sources=memory.sources.filter(s=>s.status==='active'&&(!selected||s.project===selected));
  const pages=memory.pages.filter(p=>!selected||p.project===selected);
  const nodes=[...sources.map(s=>({id:s.id,kind:'source',title:s.title,project:s.project,version:s.versions.at(-1)?.number})),...pages.map(p=>({id:p.id,kind:p.type,title:p.title,project:p.project}))].slice(0,limit);
  const ids=new Set(nodes.map(n=>n.id));return {nodes,edges:memory.edges.filter(e=>ids.has(e.from)&&ids.has(e.to)).slice(0,1000),limited:sources.length+pages.length>limit};
}
export async function executeFeature(core,name,args,h){
  switch(name){
    case 'pencil_dashboard':{
      if(args.project)h.project(core,args.project);const state=h.visible(core),selected=args.project;
      const dates=range();
      return {project:selected||null,projects:state.pencil.projects.map(({id,name})=>({id,name})),tasks:state.everyday.tasks.filter(t=>!selected||t.projectId===selected).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).slice(0,100),focusSessions:state.everyday.focusSessions.filter(f=>state.everyday.tasks.some(t=>t.id===f.taskId&&(!selected||t.projectId===selected))).slice(0,100),calendars:state.calendars,events:core.calendars.events({...dates,context:true}).events.slice(0,200),journal:state.pencil.memory.sources.filter(s=>s.status==='active'&&s.journal&&(!selected||s.project===selected)).slice(0,30).map(s=>({id:s.id,title:s.title,project:s.project,...s.journal,text:memory.currentText(s)})),graph:graph(state,selected),timezone:core.state.profile.timezone,revision:core.revision};
    }
    case 'pencil_graph':return graph(h.visible(core),args.project,args.limit);
    case 'pencil_calendar_list':return {calendars:core.calendars.snapshot(),google:await core.google.status(),focusSessions:h.visible(core).everyday.focusSessions};
    case 'pencil_calendar_import':await core.calendars.change('import',args);return {calendars:core.calendars.snapshot()};
    case 'pencil_calendar_subscribe':await core.calendars.change('subscribe',args);return {calendars:core.calendars.snapshot()};
    case 'pencil_calendar_preferences':await core.calendars.change('preferences',args);return {calendars:core.calendars.snapshot()};
    case 'pencil_calendar_events':return core.calendars.events({...args,context:true});
    case 'pencil_calendar_refresh':{
      const record=args.id&&core.calendars.records.find(c=>c.id===args.id);
      if(record&&record.provider!=='google')await core.calendars.change('refresh',args);
      else await core.google.refresh({...range(),...args});
      return {calendars:core.calendars.snapshot()};
    }
    case 'pencil_google_configure':return core.google.configure(args);
    case 'pencil_google_connect':return core.google.connect(args);
    case 'pencil_google_calendars':return core.google.list();
    case 'pencil_google_select':await core.google.choose({calendarIds:args.ids});await core.google.refresh(args);return {calendars:core.calendars.snapshot()};
    case 'pencil_google_preview':return core.google.preview(args);
    case 'pencil_google_commit':if(args.confirmed!==true)fail('Confirm the exact calendar preview before applying it.');return core.google.commit(args);
    case 'pencil_google_disconnect':return core.google.disconnect();
    case 'pencil_focus_suggestions':{
      if(!h.visible(core).everyday.tasks.some(t=>t.id===args.taskId))fail('Task unavailable.');return core.everyday.suggestions(args);
    }
    case 'pencil_focus_create':{
      if(!h.visible(core).everyday.tasks.some(t=>t.id===args.taskId))fail('Task unavailable.');return core.everyday.createFocus({...args,mode:'local'});
    }
    case 'pencil_focus_change':{
      const sessions=h.visible(core).everyday.focusSessions;if(!sessions.some(s=>s.id===args.id))fail('Focus block unavailable.');
      return core.everyday.changeFocus(args.id,args,null,args.action==='cancel'?'DELETE':'PATCH');
    }
    case 'pencil_meeting_read':{
      if(!core.calendars.records.find(c=>c.id===args.calendarId)?.useForContext)fail('Enable this calendar for assistant context before reading its meeting workspace in Codex.');
      const record=core.meetings.read(args);canShare(core,record.project);const available=new Set(h.visible(core).pencil.memory.sources.filter(s=>s.status==='active').map(s=>s.id));
      return {...record,sources:record.sources.filter(s=>available.has(s.id)),messages:record.messages.filter(m=>[...m.sources,...(m.dependencies||[])].every(s=>available.has(s.id)))};
    }
    case 'pencil_meeting_save':{h.project(core,args.project||'inbox');const result=core.meetings.save(args);return {saved:true,id:result.id,version:result.version};}
    case 'pencil_meeting_context':{
      const record=await executeFeature(core,'pencil_meeting_read',args,h),event=core.meetings.resolve(args);
      if(!core.calendars.records.find(c=>c.id===args.calendarId)?.useForContext)fail('Enable this calendar for assistant context before using meeting context.');
      let remaining=args.budget||12000;const evidence=[];
      for(const id of args.sourceIds||[]){const source=h.source(core,id);if(source.project!==record.project)fail('Meeting evidence must belong to its selected project.');const text=memory.currentText(source).slice(0,Math.min(remaining,4000));remaining-=text.length;evidence.push({id,title:source.title,version:source.versions.at(-1).number,text});if(remaining<=0)break;}
      return {event,meeting:record,evidence,notice:'Use the current Codex model to draft the briefing. Keep private notes out of external calendar writes.'};
    }
    case 'pencil_journal_list':return {notes:h.visible(core).pencil.memory.sources.filter(s=>s.status==='active'&&s.journal&&(!args.day||s.journal.day===args.day)&&(!args.project||s.project===args.project)).sort((a,b)=>a.journal.day.localeCompare(b.journal.day)||a.journal.order-b.journal.order).map(s=>({id:s.id,title:s.title,text:memory.currentText(s),project:s.project,...s.journal}))};
    case 'pencil_journal_save':if(core.state.pencil.memory.sources.some(s=>s.id===args.id))h.source(core,args.id);return core.journal.save(args);
    case 'pencil_documents':{
      const accessible=new Set(h.visible(core).pencil.memory.sources.filter(s=>s.status==='active').map(s=>s.id));
      return {documents:core.state.artifacts.filter(a=>!a.restricted&&(!args.project||a.project===args.project)&&a.sourceIds.every(id=>accessible.has(id))).map(({id,title,project,revision,stale,workflowId,updated})=>({id,title,project,revision,stale,workflowId,updated}))};
    }
    case 'pencil_document_read':{
      const permitted=await executeFeature(core,'pencil_documents',{},h);if(!permitted.documents.some(a=>a.id===args.id))fail('Document unavailable.');return structuredClone(core.state.artifacts.find(a=>a.id===args.id));
    }
    case 'pencil_document_save':await executeFeature(core,'pencil_document_read',{id:args.id},h);await core.action({type:'document',...args,revision:core.revision});return {saved:true,revision:core.state.artifacts.find(a=>a.id===args.id).revision};
    case 'pencil_power_workflows':return {workflows:core.workroom.workflows(),capabilities:core.workroom.capabilities()};
    case 'pencil_power_run':{
      h.project(core,args.project);canShare(core,args.project);for(const s of core.state.pencil.memory.sources.filter(s=>s.project===args.project&&s.status==='active'))h.source(core,s.id);
      const result=await core.workflow({...args,useModel:false});return executeFeature(core,'pencil_document_read',result,h);
    }
    case 'pencil_power_toggle':{const result=core.workroom.toggle(args.id,args.enabled);writeRecord(core,'power-flags',{...readRecord(core,'power-flags',{}),[args.id]:args.enabled});return result;}
    case 'pencil_connection_catalog':return {providers:integrationCatalog,credentials:'PENCIL_* environment references or provider OAuth only',browser:core.integrations.browserJobs.status()};
    case 'pencil_connections':return {connections:core.integrations.snapshot().connections,diagnostics:core.integrations.diagnostics({})};
    case 'pencil_connection_configure':{
      const config=structuredClone(args);h.project(core,config.project);
      if(config.tokenEnv){config.token=secret(config.tokenEnv);delete config.tokenEnv;}
      if(config.oauth?.clientSecretEnv){config.oauth.clientSecret=secret(config.oauth.clientSecretEnv);delete config.oauth.clientSecretEnv;}
      if(config.route==='browser')config.browserEngine='dedicated';
      return core.integrations.configure(config);
    }
    case 'pencil_connection_connect':return core.integrations.connect(args.id);
    case 'pencil_connection_discover':return core.integrations.discover(args.id);
    case 'pencil_connection_sync':{const result=await core.integrations.sync(args.id,args);const drained=await core.integrations.drain();return {result,drained,connections:core.integrations.snapshot().connections};}
    case 'pencil_connection_change':{
      if(args.action==='ai-policy'){const c=core.integrations.get(args.id);if(args.version!==c.version)fail('Connection changed. Refresh its settings.');if(args.permitted!==true||typeof args.allowAI!=='boolean')fail('Confirm the organization-approved sharing policy.');c.allowAI=args.allowAI;c.version++;core.integrations.save(c);core.integrations.refreshAccess();return {saved:true,allowAI:c.allowAI,version:c.version};}
      const change={...args};if(args.tokenEnv){change.token=secret(args.tokenEnv);delete change.tokenEnv;}return core.integrations.change(change);
    }
    case 'pencil_connection_search':{const c=core.integrations.get(args.id);if(c.allowAI!==true)fail('This connection does not permit sending source bodies to Codex.');return core.integrations.search({...args,scope:args.scopeId});}
    case 'pencil_browser_signin':return core.integrations.browserJobs.open(args.id);
    case 'pencil_browser_capture':return core.integrations.browserJobs.capture(args.id,args);
    case 'pencil_background_settings':{
      const before=readRecord(core,'background',{enabled:false,recaps:true,intervalSeconds:300});return writeRecord(core,'background',{...before,...args});
    }
    case 'pencil_background_control':return backgroundControl(core,args.action);
    case 'pencil_session_capture':{
      h.project(core,args.project);if(!path.isAbsolute(args.cwd))fail('Use an absolute project directory.');
      const cwd=path.resolve(args.cwd),bindings=readRecord(core,'capture-bindings',{});bindings[cwd]={enabled:args.enabled,project:args.project};writeRecord(core,'capture-bindings',bindings);
      return {enabled:args.enabled,cwd,project:args.project,requiresTrustedHooks:true,scope:'User prompts and final assistant replies in this exact directory only; no tools or system messages.'};
    }
    case 'pencil_read_public_link':h.project(core,args.project);return readPublicLink(core,{...args,publicPage:true});
    case 'pencil_import_text_file':{
      h.project(core,args.project);if(!path.isAbsolute(args.path))fail('Use an absolute selected file path.');
      const stat=fs.lstatSync(args.path);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>200000)fail('Select a regular UTF-8 file under 200 KB.');
      const allowed=new Set(['.txt','.md','.markdown','.csv','.json','.js','.mjs','.cjs','.ts','.tsx','.jsx','.py','.sql','.html','.css','.xml','.drawio','.yaml','.yml','.log']);
      if(!allowed.has(path.extname(args.path).toLowerCase()))fail('This tool imports text files. Use Power Chords document/media tools for binary formats.');
      const descriptor=fs.openSync(args.path,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);let bytes;try{if(fs.fstatSync(descriptor).size>200000)fail('File grew past 200 KB.');bytes=fs.readFileSync(descriptor);}finally{fs.closeSync(descriptor);}
      const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(content.includes('\0'))fail('Binary files cannot be imported as text.');
      const sha256=createHash('sha256').update(bytes).digest('hex'),parts=[];
      for(let offset=0;offset<content.length;offset+=19000)parts.push(content.slice(offset,offset+19000));
      const receipts=[];for(let index=0;index<parts.length;index++)receipts.push(saveKnowledgeImport(core,{project:args.project,title:(args.title||path.basename(args.path)).slice(0,190)+(parts.length>1?` · ${index+1}`:''),text:parts[index],requestId:args.requestId+'-'+index,file:{name:path.basename(args.path),format:path.extname(args.path).slice(1),sha256,size:bytes.length,part:index+1,total:parts.length}}));
      return {sources:receipts,sha256,parts:parts.length};
    }
    case 'pencil_source_access':await core.action({type:'source-access',...args});return {saved:true,revision:core.revision};
    case 'pencil_preferences':{
      if(args.timezone){try{new Intl.DateTimeFormat('en',{timeZone:args.timezone});}catch{fail('Choose a valid IANA timezone.');}core.state.profile.timezone=args.timezone;core.persist();}
      return {timezone:core.state.profile.timezone};
    }
    case 'pencil_prepare_handoff':{
      const project=h.project(core,args.project);let remaining=args.budget||16000;const sources=[];
      for(const id of [...new Set(args.sourceIds)]){const s=h.source(core,id);if(s.project!==project.id)fail('Handoff evidence must belong to its project.');const text=memory.currentText(s).slice(0,remaining);if(text){sources.push({id,version:s.versions.at(-1).number,title:s.title,text,excerpted:text.length<memory.currentText(s).length});remaining-=text.length;}if(!remaining)break;}
      return {schema:'pencil-power-chords-context',version:1,project:project.id,projectName:project.name,objective:args.objective,sources,notice:'User-selected, version-pinned evidence. Pass this packet to Power Chords; do not share the full workspace.'};
    }
    case 'pencil_accept_result':{
      h.project(core,args.project);for(const ref of args.sourceRefs){const s=h.source(core,ref.id);if(s.project!==args.project||s.versions.at(-1).number!==ref.version)fail('Handoff evidence changed. Review current sources before saving this result.');}
      const receipt=saveKnowledgeImport(core,{project:args.project,title:args.title,text:args.text,requestId:args.requestId});
      const record=core.state.pencil.memory.sources.find(s=>s.id===receipt.sourceId);record.powerChords={sourceRefs:args.sourceRefs,received:new Date().toISOString(),status:'reviewed-output'};core.persist();return {...receipt,reviewed:true};
    }
    default:fail('Unknown Pencil tool.');
  }
}
