import test from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readFile,rm,mkdtemp} from 'node:fs/promises';
import {catalog,gui,packs,root,bundle,revision,codexPreviewSteps} from '../scripts/gui-build.mjs';
import {portableDesktopSection} from '../scripts/desktop-launch.mjs';
import {dispatch,respond} from '../scripts/gui-mcp.mjs';
import {editorURL} from '../scripts/gui-launch.mjs';
test('desktop preview rejects unknown keys and MCP requests reject arguments',async()=>{
 await assert.rejects(editorURL('../fake'),/Unknown workspace/);
 assert.throws(()=>dispatch('tools/call',{name:'open_prism',arguments:{key:'01'}}));
});
test('every generated desktop launch names the correct editor and a single unambiguous primary GUI',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'pc-launch-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const launcher=join(root,'scripts/gui-launch.mjs');
 await packs(dir,{codexLauncher:launcher});
 for(const c of catalog){
  const doc=await readFile(join(dir,c.invocation,'SKILL.md'),'utf8');
  assert(doc.includes('node "'+launcher+'" '+c.key+'`'));
  assert(doc.includes('open_in_codex')&&doc.includes('open_'+c.slug.replaceAll('-','_')));
  assert(doc.includes('](Workspace.html)'));
  const description=JSON.parse(doc.match(/^description: (.+)$/m)[1]);
  const tool='open_'+c.slug.replaceAll('-','_');
  assert(description.length<=1024);
  if(['23','31'].includes(c.key)){
   assert(description.includes('call '+tool+' and then open_in_codex with its returned preview before answering'));
   assert(doc.includes('Make this second call before writing the answer'));
   assert(doc.includes('leave it queued and do not open a second copy'));
   assert(!doc.includes('## Interactive Codex Desktop'));
   if(c.key==='31'){
    assert(doc.includes('Do not replace the panel or open a second dashboard'));
    assert(doc.includes('**Try activity** before replying'));
    assert(doc.includes('Leave the activity heading, interactive controls and result visible'));
   }else assert(doc.includes('including for a brief outline'));
  }else assert(description.includes('launch the local editor with '+tool+' before answering'));
  assert(doc.includes('1. Call `mcp__power_chords__'+tool+'` with {}'));
  assert(doc.includes('explicit opt-out')&&doc.includes('one-line answers'));
  assert(doc.includes('visible:true')&&doc.includes('text-only')&&doc.includes('background automation'));
  assert(doc.includes('workspaces.html#'+c.key+'`'));
  assert(doc.includes(codexPreviewSteps(c)));
  const fallback=await readFile(join(dir,c.invocation,'WORKFLOW.md'),'utf8');
  assert(!fallback.includes('## Interactive Codex Desktop'),'The tool response must not invoke itself');
  assert(doc.includes('](WORKFLOW.md)')&&!doc.includes('## Output contract'));
  const result=await respond('tools/call',{name:tool,arguments:{}});
  assert.equal(result.structuredContent.key,c.key);
  const procedure=result.content.at(-1).text;
  assert(procedure.includes(fallback.split('## Reviewed upstream references')[0].trim()));
  for(const check of c.checks)assert(procedure.includes(check));
  if(c.key==='prism')assert(fallback.includes('primary GUI')&&fallback.includes('](Prism.html)')&&!fallback.includes('The launch shortcut is'));
  assert((await readFile(join(dir,c.invocation,'Workspace.html'),'utf8')).includes(revision));
 }
});
test('regression examples keep newlines and explicitly label empty values',()=>{
 const {css,js}=bundle();
 assert.match(css,/\.regression\{white-space:pre-wrap/);
 assert.match(js,/\[empty field\]/);
 assert(gui['19'].test.value.includes('\n')&&gui['27'].test.value.includes('\n'));
 assert.equal(gui.prism.test.value,'');
});

test('Desktop checks the two visible headings and retains the same tab before responding',async()=>{
 const {Script,createContext}=await import('node:vm');
 for(const c of catalog){
  const steps=codexPreviewSteps(c);
  const target=JSON.parse(steps.match(/```json\n(.*?)\n```/)[1]);
  assert.deepEqual(target,{placement:'right',target:{type:'browser',url:'PREVIEW_URL'}});
  assert(steps.includes('On success, skip the browser fallback'));
  assert(steps.indexOf('mcp__codex_app__open_in_codex')<steps.indexOf('cua.createBrowserTab'));
  const blocks=[...steps.matchAll(/```js\n([\s\S]*?)\n```/g)].map(m=>m[1]);
  assert.equal(blocks.length,2);
  assert.match(blocks[0],/await cua\.getBrowser/);
  assert.doesNotMatch(blocks[0],/createBrowserTab/);
  assert.match(blocks[1],/await cua\.createBrowserTab/);
  assert.match(blocks[1], /\.markDeliverable\(\);$/);
  assert.match(steps,/before any form edits/);
  assert.match(steps,/Never reload or open a duplicate/);
  for(const fail of [null,c.name,c.title,'timeout']){
   const actions=[];
   const tab={
    playwright:{getByRole(role,{name,exact}){
     assert.equal(role,'heading');assert.equal(exact,true);
     return {async waitFor({state,timeoutMs}){
      assert.equal(timeoutMs,5000);
      assert.equal(state,'visible');actions.push(name);
      if(name===fail)throw Error('Wrong editor');
     }};
    }},
    async markDeliverable(){
     if(fail==='timeout')throw Error('Retention timeout');
     actions.push('kept');
    }
   };
   let selected=false;
   const ctx=createContext({url:'test-preview',cua:{
    async getBrowser({id}){assert.equal(id,'iab');selected=true;return {browserId:id}},
    async createBrowserTab(browser,url,opts){
    assert(selected);
    assert.equal(browser,'iab');assert.equal(url,'test-preview');assert.equal(opts.visible,true);
    actions.push('opened');return tab;
   }}});
   for(const [i,code] of blocks.entries()){
    // The browser REPL preserves its first binding between calls.
    const run=()=>new Script('(async()=>{'+code.replace(/^let /,'')+'})()').runInContext(ctx);
    if(i===1&&fail==='timeout'){
     await assert.rejects(run,/Retention timeout/);
     assert.deepEqual(actions,['opened',c.name,c.title]);
    }else if(i===1&&fail)await assert.rejects(run,/Wrong editor/);
    else await run();
   }
   assert.deepEqual(actions,fail===c.name?['opened',c.name]:['opened',c.name,c.title,...(fail?[]:['kept'])]);
  }
 }
});

test('standalone skill sources keep both launch fixes across documentation rebuilds',async()=>{
 for(const c of catalog.filter(c=>['23','31'].includes(c.key))){
  const src=await readFile(join(root,'capabilities',c.slug,'SKILL.md'),'utf8');
  assert(src.includes(portableDesktopSection(c.slug)));
  assert.equal(src.split('## Interactive Codex Desktop').length,2);
  assert(src.includes('mcp__power_chords__open_'+c.slug.replaceAll('-','_')));
  assert(src.includes('https://powerchords.lazo.tools/editor.html#'+c.slug));
  assert(src.includes('mcp__codex_app__open_in_codex'));
 }
});
