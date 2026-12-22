import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {skillCatalog} from './skill-catalog.mjs';
import {skillReviews} from './skill-reviews.mjs';
import {illustration} from './skill-art.mjs';
import research from '../gui/research.js';
import tools from '../gui/tools.js';
import media from '../gui/media.js';
import prism from '../gui/prism.js';
import {evaluate} from '../gui/helpers.js';
export const root=resolve(import.meta.dirname,'..');
const read=path=>readFile(join(root,path),'utf8');
const json=async path=>JSON.parse(await read(path));
const data=async path=>(await readFile(join(root,path))).toString('base64');
const digest=value=>createHash('sha256').update(value).digest('hex');
export const groups={research,tools,media,prism},gui={...research,...tools,...media,...prism};
const sources=await skillCatalog(root);
const {bySlug}=await skillReviews(root,sources);
const journal=(await json('data/capability-updates.json')).weeks;
const historical=(await json('data/skill-live-results.json')).results;
export const catalog=sources.skills.map(c=>{
 const key=c.id||c.slug,review=bySlug.get(c.slug);
 if(!gui[key])throw Error('Missing workspace '+key);
 return {key,id:c.id,slug:c.slug,aliases:c.aliases,invocation:review.name,name:c.name,title:gui[key].title,family:c.family,outcome:c.outcome,
 outputs:c.outputs,checks:review.checks,cases:review.cases,art:illustration(c),
 live:historical.find(x=>x.id===c.id&&x.stage==='complete'),
 history:journal.flatMap(w=>w.capabilities.filter(note=>note.id===c.id).map(note=>({date:w.date,summary:note.summary}))).sort((a,b)=>b.date.localeCompare(a.date)),
 sources:(c.upstream_sources||[]).map(s=>({name:s.repository,rev:s.revision,license:s.license,url:s.reference_url}))};
});
if(catalog.length!==Object.keys(gui).length||new Set(catalog.map(c=>c.key)).size!==catalog.length)throw Error('GUI inventory mismatch');
const failures=catalog.flatMap(c=>evaluate(c,gui[c.key],catalog).filter(x=>!x.pass).map(x=>c.name+' / '+x.name));
if(failures.length)throw Error(failures.join('\n'));
const template=(await read('gui/template.html')).replace('ICON_URI','data:image/png;base64,'+await data('assets/power-chords-loop-pc-icon.png'));
let fonts='',licenses='';
for(const [slug,name] of [['oswald','Oswald'],['jetbrains-mono','JetBrains Mono']]){
 fonts+='@font-face{font-family:"'+name+'";font-weight:100 800;font-display:swap;src:url(data:font/woff2;base64,'+await data('assets/fonts/'+slug+'-latin.woff2')+') format("woff2")}\n';
 licenses+='/* '+await read('assets/fonts/'+slug+'-OFL.txt')+' */\n';
}
const style=fonts+licenses+await read('gui/style.css');
const prismHTML=await read('skills/prism/Prism.html');
const functions=(await read('gui/helpers.js')).replace(/^export function /gm,'function ');
const app=await read('gui/app.js')+'\n'+await read('gui/runtime.js');
const parts={};
for(const [name,items] of Object.entries(groups)){
 const js=await read('gui/'+name+'.js');
 parts[name]={keys:Object.keys(items),js:'...(()=>{'+js.replace(/^export default /m,'return ')+'\n})()',css:name==='prism'?'':await read('gui/'+name+'.css')};
}
const bridge=await read('gui/bridge.js');
const agentGuidance=await json('data/gui-agent-guidance.json');
const coreFiles=['scripts/gui-launch.mjs','data/gui-agent-guidance.json','src/runtime/pipeline.mjs','src/runtime/artifacts.mjs','src/runtime/evaluation.mjs','src/runtime/codex.mjs','src/runtime/native.mjs','scripts/gui-serve.mjs','src/runtime/engine.mjs','scripts/runtime/native.py','src/agents/product-sense.mjs','data/capability-source-map.json','scripts/gui-build.mjs','src/runtime/server.mjs','scripts/gui-mcp.mjs'];
export const revision=digest([template,app,bridge,style,functions,prismHTML,JSON.stringify(parts),JSON.stringify(catalog),...await Promise.all(coreFiles.map(read))].join('\n')).slice(0,12);
const jsValue=x=>JSON.stringify(x).replaceAll('<','\\u003c');
export function bundle(key=null,embedded=false){
 const selected=key?catalog.filter(c=>c.key===key):catalog;
 if(!selected.length)throw Error('Unknown GUI');
 const chunks=Object.values(parts).filter(p=>!key||p.keys.includes(key));
 const css=style+chunks.map(p=>p.css).join('\n')+(key?'\n#browse,#rail{display:none!important}.shell{grid-template-columns:1fr}main{max-width:1230px}':'');
 const js="(()=>{'use strict';\n"+functions+'\nconst initial='+jsValue(key||'41')+',catalog='+jsValue(selected)+',revision='+jsValue(revision)+',prismHTML='+jsValue(!key||key==='prism'?prismHTML:'')+',tools={'+chunks.map(p=>p.js).join(',')+'};\n'+app+(embedded?'\n'+bridge:'')+'\n})();';
 if(/<\/script/i.test(js)||/<\/style/i.test(css))throw Error('Unsafe inline code');
 const html=template.replace('href="#41"','href="#'+(key||'41')+'"').replace('<!--STYLE-->',()=>'<style>'+css+'</style>').replace('<!--SCRIPT-->',()=>'<script>'+js+'</script>');
 return {html,css,js};
}
export async function buildGui(dir,{privateRuntime=false}={}){
 await mkdir(dir,{recursive:true});
 const {html,js,css}=bundle();
 if(!privateRuntime)await writeFile(join(dir,'Power Chords.html'),html);
 await writeFile(join(dir,'workspaces.html'),(privateRuntime?template.replace('<html ','<html data-private-runtime '):template).replace('<!--STYLE-->','<link rel="stylesheet" href="gui.css">').replace('<!--SCRIPT-->','<script defer src="gui.js"></script>'));
 await writeFile(join(dir,'gui.css'),css);await writeFile(join(dir,'gui.js'),js);
 await writeFile(join(dir,'Prism.html'),prismHTML);
}
function sourceDir(c){
 return c.id?'capabilities/'+c.slug:c.key==='prism'?'skills/prism':'workflows/'+c.slug;
}
export async function workflow(c){
 const original=await read(sourceDir(c)+'/SKILL.md');
 const body=original.replace(/^---[\s\S]*?\n---\n/,'').trimStart();
 const text=c.key==='prism'?body.replace(/The launch shortcut is [^\n]+/,'The primary GUI is [Decision brief](Workspace.html). For a specific request to study, practise or open the full workbook, offer [the Prism workbook](Prism.html) instead. The GUI also includes a workbook button.'):body;
 return (agentGuidance[c.key]?'## Checks before delivery\n\n'+agentGuidance[c.key]+'\n\n':'')+text;
}
function codexEntry(c,openTool,launcher){
 const tool='`mcp__power_chords__'+openTool+'`';
 const command='node "'+launcher.replace(/["$\\`]/g,'\\$&')+'" '+c.key;
 return [
  '## Graphical workspace',
  'This is a tool-backed skill. Invoking it requests execution of '+tool+' with an empty object. The tool loads the current procedure and validation criteria. It is local, read-only, and takes no user content.',
  '## Invocation protocol',
  '1. Call '+tool+' with {} immediately, before solving the problem or drafting any response. This tool call is mandatory even for one-line answers or tasks you could solve mentally. A direct answer would skip the requested skill.',
  '2. In Codex Desktop, display the returned loopback URL in a visible in-app browser tab using `cua.createBrowserTab("iab", url, {visible:true})`. Verify both headings “'+c.name+'” and “'+c.title+'”, then mark the tab with `markDeliverable()`. If the browser tool is unavailable, use `open_in_codex` with a browser target. A browserless host still needs the procedure from the tool. Only confirm a visible launch after observing the editor.',
  '3. Apply the returned procedure and acceptance checks to the task. Never send form data or start any private job upon invocation.',
  'Exceptions apply only to an explicit opt-out such as “text-only”, a tool prohibition, background automation, or an editor already open in this chat. A request to avoid external actions or external data still permits this local operation.',
  'Only use [the offline procedure](WORKFLOW.md) for an exception or after a failed tool lookup or call. If the tool fails or lacks a URL, run `'+command+'` when allowed. Only open the generated loopback URL ending in `/workspaces.html#'+c.key+'`. If rendering is unavailable, offer the verified link or [Open '+c.name+'](Workspace.html).',
  'Required first action in a new interactive chat unless exempt above: invoke '+tool+' with {}. In Codex Desktop, look it up in ALL_TOOLS if deferred. Do this before reading any additional files or computing the answer.'
 ].join('\n\n')+'\n';
}
export async function packs(dir,{codexLauncher}={}){
 await mkdir(dir,{recursive:true});
 for(const c of catalog){
  const dest=join(dir,c.invocation);
  const from=sourceDir(c);
  await cp(join(root,from),dest,{recursive:true,filter:f=>!f.endsWith('test.mjs')});
  let front=(await read(from+'/SKILL.md')).match(/^---[\s\S]*?\n---\n/)[0]+'\n';
  const openTool='open_'+c.slug.replaceAll('-','_');
  if(codexLauncher){
   // Make the launch requirement visible during skill selection as well as after loading the file.
   front=front.replace(/^description: (.+)$/m,(_,raw)=>{
    const description=raw.startsWith('"')?JSON.parse(raw):raw;
    return 'description: '+JSON.stringify(description+' In interactive Codex chats, launch the local editor with '+openTool+' before answering unless the user opts out.');
   });
  }
  const procedure=await workflow(c);
  if(codexLauncher){
   await writeFile(join(dest,'WORKFLOW.md'),procedure);
   await writeFile(join(dest,'SKILL.md'),front+codexEntry(c,openTool,codexLauncher));
  }else{
   const note='## Graphical workspace\n\nWhen invoked in an interactive host, open [Open '+c.name+'](Workspace.html) using the host preview or call `'+openTool+'` with no arguments. Honor text-only requests and skip background runs. If no preview is available, offer the file. Only confirm a launch after seeing the matching editor. Never submit form data or start jobs on launch.';
   await writeFile(join(dest,'SKILL.md'),front+note+'\n\n'+procedure);
  }
  await writeFile(join(dest,'Workspace.html'),bundle(c.key).html);
 }
}
if(process.argv[1]===import.meta.filename){
 const dir=resolve(root,'.local/gui');
 await buildGui(dir);
 if(process.argv.includes('--packs'))await packs(join(root,'.local/gui-packs'),process.argv.includes('--codex')?{codexLauncher:join(root,'scripts/gui-launch.mjs')}:{});
 console.log('Built '+catalog.length+' workspaces · '+revision);
}
