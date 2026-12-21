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
export async function packs(dir,{codexLauncher}={}){
 await mkdir(dir,{recursive:true});
 for(const c of catalog){
  const dest=join(dir,c.invocation);
  const from=c.id?'capabilities/'+c.slug:c.key==='prism'?'skills/prism':'workflows/'+c.slug;
  await cp(join(root,from),dest,{recursive:true,filter:f=>!f.endsWith('test.mjs')});
  let instructions=await read(from+'/SKILL.md');
  if(c.key==='prism'){
   instructions=instructions.replace(/The launch shortcut is [^\n]+/,'The primary GUI is [Decision brief](Workspace.html). For a specific request to study, practise or open the full workbook, offer [the Prism workbook](Prism.html) instead. The GUI also includes a workbook button.');
  }
  const openTool='open_'+c.slug.replaceAll('-','_');
  const desktop=codexLauncher?' In Codex Desktop, if a URL is needed, run `node "'+codexLauncher+'" '+c.key+'` using the local shell. It returns a checked, loopback-only editor URL. Use that exact URL with open_in_codex (target type browser) or the in-app browser. Never navigate the in-app browser to a file URL. If the browser is unavailable, return the verified URL as a Markdown link.':'';
  const note='## Graphical workspace\n\nWhen invoked, offer [Open '+c.name+'](Workspace.html). For a UI or open request, show the editor in the host preview when supported. If the Power Chords MCP app is available, call `'+openTool+'` with no arguments. Use the returned preview link if supplied.'+desktop+' If neither the app nor preview is available, link to the installed Workspace.html beside this file. A preview link alone cannot verify inline rendering. Never claim an editor opened without confirmation. Keep form data local. Opening the editor does not start jobs or authorize actions.\n\n'+(agentGuidance[c.key]?'## Checks before delivery\n\n'+agentGuidance[c.key]+'\n\n':'');
  await writeFile(join(dest,'SKILL.md'),instructions.replace(/^(---[\s\S]*?\n---\n)/,(_,front)=>front+'\n'+note));
  await writeFile(join(dest,'Workspace.html'),bundle(c.key).html);
 }
}
if(process.argv[1]===import.meta.filename){
 const dir=resolve(root,'.local/gui');
 await buildGui(dir);
 if(process.argv.includes('--packs'))await packs(join(root,'.local/gui-packs'),process.argv.includes('--codex')?{codexLauncher:join(root,'scripts/gui-launch.mjs')}:{});
 console.log('Built '+catalog.length+' workspaces · '+revision);
}
