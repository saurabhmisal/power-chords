import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
const script=await readFile(new URL('../landing/capability.js',import.meta.url),'utf8');
function page(reduced=false){
 const attributes={},events={},mediaEvents={};
 const demo={dataset:{gif:'workflow.gif',poster:'workflow.png'},src:'workflow.gif'};
 const button={setAttribute:(key,value)=>attributes[key]=value,addEventListener:(name,fn)=>events[name]=fn};
 const mobile={dataset:{gif:'portrait.gif',poster:'portrait.png'}};
 const source={media:'(prefers-reduced-motion: reduce)'};
 const preference={matches:reduced,addEventListener:(name,fn)=>mediaEvents[name]=fn};
 const context=createContext({URL,URLSearchParams,location:{search:''},window:{matchMedia:()=>preference},document:{querySelectorAll:()=>[],querySelector:selector=>({'[data-demo-image]':demo,'[data-mobile-demo]':mobile,'[data-demo-toggle]':button,'[data-reduced-poster]':source}[selector]||null)}});
 runInContext(script,context);
 return {demo,mobile,button,attributes,click:()=>events.click(),motion:reduced=>{preference.matches=reduced;mediaEvents.change({matches:reduced});}};
}
test('workflow GIF starts automatically without a visitor click and can be paused',()=>{
 const p=page();
 assert.equal(p.demo.src,'workflow.gif');assert.equal(p.button.textContent,'Pause animation');
 assert.equal(p.attributes['aria-pressed'],'true');
 p.click();assert.equal(p.demo.src,'workflow.png');
 p.click();assert.equal(p.demo.src,'workflow.gif');
});
test('reduced motion uses a static poster and honors changes without a required play step',()=>{
 const p=page(true);assert.equal(p.demo.src,'workflow.png');
 p.motion(false);assert.equal(p.demo.src,'workflow.gif');
 p.motion(true);assert.equal(p.demo.src,'workflow.png');
});
test('changing motion preferences does not override an explicit pause',()=>{
 const p=page();p.click();p.motion(true);p.motion(false);
 assert.equal(p.demo.src,'workflow.png');
});

test('the starter prompt clipboard matches the text on the page',async()=>{
 const listeners={},copied=[],status={},prompt={textContent:'Use my supplied evidence.'},label={};
 const copy={querySelector:()=>label,addEventListener:(name,fn)=>listeners.copy=fn};
 const link={href:'https://accounts.lazo.tools/signup?product=power-chords&workflow=customer-problem-discovery'};
 const nodes={'[data-copy-prompt]':copy,'#pc-example-prompt':prompt,'[data-copy-status]':status};
 const context=createContext({URL,URLSearchParams,location:{search:'?analytics=test'},window:{matchMedia:()=>({matches:false})},navigator:{clipboard:{writeText:async text=>copied.push(text)}},document:{querySelector:s=>nodes[s]||null,querySelectorAll:s=>s.startsWith('a[')?[link]:[]}});
 runInContext(script,context);
 assert.equal(new URL(link.href).searchParams.get('analytics'),'test');
 await listeners.copy({currentTarget:copy});assert.deepEqual(copied,[prompt.textContent]);assert.equal(label.textContent,'Copied');assert.match(status.textContent,/Starter prompt copied/);
});

