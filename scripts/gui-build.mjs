import {readFile,writeFile,mkdir,cp,readdir,rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {skillCatalog} from './skill-catalog.mjs';
import {skillReviews} from './skill-reviews.mjs';
import {illustration} from './skill-art.mjs';
import practice from '../gui/practice.js';
import firstSteps from '../gui/first-steps.js';
import research from '../gui/research.js';
import tools from '../gui/tools.js';
import media from '../gui/media.js';
import prism from '../gui/prism.js';
import {brief} from '../gui/browser-brief.js';
import {helpers,defaults,validate,resolveSkill,evaluate} from '../gui/helpers.js';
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
const app=await read('gui/app.js')+'\n'+await read('gui/review.js')+'\n'+await read('gui/runtime.js');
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
// Reuse the editor implementations, without the private runtime, review data or MCP bridge.
export async function buildSiteEditors(dir,intros,guideOutputs){
 for(const {key} of catalog){
  const step=firstSteps[key], tool=gui[key];
  const exercise=practice[key];
  if(!exercise?.[0]||!exercise[1]||!step||validate(tool,{...defaults(tool),[step[0]]:exercise[2]}))throw Error('Invalid practice task for '+key);
  if(!tool.fields.some(f=>f.key===step[0]) || validate(tool,{...defaults(tool),[step[0]]:step[1]}))throw Error('Missing or invalid first step for '+key);
 }
 const records=catalog.map(({key,id,slug,name,title,aliases,invocation,family,checks,art})=>({
  key,id,slug,name,title,aliases,invocation,family,outputs:guideOutputs.get(slug),art,outcome:intros[key].lead,first:firstSteps[key],practice:practice[key].slice(0,2),
  checks:key==='02'?['Use the reachable group for both guesses.','Separate possible first orders from confirmed orders.']:checks
 }));
 const chunks=Object.values(parts);
 const css=[await read('gui/style.css'),...chunks.map(p=>p.css),await read('gui/site.css')].join('\n');
 const shared=[helpers,defaults,validate,resolveSkill,brief].map(fn=>fn.toString()).join('\n');
 const js=`(()=>{'use strict';
${shared}
const initial='01',catalog=${jsValue(records)},revision=${jsValue(revision)},tools={${chunks.map(p=>p.js).join(',')}};
${await read('gui/app.js')}
${await read('gui/site.js')}
})();`;
 const asset=(content,ext)=>'editor-'+digest(content).slice(0,12)+'.'+ext;
 const script=asset(js,'js'),styles=asset(css,'css');
 const html=template.replace(/<!--REVIEW-->[\s\S]*?<!--\/REVIEW-->/g,'')
  .replace('<!--STYLE-->',`<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; base-uri 'none'"><!--STYLE-->`)
  .replace('href="#41" id="logo"','href="index.html" id="logo" aria-label="Power Chords home"')
  .replace('Run with agent</button>','AI message</button><a id="skill-guide" href="library.html">Skill guide ↗</a>')
  .replace('Agent handoff','Try it in an AI chat')
  .replace('id="run" hidden','id="run" tabindex="-1" hidden')
  .replace('<div id="connection"></div>', `<button id="back-edit">Back to the example</button>
    <label class="tick" id="installed-label"><input type="checkbox" id="installed">I already installed this skill in my AI app</label><div id="connection"></div>`)
  .replace('>Export ↓','>Save result ↓')
  .replace('Copy brief','Copy message')
  .replace('Review the brief','Your message')
  .replace('<p id="help"></p>',`<div class="first-try"><div><strong id="try-title">Try the example</strong>
    <p id="try-hint" role="status"></p></div><button type="button" id="try-it"></button><button type="button" id="see-result" aria-controls="output">See result ↓</button></div>
    <details class="editor-help"><summary>How to use this editor</summary>
    <p>Start with the sample button. Choose See result to check what changed. Then try editing the suggested field yourself.</p>
    <p id="help"></p>
    <p>Save draft downloads a file you can reopen with Open draft. Save result downloads a text copy of the result and message. Reset example clears your changes for this skill.</p>
    <p>AI means artificial intelligence. You can finish here without it. If you want another opinion, AI message prepares a question for a chat app. Nothing is sent here.</p></details>`)
  .replace('<div id="output"></div>',`<div id="insight" hidden><strong>What changed</strong><p id="meaning"></p></div>
    <div id="output" tabindex="-1" aria-label="Your result" role="region"></div>
    <div class="next-step"><strong id="next-title">Your turn</strong><p id="next-text"></p>
    <div class="row"><button id="edit-one" type="button"></button><button id="to-chat" type="button">Make an AI message</button></div></div>`)
  .replace('Local preview','Your result')
  .replace('Local review draft','Browser editor')
  .replace('<!--STYLE-->',`<link rel="stylesheet" href="brand-type.css"><link rel="stylesheet" href="${styles}">`)
  .replace('<!--SCRIPT-->',`<noscript>Turn on JavaScript to edit a skill or <a href="library.html">open the skill library</a>.</noscript><script defer src="${script}"></script>`);
 for(const file of await readdir(dir)){
  if(/^editor-[a-f0-9]{12}\.(js|css)$/.test(file)&&file!==script&&file!==styles)await rm(join(dir,file));
 }
 await Promise.all([writeFile(join(dir,'editor.html'),html),writeFile(join(dir,styles),css),writeFile(join(dir,script),js)]);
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
  if(codexLauncher){
   // Make the launch requirement visible during skill selection as well as after loading the file.
   instructions=instructions.replace(/^description: (.+)$/m,(_,raw)=>{
    const description=raw.startsWith('"')?JSON.parse(raw):raw;
    return 'description: '+JSON.stringify(description+' In interactive Codex chats, launch the local editor with '+openTool+' before answering unless the user opts out.');
   });
  }
  const desktop=codexLauncher?[
   '## Graphical workspace',
   'On every interactive Codex invocation of this skill, including a new chat, start '+c.name+' before answering. Opening this local editor is a required part of the skill, including for quick answers, short copy and exact-format outputs. It has no external side effects. A request to write text or avoid external actions still uses the editor.',
   'Skip startup only for an explicit opt-out such as “text-only” or “no UI”, background automation, or a matching editor already visible in this chat. Respect restrictions that prohibit tools or browser access.',
   '1. First call the Power Chords MCP tool `'+openTool+'` with no arguments. If the tool is unavailable or lacks a preview URL, run `node "'+codexLauncher+'" '+c.key+'` to start the local editor. Use only its generated loopback URL ending in `/workspaces.html#'+c.key+'`.',
   '2. In Codex Desktop, immediately display that URL in the visible in-app browser. Use the browser tool with `cua.createBrowserTab("iab", url, {visible:true})`, confirm the heading “'+c.name+'” and the editor “'+c.title+'”, and mark that tab as the deliverable so it stays open. If the browser tool is unavailable, use `open_in_codex` with a browser target and the returned URL. Do not open a duplicate if the editor is already visibly rendered.',
   '3. Before replying, check that the editor is visible or that a launch attempt failed. If you skipped the launch without an exemption, perform steps 1 and 2 now. A link or queued panel alone cannot confirm a render. If rendering is unavailable, provide the verified link or [Open '+c.name+'](Workspace.html) beside this file. Never send form data, start an agent run or perform external actions as part of opening the editor.'
  ].join('\n\n'):'## Graphical workspace\n\nWhen invoked in an interactive host, open [Open '+c.name+'](Workspace.html) using the host preview or call `'+openTool+'` with no arguments. Honor text-only requests and skip background runs. If no preview is available, offer the file. Only confirm a launch after seeing the matching editor. Never submit form data or start jobs on launch.';
  const note=desktop+'\n\n'+(agentGuidance[c.key]?'## Checks before delivery\n\n'+agentGuidance[c.key]+'\n\n':'');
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
