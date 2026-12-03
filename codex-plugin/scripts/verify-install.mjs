import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const marketplaceRoot=path.resolve(process.env.LAZO_VERIFY_MARKETPLACE_ROOT||root);
const marketplaceName=process.env.LAZO_VERIFY_MARKETPLACE_NAME||'lazo-local';
const cli=process.env.PENCIL_CODEX_CLI||(fs.existsSync('/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex')?'/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex':'codex');
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'lazo-plugins-verification-'));
for(const name of ['codex','pencil','power-chords'])fs.mkdirSync(path.join(temporary,name));
const env={...process.env,CODEX_HOME:path.join(temporary,'codex'),PENCIL_CODEX_DATA_DIR:path.join(temporary,'pencil'),POWER_CHORDS_CODEX_DATA_DIR:path.join(temporary,'power-chords')};
const command=args=>{const result=spawnSync(cli,args,{env,encoding:'utf8',timeout:30000});assert.equal(result.status,0,result.stderr||result.error?.message);return JSON.parse(result.stdout);};
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function files(directory,prefix=''){return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(directory,entry.name),prefix+entry.name+'/'):[prefix+entry.name]);}
const children=[];
function connect(server){
  const child=spawn(server.transport.command,server.transport.args,{cwd:server.transport.cwd,env,stdio:['pipe','pipe','pipe']});children.push(child);
  let buffer='',stderr='',sequence=0;const pending=new Map();
  child.stdout.on('data',chunk=>{buffer+=chunk;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);const reply=JSON.parse(line);pending.get(reply.id)?.(reply);pending.delete(reply.id);}});
  child.stderr.on('data',chunk=>stderr+=chunk);
  const request=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>reject(new Error('Installed server timed out: '+stderr)),20000);pending.set(id,value=>{clearTimeout(timer);resolve(value);});child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');});
  return {request,async call(name,args={}){const reply=await request('tools/call',{name,arguments:args});assert.equal(reply.result?.isError,false,reply.result?.content?.[0]?.text||JSON.stringify(reply.error));return reply.result.structuredContent;},async close(){child.stdin.end();await new Promise(resolve=>child.once('exit',resolve));assert.equal(child.exitCode,0);}};
}
try{
  assert.equal(command(['plugin','marketplace','add',marketplaceRoot,'--json']).marketplaceName,marketplaceName);
  const installed={};
  for(const name of ['pencil','power-chords']){
    installed[name]=command(['plugin','add',name+'@'+marketplaceName,'--json']);
    const source=path.join(root,'plugins',name);for(const file of files(source))assert.equal(hash(path.join(installed[name].installedPath,file)),hash(path.join(source,file)),name+'/'+file);
  }
  const listed=command(['plugin','list','--marketplace',marketplaceName,'--json']);assert.equal(listed.installed.length,2);assert.ok(listed.installed.every(p=>p.enabled));
  const servers=command(['mcp','list','--json']);assert.equal(servers.length,2);
  for(const server of servers){assert.equal(server.enabled,true);assert.equal(server.transport.args.some(arg=>arg.includes('${')),false);}
  const pencil=connect(servers.find(s=>s.name==='pencil')),pc=connect(servers.find(s=>s.name==='power_chords'));
  for(const client of [pencil,pc])assert.ok((await client.request('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'lazo-install-check',version:'1'}})).result.serverInfo.name);
  const pencilTools=(await pencil.request('tools/list')).result.tools,pcTools=(await pc.request('tools/list')).result.tools;assert.equal(pencilTools.length,64);assert.equal(pcTools.length,15);
  const status=await pencil.call('pencil_status');assert.equal(status.desktopRequired,false);assert.equal(status.counts.sources,0);
  assert.equal((await pc.call('power_chords_catalog')).capabilities.length,52);assert.equal((await pc.request('prompts/list')).result.prompts.length,52);
  const note=await pencil.call('pencil_capture',{text:'The fictional launch needs an explicit measured support baseline.',requestId:'installed-source'});
  const packet=await pencil.call('pencil_prepare_handoff',{project:'inbox',sourceIds:[note.sourceId],objective:'Prepare a launch brief.'});
  const prepared=await pc.call('power_chords_prepare',{id:'10',objective:packet.objective,contextPacket:packet,requestId:'installed-run'});
  await pc.call('power_chords_complete',{runId:prepared.run.id,text:'A reviewable draft: define the support baseline before the launch. Ownership remains unassigned.'});
  const output=await pc.call('power_chords_result_for_pencil',{runId:prepared.run.id});const {truncated,notice,...accept}=output;assert.equal((await pencil.call('pencil_accept_result',accept)).reviewed,true);
  await pencil.call('pencil_create_task',{title:'Verify fictional launch',requestId:'installed-task'});assert.equal((await pencil.call('pencil_tasks')).tasks.length,1);
  await pencil.call('pencil_daily_recap');const exported=await pencil.call('pencil_export');assert.equal((await pencil.call('pencil_import',{path:exported.path,action:'preview'})).summary.counts.tasks,1);
  const resource=(await pencil.request('resources/list')).result.resources[0];assert.match((await pencil.request('resources/read',{uri:resource.uri})).result.contents[0].text,/Memory graph/);
  await pencil.close();await pc.close();
  const report={verifiedAt:new Date().toISOString(),passed:true,plugins:[{name:'pencil',version:'0.2.0',tools:pencilTools.length},{name:'power-chords',version:'0.1.0',tools:pcTools.length,capabilities:52,prompts:52}],checks:{actualCodexMarketplaceInstall:true,bothPluginsEnabled:true,allInstalledFilesMatchSource:true,mcpHandshakes:true,selectedEvidenceHandoff:true,reviewedResultWriteBack:true,readablePencilExportValidated:true,uiResourceAvailable:true,desktopRequired:false,productionWorkspaceModified:false},limits:{activeProfileInstalled:false,liveProviderAccountsVerified:false,hookTrustGranted:false,actualHostWidgetRenderingVerified:false},scope:'Clean isolated Codex profile and fictional data. No public publication, account authorization or production desktop change.'};
  fs.writeFileSync(process.env.LAZO_VERIFY_EVIDENCE_PATH||path.join(root,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{for(const child of children)if(child.exitCode===null)child.kill();fs.rmSync(temporary,{recursive:true,force:true});}
