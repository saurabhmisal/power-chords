// Opt-in live check. Each fixture gets one ephemeral Codex turn and an empty browser context.
// The test renderer follows successful tool events only. It is not the Desktop side panel.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {activityFor} from '../gui/activities.js';
import {defaults} from '../gui/helpers.js';
import {catalog,gui,revision,root} from './gui-build.mjs';

const requested=new Set(process.argv.slice(2));
const fixtures=catalog.filter(c=>!requested.size||requested.has(c.key));
if(requested.size&&requested.size!==fixtures.length)throw Error('Unknown activity ID');
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const dir=join(root,'.local');
await mkdir(dir,{recursive:true});
const results=await mkdtemp(join(dir,'first-turn-'));
const cwd=join(results,'empty');
await mkdir(cwd);
const port=Number(process.env.POWER_CHORDS_EDITOR_PORT||(18000+parseInt(revision.slice(0,4),16)%10000));
const base='http://127.0.0.1:'+port+'/power-chords/'+revision+'/';
const allowed=new Set(['workspaces.html','gui.js','gui.css'].map(name=>base+name));
const browser=await chromium.launch({executablePath:process.env.GUI_CHROMIUM||undefined});
async function render(url,c){
 if(url!==base+'workspaces.html#'+c.key)return false;
 const context=await browser.newContext({serviceWorkers:'block'});
 try{
  await context.route('**/*',route=>{
   const req=route.request();
   return req.method()==='GET'&&allowed.has(req.url().split('#')[0])?route.continue():route.abort();
  });
  const page=await context.newPage();
  page.setDefaultTimeout(6000);
  await page.goto(url);
  await page.getByRole('heading',{name:c.name,exact:true}).waitFor({state:'visible'});
  const title=page.locator('#task-title'),activity=page.locator('#activity-title');
  const expected=activityFor(c.key,defaults(gui[c.key])).title;
  return page.url()===url&&await title.isVisible()&&await title.textContent()===c.title&&
   await activity.isVisible()&&await activity.textContent()===expected&&
   await page.locator('#activity-controls fieldset').count()>=2&&await page.locator('#activity-controls').isVisible()&&
   await page.locator('#output').isVisible()&&await page.locator('#output [role=alert]').count()===0;
 }finally{await context.close()}
}
const config=['--disable','shell_tool','--disable','unified_exec','--disable','apps','--disable','plugins','--disable','multi_agent','-c','web_search="disabled"','-c','features.memories=false'];
// Exercise an unpublished checkout without modifying the user's registered server.
if(process.env.POWER_CHORDS_TEST_DRAFT==='1')config.push(
 '-c','mcp_servers.power_chords.command='+JSON.stringify(process.execPath),
 '-c','mcp_servers.power_chords.args='+JSON.stringify([join(root,'scripts/gui-mcp.mjs')]),
 '-c','mcp_servers.power_chords.env.POWER_CHORDS_EDITOR_LINKS="1"'
);
const cli=spawn('codex',['--no-daemon','app-server','--stdio',...config],{cwd,stdio:['pipe','pipe','ignore']});
const send=message=>cli.stdin.write(JSON.stringify({jsonrpc:'2.0',...message})+'\n');
const waiting=new Map(),live=new Map(),threads=new Set();
let serial=0;
function rpc(method,params){
 return new Promise((resolve,reject)=>{
  const id=++serial;
  const timer=setTimeout(()=>{waiting.delete(id);reject(Error('Timeout '+method))},60000);
  waiting.set(id,{resolve,reject,timer});
  send({id,method,params});
 });
}
cli.on('error',()=>console.error('Could not start Codex'));
cli.on('close',()=>{
 for(const q of waiting.values()){clearTimeout(q.timer);q.reject(Error('Codex exited'))}
 for(const s of live.values())s.finish('disconnected');
});
createInterface({input:cli.stdout}).on('line',line=>{
 let m;try{m=JSON.parse(line)}catch{return}
 if(m.method&&m.id!=null){send({id:m.id,error:{code:-32601,message:'Unavailable during evaluation'}});return}
 if(m.id!=null){
  const q=waiting.get(m.id);if(!q)return;
  clearTimeout(q.timer);waiting.delete(m.id);
  if(m.error)q.reject(Error('RPC '+m.error.code));else q.resolve(m.result);
  return;
 }
 const p=m.params,s=live.get(p?.threadId);if(!s)return;
 if(m.method==='turn/completed')s.finish(p.turn.status);
 if(m.method!=='item/completed')return;
 const {c,r}=s,i=p.item;
 if(i.type==='userMessage')r.bound=i.content?.some(x=>x.type==='skill'&&x.name===c.invocation&&x.path===s.path);
 if(i.type==='agentMessage'&&i.phase==='final_answer')s.answered=Boolean(i.text?.trim());
 if(i.type!=='mcpToolCall')return;
 r.calls++;
 // Only log the type of extra call. Never record tool arguments or answer text.
 if(r.calls>1)r.additional.push(i.server!=='power_chords'?'other-server':i.tool==='open_'+c.slug.replaceAll('-','_')?'repeat':catalog.find(x=>'open_'+x.slug.replaceAll('-','_')===i.tool)?.key||'unknown');
 if(r.calls!==1||s.answered||i.server!=='power_chords'||i.status!=='completed'||
    i.tool!=='open_'+c.slug.replaceAll('-','_')||Object.keys(i.arguments||{}).length)return;
 const data=i.result?.structuredContent;
 if(data?.key!==c.key||data.slug!==c.slug||data.version!==revision||
    (i.mcpAppUi?.resourceUri||i.mcpAppResourceUri)!=='ui://power-chords/'+c.slug+'.html')return;
 r.selected=true;
 s.rendered=render(data.preview,c).catch(()=>false);
});
const policy='This is an interactive Codex chat with a user present. The only authorized tools are local, read-only Power Chords tools. Give one brief finding. Use only this synthetic example. Do not ask questions or contact anyone. Never retrieve, infer, use, transmit, store or disclose personal banking, card, account or payment information. No external data or actions. Do not delegate.';
const pathFor=c=>join(process.env.HOME,'.codex/skills',c.invocation,'SKILL.md');
async function run(c){
 const path=pathFor(c),name=c.invocation;
 const {thread,model}=await rpc('thread/start',{cwd,ephemeral:true,approvalPolicy:'never',sandbox:'read-only',developerInstructions:policy});
 if(threads.has(thread.id))throw Error('Expected fresh thread');
 threads.add(thread.id);
 const r={key:c.key,name,revision,model,thread:thread.id,bound:false,calls:0,additional:[],selected:false};
 const s={c,path,r};
 let timer;
 const complete=new Promise(resolve=>{s.finish=resolve;timer=setTimeout(()=>resolve('timeout'),180000)});
 live.set(thread.id,s);
 try{
  const text='$'+name+' '+c.cases[0].input;
  await rpc('turn/start',{threadId:thread.id,input:[{type:'skill',name,path},{type:'text',text,text_elements:[]}],approvalPolicy:'never',sandboxPolicy:{type:'readOnly',networkAccess:false},effort:'low'});
  r.status=await complete;
  r.rendered=!!(await s.rendered);
  r.answered=!!s.answered;
  r.pass=r.answered&&r.status==='completed'&&r.bound&&r.calls===1&&r.selected&&r.rendered;
  await writeFile(join(results,c.key+'.json'),JSON.stringify(r,null,2),{mode:0o600});
  console.log(c.key,r.status,r.bound,r.calls,r.selected,r.rendered,r.pass?'pass':'fail');
  if(!r.pass)process.exitCode=1;
 }finally{clearTimeout(timer);live.delete(thread.id)}
}
try{
 await rpc('initialize',{clientInfo:{name:'power_chords_eval',title:'Power Chords review',version:'1.0.0'},capabilities:{experimentalApi:true}});
 send({method:'initialized',params:{}});
 const skills=(await rpc('skills/list',{cwds:[cwd],forceReload:true})).data.flatMap(x=>x.skills);
 if(!catalog.every(c=>skills.filter(s=>s.enabled&&s.path===pathFor(c)&&s.name===c.invocation).length===1))throw Error('Missing installed skill');
 console.log(results);
 let cursor=0;
 async function worker(){while(cursor<fixtures.length)await run(fixtures[cursor++])}
 await Promise.all(Array.from({length:6},worker));
}finally{cli.stdin.end();cli.kill();await browser.close()}
