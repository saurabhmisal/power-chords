import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {native} from './native.mjs';
import {graphSvg,dashboardHtml,invoiceModel,invoiceHtml,boxStl} from './upstream/artifacts.mjs';
import {KnowledgeBase} from './upstream/reversereel.mjs';
import {Workroom} from './upstream/workroom.mjs';
import {DatabaseSync} from 'node:sqlite';
import {verifySources} from './store.mjs';

const guides=JSON.parse(fs.readFileSync(new URL('./data/capability-guides.json',import.meta.url)));
const editorial=fs.readFileSync(new URL('./editorial-policy.md',import.meta.url),'utf8');
const require=createRequire(import.meta.url),judgement=require('./upstream/judgement/index.cjs');
const byId=new Map(guides.capabilities.map(c=>[c.id,c]));
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const brief=run=>({id:run.id,capabilityId:run.capabilityId,title:run.title,status:run.status,created:run.created,artifacts:run.artifacts});
export function catalog(store,args={}){const flags=store.read('capability-flags')||{};return guides.capabilities.filter(c=>(!args.family||c.family===args.family)&&(!args.query||JSON.stringify([c.name,c.slug,c.outcome]).toLowerCase().includes(args.query.toLowerCase()))&&(!args.enabledOnly||flags[c.id]!==false)).map(c=>({id:c.id,name:c.name,slug:c.slug,family:c.family,outcome:c.outcome,enabled:flags[c.id]!==false,execution:'Current Codex host executes this guide; native tools are available separately when installed',sourceRevision:'2c8b72088f5aaf50f720471a15db9d9ef0857fb2'}));}
function capability(store,id,{execution=false}={}){const guide=byId.get(id);if(!guide)throw new Error('Unknown stable capability ID.');if(execution&&(store.read('capability-flags')||{})[id]===false)throw new Error('This capability is disabled.');return guide;}
export async function execute(store,name,args){
  switch(name){
    case 'power_chords_status':{
      let health;try{health=(await native(store,'health')).result;}catch(error){health={available:false,reason:error.message};}
      return {version:'0.1.0',capabilities:52,source:verifySources(),workspace:store.directory,desktopRequired:false,pencilRequired:false,health,storage:'AES-256-GCM with an owner-only local key file',notice:'The active Codex model supplies reasoning. No second model is started. Optional local-model processing requires explicit download permission.'};
    }
    case 'power_chords_catalog':return {capabilities:catalog(store,args)};
    case 'power_chords_guide':return {guide:capability(store,args.id),editorialPolicy:editorial,notice:'Preserve permissions and provenance. Source references are not installed executable adapters.'};
    case 'power_chords_toggle':capability(store,args.id);store.save('capability-flags','settings',{...(store.read('capability-flags')||{}),[args.id]:args.enabled});return {id:args.id,enabled:args.enabled};
    case 'power_chords_prepare':{
      const guide=capability(store,args.id,{execution:true});
      const packet=args.contextPacket;if(packet&&new Set(packet.sources.map(s=>s.id)).size!==packet.sources.length)throw new Error('Select each Pencil source only once.');
      if(packet&&packet.sources.reduce((sum,s)=>sum+s.text.length,0)>20000)throw new Error('The selected Pencil packet exceeds 20,000 characters.');
      const fingerprint=hash(args),key='request-'+hash(args.requestId),prior=store.read(key);
      if(prior){if(prior.fingerprint!==fingerprint)throw new Error('This requestId belongs to a different run.');return {run:brief(store.read(prior.runId)),reused:true,guide};}
      const run={id:randomUUID(),capabilityId:args.id,title:args.title||guide.name,objective:args.objective,context:args.context||'',contextPacket:packet||null,status:'awaiting-host-execution',created:new Date().toISOString(),artifacts:[]};
      store.save(run.id,'run',run);store.save(key,'request',{runId:run.id,fingerprint});
      return {run:brief(run),guide,objective:args.objective,context:args.context||'',contextPacket:packet,editorialPolicy:editorial,instructions:'Execute the requested guide using authorized tools in the current Codex conversation. Record what actually ran. Native tool receipts are verified within this plugin; host-reported receipts are not independent verification. Do not run upstream repository code merely because it is referenced. Complete the run only after producing the requested output.'};
    }
    case 'power_chords_complete':{
      const run=store.read(args.runId);if(!run?.capabilityId)throw new Error('Prepared run unavailable.');capability(store,run.capabilityId,{execution:true});
      const fingerprint=hash([args.text,args.files||[],args.receipts||[]]);
      if(run.status==='completed'){if(run.completionFingerprint!==fingerprint)throw new Error('This run already completed with different output.');return {run:brief(run),reused:true};}
      const artifacts=[store.artifact(run.id,'result.md',args.text)];for(const file of args.files||[])artifacts.push(store.artifact(run.id,file.name,file.text,file.mimeType||'text/plain'));
      Object.assign(run,{status:'completed',text:args.text,artifacts,receipts:(args.receipts||[]).map(r=>({...r,verification:'host-reported'})),completed:new Date().toISOString(),completionFingerprint:fingerprint});store.save(run.id,'run',run);return {run:brief(run),receipts:run.receipts};
    }
    case 'power_chords_runs':return {runs:[...store.list('run',args.limit||30).map(brief),...store.list('native-run',args.limit||30)].slice(0,args.limit||30)};
    case 'power_chords_native':return native(store,args.operation,args.data,args.files,{allowModelDownload:args.allowModelDownload});
    case 'power_chords_render':{
      let content,name,mimeType;
      if(args.kind==='graph'){content=graphSvg(args.data,args.title);name='graph.svg';mimeType='image/svg+xml';}
      else if(args.kind==='dashboard'){content=dashboardHtml({...args.data,title:args.title||args.data.title||'Power Chords dashboard'});name='dashboard.html';mimeType='text/html';}
      else if(args.kind==='invoice'){content=invoiceHtml(invoiceModel(args.data));name='invoice.html';mimeType='text/html';}
      else{content=boxStl(args.data);name='model.stl';mimeType='model/stl';}
      const runId=randomUUID(),artifact=store.artifact(runId,name,content,mimeType),receipt={id:runId,operation:args.kind,completed:true,engine:'Power Chords deterministic renderer',artifacts:[artifact],at:new Date().toISOString()};store.save(runId,'native-run',receipt);return {artifact,receipt};
    }
    case 'power_chords_artifact':return store.export(args.id);
    case 'power_chords_workflow':{
      const parent=path.join(store.directory,'processing');if(fs.lstatSync(parent,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe processing directory.');fs.mkdirSync(parent,{recursive:true,mode:0o700});const temp=fs.mkdtempSync(path.join(parent,'workroom-')),db=new DatabaseSync(':memory:');
      try{
        const workroom=new Workroom({db:{db,packages:()=>[],audit:()=>{}},storageDir:temp,userId:'codex'});
        const flags=store.read('capability-flags')||{};for(const c of workroom.capabilities())if(c.status==='native_assistive'&&flags[c.id]===false)workroom.toggle(c.id,false);
        if(args.action==='list')return {workflows:workroom.workflows()};
        if(!args.workflowId)throw new Error('Choose a native workflow.');
        const context=args.contextPacket?args.contextPacket.sources.map(s=>`[${s.id} v${s.version}] ${s.title}\n${s.text}`).join('\n\n'):args.context;
        const generated=await workroom.run({workflowId:args.workflowId,title:args.title,objective:args.objective,context});
        const artifact=store.artifact(generated.id,'workroom.md',generated.content),run={id:generated.id,capabilityId:({'discovery-to-prd':'10','integration-readiness':'15','product-decision':'13','launch-readiness':'20'}[args.workflowId]),title:generated.title,status:'completed',created:new Date().toISOString(),completed:new Date().toISOString(),text:generated.content,contextPacket:args.contextPacket||null,artifacts:[artifact],receipts:[{engine:'Power Chords Workroom',verification:'native',completed:true}]};store.save(run.id,'run',run);return {run:brief(run),receipt:run.receipts[0]};
      }finally{db.close();fs.rmSync(temp,{recursive:true,force:true});}
    }
    case 'power_chords_result_for_pencil':{
      const run=store.read(args.runId);if(run?.status!=='completed')throw new Error('Complete and review this run first.');if(!run.contextPacket)throw new Error('This run did not receive a Pencil context packet.');
      return {project:run.contextPacket.project,title:run.title,text:run.text.slice(0,20000),truncated:run.text.length>20000,sourceRefs:run.contextPacket.sources.map(({id,version})=>({id,version})),requestId:'power-chords-'+run.id,notice:'Use pencil_accept_result only after user review; Pencil rechecks the original source versions.'};
    }
    case 'power_chords_judgement':return judgement.prepareQuestion(args.question,{context:args.context||''});
    case 'power_chords_reversereel':{
      if(/^https?:/i.test(args.source)&&args.networkApproved!==true)throw new Error('Public media downloads require explicit network approval.');
      if(!/^https?:/i.test(args.source)&&(!path.isAbsolute(args.source)||!fs.lstatSync(args.source).isFile()||fs.lstatSync(args.source).isSymbolicLink()))throw new Error('Select a regular local media file using an absolute path.');
      if(args.transcriptPath&&(!path.isAbsolute(args.transcriptPath)||!fs.lstatSync(args.transcriptPath).isFile()||fs.lstatSync(args.transcriptPath).isSymbolicLink()))throw new Error('Select a regular transcript using an absolute path.');
      const parent=path.join(store.directory,'processing');if(fs.lstatSync(parent,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe processing directory.');fs.mkdirSync(parent,{recursive:true,mode:0o700});const temp=fs.mkdtempSync(path.join(parent,'reel-'));let kb;
      try{
        kb=new KnowledgeBase(temp);const result=await kb.ingest({...args,transcript:args.transcriptPath,stt:args.allowModelDownload?'auto':'none'});
        const artifact=store.artifact(result.id,'reversereel.md',result.markdown),note={id:result.id,title:result.title,source:result.source,text:result.markdown,tags:result.tags,artifact,created:new Date().toISOString(),method:result.transcript_method};store.save('knowledge-'+result.id,'knowledge',note);return {id:note.id,title:note.title,source:note.source,artifact,method:note.method,segments:result.transcript_segments};
      }finally{kb?.close();fs.rmSync(temp,{recursive:true,force:true});}
    }
    case 'power_chords_knowledge_search':{
      const terms=[...new Set(args.query.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[])];return {matches:store.list('knowledge',1000).map(note=>({...note,score:terms.filter(term=>note.text.toLowerCase().includes(term)).length})).filter(n=>n.score>0).sort((a,b)=>b.score-a.score).slice(0,args.limit||10).map(({id,title,source,text,artifact,score})=>({id,title,source,excerpt:text.slice(0,1800),artifact,score}))};
    }
    default:throw new Error('Unknown Power Chords tool.');
  }
}
export const capabilityGuides=guides.capabilities;