test('changing app and scope updates instructions, account handoff and copied command',async()=>{
 const source=await readFile(new URL('../landing/get-skill.js',import.meta.url),'utf8');
 const nodes={},copied=[],events=[];
 const q=id=>nodes[id]??={dataset:{},querySelector:q,setAttribute(k,v){this[k]=v;},addEventListener(k,f){this[k]=f;},removeAttribute(k){delete this[k];}};
 const buttons=['codex','claude','gemini','chatgpt'].map(app=>Object.assign(q(app),{dataset:{appName:app}}));
 const root=q('[data-get-skill]');
 root.dataset={accountOrigin:'https://accounts.lazo.tools',getSkill:'customer-problem-discovery'};
 root.querySelectorAll=s=>s==='[data-app-name]'?buttons:[];
 const scope=q('[data-scope]'),cli=q('[data-cli]'),copy=q('[data-get-copy]');
 scope.value='one';cli.value='codex';
 const context=createContext({URL,URLSearchParams,location:{search:'?analytics=test'},navigator:{clipboard:{writeText:async text=>copied.push(text)}},window:{lazoAnalytics:{trackEvent:(e,p)=>events.push([e,p])}},document:{querySelector:s=>s==='#pc-capability'?null:q(s),querySelectorAll:()=>[]}});
 runInContext(source,context);
 for(const button of buttons){
  button.click();
  const name=button.dataset.appName, url=new URL(q('[data-get-one]').href);
  assert.equal(url.searchParams.get('workflow'),root.dataset.getSkill);
  assert.equal(url.searchParams.get('analytics'),'test');
  assert.equal(url.searchParams.get('format'),({codex:'zip',gemini:'zip',claude:'claude'})[name]||null);
  assert.equal(q('[data-plugin]').hidden,name==='gemini');
  assert.equal(q('[data-gemini-trust]').hidden,name!=='gemini');
  const prev=cli.value;
  cli.value=prev==='gemini'?'codex':'gemini';cli.change();
  assert.equal(q('[data-gemini-trust]').hidden,cli.value!=='gemini');
  cli.value=prev;cli.change();
  assert.equal(new URL(q('[data-get-all]').href).searchParams.get('format'),'all');
  assert(q('[data-guide]').textContent.toLowerCase().includes(name));
  for(const value of ['one','all']){
    scope.value=value;scope.change();
    await copy.click();
    assert.equal(copied.at(-1),q('[data-workflow-command]').textContent);
    assert.equal(copied.at(-1),'node install.mjs install '+(value==='all'?'--all':root.dataset.getSkill)+' --agent '+(name==='chatgpt'?'codex':name)+' --project ../my-project');
  }
 }
 assert.equal(events.filter(([e])=>e==='copy_success').length,8);
});

test('individual app downloads work without any bundle or terminal controls',async()=>{
 const source=await readFile(new URL('../landing/get-skill.js',import.meta.url),'utf8');
 const download={querySelector:()=>({}),addEventListener(){}};
 const app={dataset:{appName:'gemini'},setAttribute(){},addEventListener(type,fn){this[type]=fn;}};
 const fields={'[data-get-one]':download,'[data-guide]':{},'[data-save]':{}};
 const root={dataset:{accountOrigin:'https://accounts.lazo.tools',getSkill:'rapid-application-prototyping'},
   querySelector:s=>fields[s]||null,querySelectorAll:s=>s==='[data-app-name]'?[app]:[]};
 const document={querySelector:s=>s==='[data-get-skill]'?root:null,querySelectorAll:()=>[]};
 runInContext(source,createContext({URL,URLSearchParams,location:{search:'?app=claude'},document,window:{}}));
 assert.equal(new URL(download.href).searchParams.get('format'),'claude');
 app.click();
 const params=new URL(download.href).searchParams;
 assert.equal(params.get('workflow'),root.dataset.getSkill);
 assert.equal(params.get('format'),'zip');
});

test('optional guide resources support direct links, repeat visits and normal navigation',()=>{
 const location={hash:'#template',search:''},listeners={};
 const on=(name,fn)=>listeners[name]=fn;
 const dialog={open:false,setAttribute(){},append(){},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}};
 const link={addEventListener:on,setAttribute(){},focus(){},closest:()=>null,scrollIntoView(){}};
 const close={hidden:true,focus(){},addEventListener:(_,fn)=>{close.click=fn;}};
 const resource={id:'template',replaceWith(){},getAttribute:()=> 'template-title',querySelector:()=>close};
 const context=createContext({URLSearchParams,location,
   window:{matchMedia:()=>({matches:false}),addEventListener:on,HTMLDialogElement:{prototype:dialog}},
   document:{createElement:()=>dialog,querySelectorAll:s=>s==='[data-reference]'?[resource]:[],
     querySelector:s=>s==='a[href="#template"]'?link:null}});
 runInContext(script,context);
 assert(dialog.open && !close.hidden);
 close.click();
 listeners.click({ctrlKey:true});
 assert(!dialog.open);
 listeners.click({preventDefault(){}});
 assert(dialog.open);
 location.hash='#workflow';
 listeners.hashchange();
 assert(!dialog.open);
 location.hash='#template';
 listeners.hashchange();
 assert(dialog.open);
});

