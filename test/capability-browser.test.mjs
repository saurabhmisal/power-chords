import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
const script=await readFile(new URL('../landing/capability.js',import.meta.url),'utf8');
function page(reduced=false){
 const attributes={},events={},mediaEvents={};
 const demo={dataset:{gif:'workflow.gif',poster:'workflow.png'},src:'workflow.gif'};
 const button={setAttribute:(key,value)=>attributes[key]=value,addEventListener:(name,fn)=>events[name]=fn};
 const source={media:'(prefers-reduced-motion: reduce)'};
 const preference={matches:reduced,addEventListener:(name,fn)=>mediaEvents[name]=fn};
 const context=createContext({URL,URLSearchParams,location:{search:''},window:{matchMedia:()=>preference},document:{querySelectorAll:()=>[],querySelector:selector=>({'[data-demo-image]':demo,'[data-demo-toggle]':button,'[data-reduced-poster]':source}[selector]||null)}});
 runInContext(script,context);
 return {demo,button,attributes,click:()=>events.click(),motion:reduced=>{preference.matches=reduced;mediaEvents.change({matches:reduced});}};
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
 const context=createContext({URL,URLSearchParams,location:{search:'?analytics=test'},window:{matchMedia:()=>({matches:false})},navigator:{clipboard:{writeText:async text=>copied.push(text)}},document:{querySelector:s=>nodes[s]||null,querySelectorAll:()=>[link]}});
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
  assert.equal(url.searchParams.get('format'),({gemini:'zip',claude:'claude'})[name]||null);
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

test('the steps link opens the workflow on navigation and repeated clicks',()=>{
 const method={open:false},location={hash:'#workflow',search:''},listeners={};
 const on=(name,fn)=>listeners[name]=fn;
 const nodes={'#workflow':method,'.wf-journey a[href="#workflow"]':{addEventListener:on}};
 const context=createContext({URLSearchParams,location,window:{matchMedia:()=>({matches:false}),addEventListener:on},document:{querySelector:s=>nodes[s]||null}});
 runInContext(script,context);
 assert(method.open);
 method.open=false;
 listeners.click({ctrlKey:true});
 assert(!method.open);
 listeners.click({});
 assert(method.open);
 method.open=false;
 location.hash='#inputs-heading';
 listeners.hashchange();
 assert(!method.open);
 location.hash='#workflow';
 listeners.hashchange();
 assert(method.open);
});

test('unverified listings stay hidden and a listing must use its own vendor domain',async()=>{
 const {directoryLinks}=await import('../scripts/get-skill.mjs');
 assert.equal(directoryLinks({}),'');
 for(const url of ['https://chatgpt.com.example.test/x','http://chatgpt.com/x','https://x@chatgpt.com/x','https://chatgpt.com/x?secret=1']){
   assert.throws(()=>directoryLinks({LAZO_CHATGPT_LISTING:url}));
 }
 assert.match(directoryLinks({LAZO_CHATGPT_LISTING:'https://chatgpt.com/a-test-listing'}),/data-listing="chatgpt" hidden/);
});
