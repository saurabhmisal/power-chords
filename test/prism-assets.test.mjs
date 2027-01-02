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
 const rebuilt=await scratch(t);
 await buildPrismAssets(root,rebuilt);
 assert.deepEqual(await readFile(join(rebuilt,archive)),await readFile(join(dir,archive)));
 assert.match(page,/href="Prism_Skill.zip" download/);
 assert.equal(await get('prism.toml'),geminiCommand);
 assert.doesNotMatch(ui+engine,/\b(?:fetch|eval|require|Function)\s*\(|innerHTML|localStorage|XMLHttpRequest/);
 execFileSync('python3',['-c',[
  'import sys, zipfile',
  'from pathlib import Path',
  'with zipfile.ZipFile(sys.argv[1]) as z:',
  ' assert z.testzip() is None',
  ' src = Path(sys.argv[2])',
  ' expected = [p.relative_to(src.parent).as_posix() for p in sorted(src.rglob("*")) if p.is_file()]',
  ' assert z.namelist() == expected + ["prism/START_HERE.md"]',
  ' assert b"My goal is" in z.read("prism/START_HERE.md")',
  ' for name in expected: assert z.read(name) == (src.parent/name).read_bytes()'
 ].join('\n'),join(dir,archive),join(root,'skills/prism')]);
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
 await writeFile(join(skill,'Prism.html'),'stale');
 await assert.rejects(buildPrismAssets(tmp,out),/workspace is stale/);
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
  ids.question.focus=()=>{};
 const document={getElementById:id=>id==='composer'?{scrollIntoView(){}}:ids[id.slice(6)],createElement:element};
 const window={},clip={};
 const context={window,document,structuredClone,navigator:{clipboard:{writeText:async value=>{clip.value=value;}}}};
 for(const file of [engine,ui])runInNewContext(file,context,{contextCodeGeneration:{strings:false,wasm:false},timeout:3000});
 return {ids,examples,window,clip,setMode};
}

test('command builder and copy action cover 32 host and task combinations',async()=>{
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

test('all study entries route through the website and produce the same content as the installed agent',async()=>{
 const {ids,setMode,window}=fixture();
 const {ProductSenseAgent}=await import('../src/agents/product-sense.mjs');
 const {inspect}=await import('../skills/prism/scripts/evidence.cjs');
 const agent=new ProductSenseAgent();
 const catalog=JSON.parse(await readFile(join(root,'skills/prism/references/curriculum.json')));
 const items=[...catalog.lessons,...catalog.drills];
 assert.equal(catalog.lessons.length,27);
 assert.equal(catalog.drills.length,12);
 assert.deepEqual([...page.matchAll(/data-study="(\w+)"/g)].map(m=>m[1]),items.map(item=>item.id));
 assert.equal(new Set(items.map(item=>item.id)).size,39);
 setMode('study');
 for(const item of items){
  const result=await agent.run({question:'/prism study '+item.id});
  assert.equal(result.model_calls,0);
  assert.equal(result.external_actions,false);
  assert.equal(result.activity.items[0].id,item.id);
  assert.equal(result.content,inspect({operation:'study',question:item.title}).content);
  assert.equal(result.content,window.PrismEvidence.lab.run('study',item.id).content);
  ids.topic.value=item.id;ids.open.handlers.click();
  assert.ok(JSON.stringify(ids.results).includes(item.exercise));
  if(item.url){
   assert.equal(new URL(item.url).protocol,'https:');
   assert.ok(result.content.includes(item.scope)&&result.content.includes(item.limit));
   assert.ok(catalog.drills.some(d=>d.id===item.drill));
  }else{
   assert.ok(result.content.includes(item.rubric));
   assert.ok(catalog.lessons.some(s=>s.drill===item.id));
  }
  const practice=agent.prepare({question:'/prism practice '+item.id});
  assert.ok(practice.prompt.includes(item.exercise));
 }
 assert.match((await agent.run({question:'/prism study'})).content,/D12/);
 assert.match((await agent.run({question:'/prism study xyz123'})).activity.title,/No study match/);
});

test('Prism preserves source scope and the original missing-chapter guard',async()=>{
 const {ProductSenseAgent}=await import('../src/agents/product-sense.mjs');
 const agent=new ProductSenseAgent();
 for(const [query,pattern] of [['Streak Wager',/14%/],['Anthropic’s multi-agent research',/90.2%/],['Uber Vibe',/7,500/],['Claude Code',/80%/],['Rohan Varma',/outline only/],['internal IT support agent',/secondary summary/],['unit economics',/zero accepts/]]){
  assert.match((await agent.run({question:'/prism study '+query})).content,pattern);
 }
 const gap=await agent.run({question:'/prism gaps Which chapter of Inspired supports my roadmap?'});
 assert.equal(gap.knowledge.trace.status,'source_coverage_gap');
 assert.deepEqual(gap.knowledge.citations,[]);
 assert.match(gap.content,/No chapter text reviewed/);
 const first=await agent.run({question:'/prism study S07'});
 first.activity.items[0].lesson='modified';
 assert.doesNotMatch((await agent.run({question:'/prism study S07'})).content,/modified/);
});

test('ten-user trials distinguish a missing reason from pending and unoffered outcomes',async()=>{
 const {ProductSenseAgent}=await import('../src/agents/product-sense.mjs');
 const agent=new ProductSenseAgent();
 const {window,setMode,ids}=fixture();
 const q='results paid declined:cost declined:cost declined pending unoffered declined:timing declined declined declined';
 const result=await agent.run({question:'/prism build '+q});
 assert.deepEqual(result.activity.counts,{used:10,paid:1,declined:7,pending:1,unoffered:1});
 assert.deepEqual(result.activity.missing,['U4','U8','U9','U10']);
 assert.match(result.content,/cost \(2\)/);
 setMode('build');ids.question.value=q;ids.search.handlers.click();
 assert.match(JSON.stringify(ids.results),/10\/10 used/);
 const run=q=>window.PrismEvidence.lab.run('build',q);
 assert.equal(run(q).content,result.content);
 assert.equal(run('results paid'+' declined'.repeat(9)).missing.length,9);
 assert.equal(run('results'+' paid'.repeat(10)).missing.length,0);
 assert.match(run('results pending').content,/9 more/);
 assert.match(run('meal planner').content,/meal planner/);
 for(const bad of ['results','results paid later','results'+' paid'.repeat(11),'results declined:<script>','results declined:a@b.com']){
  assert.equal(run(bad).counts,undefined);
  assert.equal(run(bad).title,'Check your results');
 }
});
