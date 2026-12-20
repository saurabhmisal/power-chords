import {runInNewContext} from 'node:vm';
import {join,resolve} from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,cp,writeFile,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {buildPrismAssets} from '../scripts/prism-assets.mjs';
import {parseProductSenseRequest,productSenseDefinition} from '../src/agents/product-sense.mjs';
import portable from '../skills/prism/references/knowledge/index.cjs';
import {geminiCommand} from '../scripts/install-prism.mjs';

const root=resolve(import.meta.dirname,'..'),dest=join(root,'site/workflows/prism');
const get=file=>readFile(join(dest,file),'utf8');
const page=await get('index.html');
const scripts=Array.from(page.matchAll(/<script defer src="([^"]+)"/g),m=>m[1]);
const [engine,ui]=await Promise.all(scripts.map(get));
async function scratch(t){
 const dir=await mkdtemp(join(tmpdir(),'prism web-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 return dir;
}

test('the published evidence and download match the reviewed skill',async t=>{
 const dir=await scratch(t);
 const {engine:file,archive}=await buildPrismAssets(root,dir);
 assert.equal(file,scripts[0]);
 assert.equal(engine,await readFile(join(dir,file),'utf8'));
 assert.deepEqual(await readFile(join(dest,archive)),await readFile(join(dir,archive)));
 assert.match(page,/href="Prism_Skill.zip" download/);
 assert.equal(await get('prism.toml'),geminiCommand);
 assert.doesNotMatch(ui+engine,/\b(?:fetch|eval|require|Function)\s*\(|innerHTML|localStorage|XMLHttpRequest/);
 execFileSync('python3',['-c',[
  'import sys, zipfile',
  'from pathlib import Path',
  'with zipfile.ZipFile(sys.argv[1]) as z:',
  ' assert z.testzip() is None',
  ' src = Path(sys.argv[2])',
  ' assert z.namelist() == [p.relative_to(src.parent).as_posix() for p in sorted(src.rglob("*")) if p.is_file()]',
  ' for name in z.namelist(): assert z.read(name) == (src.parent/name).read_bytes()'
 ].join('\n'),join(dest,archive),join(root,'skills/prism')]);
});

test('publishing rejects extra files, symlinks and changed evidence',async t=>{
 const tmp=await scratch(t);
 const skill=join(tmp,'skills/prism'),out=join(tmp,'out');
 await cp(join(root,'skills/prism'),skill,{recursive:true});
 await cp(join(root,'knowledge/product-judgement'),join(tmp,'knowledge/product-judgement'),{recursive:true});
 const extra=join(skill,'.local.txt');
 await writeFile(extra,'local');
 await assert.rejects(buildPrismAssets(tmp,out),/Unexpected Prism/);
 await rm(extra);
 await symlink(join(skill,'SKILL.md'),extra);
 await assert.rejects(buildPrismAssets(tmp,out),/Unexpected Prism/);
 await rm(extra);
 await writeFile(join(skill,'references/knowledge/pack.json'),'{}');
 await assert.rejects(buildPrismAssets(tmp,out),/Prism evidence mismatch/);
});

test('four project installers use the paths and Gemini wrapper shown on the page',async t=>{
 const tmp=await scratch(t);
 for(const [host,folder] of Object.entries({claude:'.claude',cursor:'.cursor',codex:'.agents',gemini:'.gemini'})){
   const result=JSON.parse(execFileSync(process.execPath,['scripts/capabilities-cli.mjs','install','prism','--agent',host,'--project',tmp],{cwd:root,encoding:'utf8'}));
   const skill=join(tmp,folder,'skills/prism');
   assert.equal(result.status,'installed');
   assert.equal(result.host_session_verified,false);
   assert.ok(page.includes(folder+'/skills/prism/'));
   assert.match(await readFile(join(skill,'SKILL.md'),'utf8'),/^---\nname: prism\n/);
   if(host==='gemini')assert.equal(await readFile(join(tmp,folder,'commands/prism.toml'),'utf8'),geminiCommand);
   const packet=JSON.parse(execFileSync(process.execPath,[join(skill,'scripts/evidence.cjs')],{cwd:tmp,input:'{"question":"AI evaluation"}',encoding:'utf8'}));
   assert.ok(packet.cards.some(card=>card.id==='C11'));
 }
});

// Exercise the actual shipped scripts and examples, without a network or a model.
function fixture(){
 function element(){return {textContent:'',value:'',children:[],handlers:{},addEventListener(k,f){this.handlers[k]=f;},append(child){this.children.push(child);},replaceChildren(){this.children=[];}};}
 const ids=Object.fromEntries(Array.from(page.matchAll(/id="prism-([^"]+)"/g),m=>[m[1],element()]));
 const examples=Object.fromEntries(Array.from(page.matchAll(/value="(\w+)" data-example="([^"]*)"/g),m=>[m[1],m[2]]));
 const setMode=value=>{ids.mode.value=value;ids.mode.selectedOptions=[{dataset:{example:examples[value]}}];};
 setMode('sources');ids.app.value='claude';ids.question.value=examples.sources;
 const document={getElementById:id=>ids[id.slice(6)],createElement:element};
 const window={},clip={};
 const context={window,document,structuredClone,navigator:{clipboard:{writeText:async value=>{clip.value=value;}}}};
 for(const file of [engine,ui])runInNewContext(file,context,{contextCodeGeneration:{strings:false,wasm:false},timeout:3000});
 return {ids,examples,window,clip,setMode};
}

test('command builder and copy action cover 24 host and task combinations',async()=>{
 const {ids,examples,clip,setMode}=fixture();
 assert.deepEqual(Object.keys(examples),productSenseDefinition().operations);
 for(const host of ['claude','codex','cursor','gemini']){
   ids.app.value=host;
   ids.app.handlers.change();
   for(const task of Object.keys(examples)){
     setMode(task);ids.mode.handlers.change();
     if(task!=='refresh')ids.example.handlers.click();
     await ids.copy.handlers.click();
     const command=((host==='codex'?'$':'/')+'prism '+task+' '+examples[task]).trim();
     assert.equal(clip.value,command);
     const parsed=parseProductSenseRequest({question:command.replace(/^\$/,'/')});
     assert.equal(parsed.operation,task);
     assert.equal(parsed.question,examples[task]);
   }
 }
});

test('browser retrieval preserves source gaps, limits, and user edits',()=>{
 const {window,ids,examples,setMode}=fixture();
 for(const q of [examples.sources,examples.gaps,'the SPACE paper','garden roses']){
   assert.deepEqual(structuredClone(window.PrismEvidence.prepareQuestion(q)),portable.prepareQuestion(q));
 }
 assert.equal(ids['result-heading'].textContent,'1 matching summary');
 assert.ok(JSON.stringify(ids.results).includes('C11'));
 setMode('gaps');ids.mode.handlers.change();
 assert.match(ids['result-heading'].textContent,/Source missing/);
 ids.question.value='A personal <script>draft</script>';
 ids.question.handlers.input();
 assert.equal(ids.results.children.length,0);
 setMode('critique');ids.mode.handlers.change();
 assert.equal(ids.command.textContent,'/prism critique A personal <script>draft</script>');
 ids.question.value=' ';ids.question.handlers.input();
 assert.equal(ids.copy.disabled,true);
});
