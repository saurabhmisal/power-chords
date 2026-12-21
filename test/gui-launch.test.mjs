import test from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readFile,rm,mkdtemp} from 'node:fs/promises';
import {catalog,gui,packs,root,bundle,revision} from '../scripts/gui-build.mjs';
import {dispatch} from '../scripts/gui-mcp.mjs';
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
  assert(description.includes('launch the local editor with open_'+c.slug.replaceAll('-','_')+' before answering'));
  assert(description.length<=1024);
  assert(doc.includes('On every interactive Codex invocation'));
  assert(doc.includes('explicit opt-out')&&doc.includes('short copy')&&doc.includes('Before replying'));
  assert(doc.includes('quick answers')&&doc.includes('First call the Power Chords MCP tool `open_'+c.slug.replaceAll('-','_')+'`'));
  assert(doc.includes('visible:true')&&doc.includes('text-only')&&doc.includes('background automation'));
  assert(doc.includes('workspaces.html#'+c.key+'`'));
  assert(doc.includes(c.title)&&doc.includes('mark that tab as the deliverable'));
  assert(!doc.includes('For a UI or open request'));
  if(c.key==='prism')assert(doc.includes('primary GUI')&&doc.includes('](Prism.html)')&&!doc.includes('The launch shortcut is'));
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