test('unverified listings stay hidden and a listing must use its own vendor domain',async()=>{
 const {directoryLinks}=await import('../scripts/get-skill.mjs');
 assert.equal(directoryLinks({}),'');
 for(const url of ['https://chatgpt.com.example.test/x','http://chatgpt.com/x','https://x@chatgpt.com/x','https://chatgpt.com/x?secret=1']){
   assert.throws(()=>directoryLinks({LAZO_CHATGPT_LISTING:url}));
 }
 assert.match(directoryLinks({LAZO_CHATGPT_LISTING:'https://chatgpt.com/a-test-listing'}),/data-listing="chatgpt" hidden/);
});

test('the agent picker follows setup and can show every shortcut or Gemini CLI setup',()=>{
 const control={options:[],add(option){this.options.push(option)},addEventListener(event,fn){this[event]=fn}};
 const filter={hidden:true,querySelector:()=>control};
 const custom={};
 const rows=['Claude chat','Codex CLI / IDE','Gemini CLI','ChatGPT'].map(textContent=>({dataset:{},querySelector:()=>({textContent})}));
 const buttons=['chatgpt','codex','claude'].map(appName=>({
   dataset:{appName},getAttribute:()=>String(appName==='chatgpt'),addEventListener(event,fn){this[event]=fn}
 }));
 const document={
   querySelector:s=>({'[data-command-filter]':filter,'#commands .skill-more':custom}[s]||null),
   querySelectorAll:s=>({'#agent-shortcuts > li':rows,'[data-app-name]':buttons}[s]||[])
 };
 const visible=()=>rows.filter(row=>!row.hidden).map(row=>row.dataset.agent);
 runInContext(script,createContext({URLSearchParams,document,location:{search:''},window:{matchMedia:()=>({})},Option:class{constructor(text,value){this.value=value}}}));
 assert.equal(filter.hidden,false);
 assert.equal(control.options.length,rows.length);
 assert.deepEqual(visible(),['ChatGPT']);
 buttons[1].click();
 assert.deepEqual(visible(),['Codex CLI / IDE']);
 assert(custom.hidden);
 control.value='Gemini CLI';control.change();
 assert.deepEqual(visible(),['Gemini CLI']);
 assert(!custom.hidden);
 control.value='';control.change();
 assert.equal(visible().length,rows.length);
});

test('portrait and wide animations honor the same motion controls',()=>{
 const p=page(true);
 assert.equal(p.mobile.srcset,'portrait.png');
 p.click();
 assert.equal(p.mobile.srcset,'portrait.gif');
 p.click();
 assert.equal(p.mobile.srcset,'portrait.png');
 p.motion(false);
 assert.equal(p.mobile.srcset,'portrait.png');
});

test('manual review counts only the boxes the reader checks',()=>{
 const boxes=[{checked:false},{checked:false},{checked:false}];
 const count={hidden:true};
 const list={
   querySelector:selector=>selector==='[data-review-count]'?count:null,
   querySelectorAll:()=>boxes,
   addEventListener(type,listener){this[type]=listener;}
 };
 const context=createContext({
   location:{search:''},URLSearchParams,
   window:{matchMedia:()=>({matches:false}),addEventListener(){}},
   document:{querySelector:()=>null,querySelectorAll:s=>s==='.skill-manual'?[list]:[]}
 });
 runInContext(script,context);
 assert.equal(count.hidden,false);
 assert.equal(count.textContent,'0 of 3 checked');
 for(const box of boxes)box.checked=true;
 list.change();
 assert.equal(count.textContent,'3 of 3 checked');
 boxes[1].checked=false;
 list.change();
 assert.equal(count.textContent,'2 of 3 checked');
});
