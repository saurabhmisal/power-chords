import {hostedPrism} from '../scripts/prism-sync.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,rm,writeFile,readdir,symlink,lstat,realpath} from 'node:fs/promises';
import {join,resolve,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {installPrism} from '../scripts/install-prism.mjs';

const root=resolve(import.meta.dirname,'..'),source=join(root,'skills/prism');
const checksum=bytes=>createHash('sha256').update(bytes).digest('hex');
async function scratch(t){const dir=await mkdtemp(join(tmpdir(),'prism-portable-'));t.after(()=>rm(dir,{recursive:true,force:true}));return dir;}

test('the portable skill has standard metadata and every supporting link resolves inside its bundle',async()=>{
 const skill=await readFile(join(source,'SKILL.md'),'utf8');
 const front=skill.match(/^---\n([\s\S]+?)\n---\n/);assert(front);
 const name=front[1].match(/^name: (.+)$/m)?.[1];assert.equal(name,basename(source));assert.match(name,/^[a-z0-9-]{1,64}$/);
 const description=front[1].match(/^description: (.+)$/m)?.[1];assert(description?.length>10&&description.length<=1024);
 for(const file of ['SKILL.md','references/operations.md']){
  const text=await readFile(join(source,file),'utf8');
  for(const match of text.matchAll(/\]\(([^)]+)\)/g)){
   const path=resolve(source,match[1]);assert(path.startsWith(source+'/'));assert((await lstat(path)).isFile());
  }
 }
 assert(!front[1].includes('allowed-tools'));assert(!front[1].includes('disable-model-invocation'));
});

test('the standalone evidence snapshot exactly matches the canonical pack and every receipt hash',async()=>{
 const receipt=JSON.parse(await readFile(join(source,'references/provenance.json'),'utf8'));assert.equal(receipt.files.length,5);
 for(const item of receipt.files){
  const bytes=await readFile(join(source,'references',item.file));assert.equal(checksum(bytes),item.sha256);
  assert.deepEqual(bytes,await readFile(join(root,'knowledge/product-judgement',basename(item.file))));
 }
});

