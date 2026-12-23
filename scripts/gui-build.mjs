import {readFile,writeFile,mkdir,cp,readdir,rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {desktopIntro,portableDesktopSection} from './desktop-launch.mjs';
import {skillCatalog} from './skill-catalog.mjs';
import {skillReviews} from './skill-reviews.mjs';
import {illustration} from './skill-art.mjs';
import practice from '../gui/practice.js';
import firstSteps from '../gui/first-steps.js';
import {lessons} from '../gui/lessons.js';
import {activityFor} from '../gui/activities.js';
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
const introductions=await json('data/skill-intros.json');
const historical=(await json('data/skill-live-results.json')).results;
export const catalog=sources.skills.map(c=>{
 const key=c.id||c.slug,review=bySlug.get(c.slug);
 if(!gui[key]||!lessons[key])throw Error('Missing workspace '+key);
 return {key,lesson:lessons[key],id:c.id,slug:c.slug,aliases:c.aliases,invocation:review.name,name:c.name,title:gui[key].title,family:c.family,outcome:c.outcome,summary:introductions[key].lead,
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
for(const [slug,name] of [['oswald','Oswald'],['jetbrains-mono','JetBrains Mono'],['work-sans','Work Sans']]){
 fonts+='@font-face{font-family:"'+name+'";font-weight:100 800;font-display:swap;src:url(data:font/woff2;base64,'+await data('assets/fonts/'+slug+'-latin.woff2')+') format("woff2")}\n';
 licenses+='/* '+await read('assets/fonts/'+slug+'-OFL.txt')+' */\n';
}
const baseStyles=await read('gui/style.css')+await read('gui/activity.css');
const style=fonts+licenses+baseStyles;
const prismHTML=await read('skills/prism/Prism.html');
const functions=(await read('gui/helpers.js')).replace(/^export function /gm,'function ');
const sharedApp='const lessons=Object.fromEntries(catalog.map(x=>[x.key,x.lesson]));\n'+activityFor.toString()+'\n'+await read('gui/app.js')+'\n'+await read('gui/activity-view.js')+'\n'+await read('gui/lesson-view.js');
const app=sharedApp+'\n'+await read('gui/review.js')+'\n'+await read('gui/runtime.js');
const parts={};
for(const [name,items] of Object.entries(groups)){
 const js=await read('gui/'+name+'.js');
 parts[name]={keys:Object.keys(items),js:'...(()=>{'+js.replace(/^export default /m,'return ')+'\n})()',css:name==='prism'?'':await read('gui/'+name+'.css')};
}
const bridge=await read('gui/bridge.js');
const agentGuidance=await json('data/gui-agent-guidance.json');
const coreFiles=['scripts/desktop-launch.mjs','scripts/gui-launch.mjs','data/gui-agent-guidance.json','src/runtime/pipeline.mjs','src/runtime/artifacts.mjs','src/runtime/evaluation.mjs','src/runtime/codex.mjs','src/runtime/native.mjs','scripts/gui-serve.mjs','src/runtime/engine.mjs','scripts/runtime/native.py','src/agents/product-sense.mjs','data/capability-source-map.json','scripts/gui-build.mjs','src/runtime/server.mjs','scripts/gui-mcp.mjs'];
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
export async function workflow(c,{portable=false}={}){
 const original=await read(sourceDir(c)+'/SKILL.md');
 // Dedicated launchers already supply their own local fallback. Never re-invoke a tool from its response.
 const source=portable?original:original.replace(portableDesktopSection(c.slug),'');
 const body=source.replace(/^---[\s\S]*?\n---\n/,'').trimStart();
 const text=c.key==='prism'?body.replace(/The launch shortcut is [^\n]+/,'The primary GUI is [Decision brief](Workspace.html). For a specific request to study, practise or open the full workbook, offer [the Prism workbook](Prism.html) instead. The GUI also includes a workbook button.'):body;
 return (agentGuidance[c.key]?'## Checks before delivery\n\n'+agentGuidance[c.key]+'\n\n':'')+text;
}
// Codex requires the initial browser call to stand alone. Select the browser first,
// then keep creation, heading checks and retention in a single browser call.
export function codexPreviewSteps(c){
 const tab='editor_'+c.key.replaceAll('-','_');
 const heading=name=>'await '+tab+'.playwright.getByRole("heading", {name:'+JSON.stringify(name)+', exact:true}).waitFor({state:"visible", timeoutMs:5000});';
 return [
  'In Codex Desktop, show the interactive '+c.title+' as a user-facing deliverable in the current chat. Use `mcp__codex_app__open_in_codex` with the following target, replacing PREVIEW_URL with this skill’s exact returned loopback preview URL.',
  '```json',
  JSON.stringify({placement:'right',target:{type:'browser',url:'PREVIEW_URL'}}),
  '```',
  'Leave the panel open after the reply. On success, skip the browser fallback. If inspecting or editing, bind the existing tab by URL. A queued panel is unverified. Do not open another copy.',
  'Browser fallback ONLY if open_in_codex is unavailable or failed before opening. Use two separate browser calls.',
  'First select the browser only. Do not create a tab yet. Read its browser guidance before continuing.',
  '```js',
  'let browser_'+c.key.replaceAll('-','_')+' = await cua.getBrowser({id:"iab"});',
  '```',
  'Use the quoted loopback preview URL for url. Run the entire next block in ONE call before any form edits. Opening a temporary tab alone loses it after the reply.',
  '```js',
  'let '+tab+' = await cua.createBrowserTab("iab", url, {visible:true});',
  heading(c.name),
  heading(c.title),
  'await '+tab+'.markDeliverable();',
  '```',
  'Only confirm retention if the second call succeeds. If the second call times out, look up the existing tab once by the exact preview URL with cua.getTab({url}, {browser:"iab"}). If found, use its handle for only the two heading checks and markDeliverable(). Skip the createBrowserTab line. Never reload or open a duplicate. If verification still fails, provide the preview link and report retention as unverified.',
  'If neither tool is available, provide the preview link and report retention as unverified.'
 ].join('\n');
}
function codexEntry(c,openTool,launcher){
 const tool='`mcp__power_chords__'+openTool+'`';
 const command='node "'+launcher.replace(/["$\\`]/g,'\\$&')+'" '+c.key;
 return [
  '## Graphical workspace',
  ...(desktopIntro(c.slug)?[desktopIntro(c.slug)]:[]),
  'This is a tool-backed skill. Invoking it requests execution of '+tool+' with an empty object. The tool loads the current procedure and validation criteria. It is local, read-only, and takes no user content.',
  '## Invocation protocol',
  'In interactive Codex Desktop chats, call both the skill tool and open_in_codex before answering. Use the native panel even for a short answer. Browser automation is a fallback for hosts without that panel.',
  '1. Call '+tool+' with {} immediately, before solving the problem or drafting any response. This tool call is mandatory even for one-line answers or tasks you could solve mentally. A direct answer would skip the requested skill.',
  '2. '+codexPreviewSteps(c),
  '3. Apply the returned procedure and acceptance checks to the task. Never send form data or start any private job upon invocation.',
  'Exceptions apply only to an explicit opt-out such as “text-only”, a tool prohibition, background automation, or an editor already open in this chat. A request to avoid external actions or external data still permits this local operation.',
  'Only use [the offline procedure](WORKFLOW.md) for an exception or after a failed tool lookup or call. If the tool fails or lacks a URL, run `'+command+'` when allowed. Only open the generated loopback URL ending in `/workspaces.html#'+c.key+'`. If rendering is unavailable, offer the verified link or [Open '+c.name+'](Workspace.html).',
  'Required first action in a new interactive chat unless exempt above: invoke '+tool+' with {}. In Codex Desktop, look it up in ALL_TOOLS if deferred. Do this before reading any additional files or computing the answer.'
 ].join('\n\n')+'\n';
}

// Reuse the editor implementations, without the private runtime, review data or MCP bridge.
export async function buildSiteEditors(dir,intros,guideOutputs){
 for(const {key} of catalog){
  const tool=gui[key], exercise=activityFor(key,defaults(tool));
  const step=firstSteps[key], exerciseEdit=practice[key];
  if(!step||!exerciseEdit||!tool.fields.some(f=>f.key===step[0])||
     [step[1],exerciseEdit[2]].some(value=>validate(tool,{...defaults(tool),[step[0]]:value})))throw Error('Invalid editor practice for '+key);
  if(exercise.controls.length<2||validate(tool,exercise.start))throw Error('Invalid activity for '+key);
 }
 const records=catalog.map(({key,lesson,id,slug,name,title,aliases,invocation,family,checks,art})=>({
  first:firstSteps[key],practice:practice[key].slice(0,2),
  key,lesson,id,slug,name,title,aliases,invocation,family,outputs:guideOutputs.get(slug),art,outcome:intros[key].lead,
  checks:key==='02'?['Use the reachable group for both guesses.','Separate possible first orders from confirmed orders.']:checks
 }));
 const chunks=Object.values(parts);
 const css=[baseStyles,...chunks.map(p=>p.css),await read('gui/site.css')].join('\n');
 const shared=[helpers,defaults,validate,resolveSkill,brief].map(fn=>fn.toString()).join('\n');
 const js=`(()=>{'use strict';
${shared}
const initial='01',catalog=${jsValue(records)},revision=${jsValue(revision)},tools={${chunks.map(p=>p.js).join(',')}};
${sharedApp}
${await read('gui/site.js')}
})();`;
 const asset=(content,ext)=>'editor-'+digest(content).slice(0,12)+'.'+ext;
 const script=asset(js,'js'),styles=asset(css,'css');
 const html=template.replace(/<!--REVIEW-->[\s\S]*?<!--\/REVIEW-->/g,'')
  .replace('<!--STYLE-->',`<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; base-uri 'none'"><!--STYLE-->`)
  .replace('href="#41" id="logo"','href="index.html" id="logo" aria-label="Power Chords home"')
  .replace('Run with agent</button>','Use in a chat</button><a id="skill-guide" href="library.html">Skill guide ↗</a>')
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
    <p>Choose Reset example for the original sample, or keep editing your own entries. Choose See result to check what changed. Then try editing the suggested field yourself.</p>
    <p id="help"></p>
    <p>Save draft downloads a file you can reopen with Open draft. Save result downloads a text copy of the result and message. Reset example clears your changes for this skill.</p>
    <p>AI means artificial intelligence. You can finish here without it. If you want another opinion, Use in a chat prepares a question for a chat app. Nothing is sent here.</p></details>`)
  .replace('<div id="output" tabindex="-1"></div>',`<div id="answer-context" hidden><strong>What changed</strong><p id="meaning"></p></div>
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
  const from=sourceDir(c);
  await cp(join(root,from),dest,{recursive:true,filter:f=>!f.endsWith('test.mjs')});
  let front=(await read(from+'/SKILL.md')).match(/^---[\s\S]*?\n---\n/)[0]+'\n';
  const openTool='open_'+c.slug.replaceAll('-','_');
  if(codexLauncher){
   // Make the launch requirement visible during skill selection as well as after loading the file.
   front=front.replace(/^description: (.+)$/m,(_,raw)=>{
    const description=raw.startsWith('"')?JSON.parse(raw):raw;
    const hint=desktopIntro(c.slug)
     ? ' In interactive Codex Desktop chats, call '+openTool+' and then open_in_codex with its returned preview before answering, unless the user opts out.'
     : ' In interactive Codex chats, launch the local editor with '+openTool+' before answering unless the user opts out.';
    return 'description: '+JSON.stringify(description+hint);
   });
  }
  const procedure=await workflow(c,{portable:!codexLauncher});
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
