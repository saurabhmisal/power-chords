import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {openWorkspace,workspaceDirectory} from './workspace.mjs';
import {readRecord,writeRecord,privateDirectory} from './records.mjs';

export function drainCaptureInbox(core){
  const directory=privateDirectory(core,'capture-inbox'),files=fs.readdirSync(directory).filter(f=>/^[a-f0-9]{64}\.json$/.test(f)).sort();let imported=0;
  for(const file of files.slice(0,500)){
    const location=path.join(directory,file),stat=fs.lstatSync(location);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>100000)continue;
    let event;try{event=JSON.parse(core.codec.open(fs.readFileSync(location,'utf8')));}catch{continue;}
    const binding=readRecord(core,'capture-bindings',{})[event.cwd];
    if(!binding?.enabled||binding.project!==event.project){fs.rmSync(location);continue;}
    if(!['user','assistant'].includes(event.role)||typeof event.text!=='string'||!event.text.trim()||event.text.length>20000||!core.state.pencil.projects.some(p=>p.id===event.project&&!p.restricted)||typeof event.sessionId!=='string'||typeof event.turnId!=='string'||!Number.isFinite(Date.parse(event.created)))continue;
    const key='hook-'+createHash('sha256').update(event.sessionId+'\0'+event.turnId+'\0'+event.role).digest('hex');
    const previous=core.state.pencil.messages.find(m=>m.hookKey===key);
    if(!previous){core.state.pencil.messages.push({id:randomUUID(),role:event.role,text:event.text,project:event.project,created:event.created,conversationId:'codex-'+createHash('sha256').update(event.sessionId).digest('hex').slice(0,32),sourceRefs:[],hookKey:key});core.persist();imported++;}
    fs.rmSync(location);
  }
  return {imported,pending:Math.max(0,files.length-500)};
}
export function createService(directory=workspaceDirectory(),options={}){
  let core,queue=Promise.resolve(),closed=false;
  const get=()=>{
    if(closed)throw new Error('Pencil service is closed.');
    if(core){const row=core.database.prepare('SELECT revision FROM workspace WHERE id=1').get();if(row?.revision!==core.revision){core.close();core=null;}}
    core ||= openWorkspace(directory,options);return core;
  };
  return {run(operation){const pending=queue.then(async()=>{const workspace=get();drainCaptureInbox(workspace);return operation(workspace);});queue=pending.catch(()=>{});return pending;},async close(){closed=true;await queue;if(core){core.close();core=null;}}};
}
export async function backgroundTick(core){
  const settings=readRecord(core,'background',{enabled:false,recaps:true,intervalSeconds:300});
  const captures=drainCaptureInbox(core);if(!settings.enabled)return {enabled:false,captures};
  await core.integrations.tick();
  const recaps=settings.recaps?core.continuity.catchUp({limit:31}):{created:0};
  const result={enabled:true,captures,recaps,at:new Date().toISOString()};writeRecord(core,'background-last-run',result);return result;
}