for(const [agent,folder,invocation] of [['claude','.claude/skills','/prism'],['codex','.agents/skills','$prism'],['cursor','.cursor/skills','/prism'],['gemini','.gemini/skills','/prism']]){
 test(`a fresh ${agent} installation runs independently from a path containing spaces and Unicode`,async t=>{
  const dir=await scratch(t),project=join(dir,'project with spaces 日本');await mkdir(project);
  const result=await installPrism({agent,project});assert.equal(result.directory,join(await realpath(project),folder,'prism'));
  assert.equal(result.workspace,join(result.directory,'Prism.html'));
 assert.equal(result.workspace_invocation,invocation+' ui');
 assert.deepEqual(await readFile(result.workspace),await readFile(join(source,'Prism.html')));
 assert(result.invocation.startsWith(invocation));assert.equal(result.host_session_verified,false);
  const run=spawnSync(process.execPath,[join(result.directory,'scripts/evidence.cjs')],{cwd:dir,input:JSON.stringify({question:'How should we evaluate an AI product?'}),encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);const evidence=JSON.parse(run.stdout);assert(evidence.trace.selected_card_ids.includes('C11'));
  assert.equal(evidence.trace.model_calls,0);assert.equal(evidence.trace.external_actions,false);
  if(agent==='gemini'){
   const command=await readFile(result.command_file,'utf8');assert.match(command,/\.gemini\/skills\/prism\/SKILL\.md/);
   assert.match(command,/\{\{args\}\}/);assert(!command.includes('!{'));
  }
 });
}

test('installation refuses collisions and force updates preserve unrelated user files',async t=>{
 const project=await scratch(t),installed=await installPrism({agent:'claude',project});
 await writeFile(join(installed.directory,'user-notes.txt'),'keep this');
 await assert.rejects(installPrism({agent:'claude',project}),/already installed/);
 await writeFile(join(installed.directory,'SKILL.md'),'old managed instruction');
 await installPrism({agent:'claude',project,force:true});
 assert.equal(await readFile(join(installed.directory,'user-notes.txt'),'utf8'),'keep this');
 assert.equal(await readFile(join(installed.directory,'SKILL.md'),'utf8'),await readFile(join(source,'SKILL.md'),'utf8'));
});

test('managed directory and nested file symlinks cannot redirect an installation',async t=>{
 const dir=await scratch(t),outside=join(dir,'outside'),project=join(dir,'project');await mkdir(outside);await mkdir(project);
 await symlink(outside,join(project,'.claude'));
 await assert.rejects(installPrism({agent:'claude',project}),/unsafe/);assert.deepEqual(await readdir(outside),[]);
 const codex=await installPrism({agent:'codex',project});
 const marker=join(outside,'marker.txt');await writeFile(marker,'unchanged');
 await rm(join(codex.directory,'scripts/evidence.cjs'));await symlink(marker,join(codex.directory,'scripts/evidence.cjs'));
 await assert.rejects(installPrism({agent:'codex',project,force:true}),/unsafe/);assert.equal(await readFile(marker,'utf8'),'unchanged');
});

test('generic destinations are self-contained without changing host configuration',async t=>{
 const destination=await scratch(t),result=await installPrism({destination});
 assert.equal(result.agent,'generic');assert.equal(result.command_file,null);
 assert.deepEqual(await readdir(destination),['prism']);
 await assert.rejects(installPrism({agent:'claude',destination}),/not both/);
});

test('ZIP export is deterministic, has one top-level skill and carries only required files',async t=>{
 const dir=await scratch(t),first=join(dir,'Prism_Skill.zip'),second=join(dir,'second.zip');
 for(const path of [first,second]){
  const result=spawnSync('python3',[join(root,'scripts/package-prism.py'),path],{encoding:'utf8',timeout:10000});assert.equal(result.status,0,result.stderr);
 }
 assert.equal(checksum(await readFile(first)),checksum(await readFile(second)));
 const listing=spawnSync('python3',['-c','import json,sys,zipfile;print(json.dumps(zipfile.ZipFile(sys.argv[1]).namelist()))',first],{encoding:'utf8'});
 assert.equal(listing.status,0);const paths=JSON.parse(listing.stdout);
 assert(paths.every(path=>path.startsWith('prism/')&&!path.includes('..')&&!path.includes('.git')));
 assert.equal(paths.filter(path=>path.endsWith('/SKILL.md')).length,1);
 assert(paths.includes('prism/START_HERE.md'));
 assert.equal(paths.length,14);
});

test('installed helpers expose study and build outside the repository on each host layout',async t=>{
 const dir=await scratch(t);
 for(const agent of ['claude','codex','cursor','gemini']){
  const installed=await installPrism({agent,project:dir});
  const helper=join(installed.directory,'scripts/evidence.cjs');
  for(const [operation,question,pattern] of [['study','D08',/zero accepts/],['study','Uber Vibe',/30,000/],['build','results paid declined:cost',/2\/10 used/]]){
   const result=spawnSync(process.execPath,[helper],{cwd:dir,input:JSON.stringify({operation,question}),encoding:'utf8',timeout:10000});
   assert.equal(result.status,0,result.stderr);
   assert.match(JSON.parse(result.stdout).content,pattern);
  }
 }
});

test('standalone document stays network-free and the hosted version adds only the sync layer',async()=>{
 const html=await readFile(join(source,'Prism.html'),'utf8');
 const receipt=JSON.parse(await readFile(join(source,'references/provenance.json'),'utf8'));
 assert.equal(checksum(html),receipt.workspace.sha256);
 assert.equal(await hostedPrism(root,html),await readFile(join(root,'site/workflows/prism/Prism.html'),'utf8'));
 assert.equal((html.match(/<script>/g)||[]).length,1);
 assert.match(html,/window\.localStorage\.setItem\(key,raw/);
 assert.doesNotMatch(html,/<script\b[^>]+src=|<link\b[^>]+stylesheet|\b(?:fetch|XMLHttpRequest|localStorage\.clear|indexedDB|document\.cookie|innerHTML)\b\s*[=(.]/i);
 assert.match(html,/default-src 'none'/);
 for(const tag of ['script','style']){
  const body=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
  const hash=createHash('sha256').update(body).digest('base64');
  assert.ok(html.includes(tag+"-src 'sha256-"+hash+"'"));
 }
 for(const page of ['learn','practice','decide','test'])assert(html.includes('data-page="'+page+'"'));
});
