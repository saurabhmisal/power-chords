// This file is also distributed as install.mjs in the portable ZIP. No network or child processes.
import {readFile,writeFile,lstat,mkdir,readdir,unlink,rmdir,realpath} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';

const agents={codex:'.agents',antigravity:'.agents',claude:'.claude',gemini:'.gemini',cursor:'.cursor'};
const help=`Power Chords | Node 24 | Offline project installer
node install.mjs list
node install.mjs install <skill-name-or-id> --agent codex --project "../my-project"
node install.mjs install --all --agent claude --project "../my-project"
node install.mjs verify --all --agent codex --project "../my-project"
node install.mjs remove --all --agent claude --project "../my-project"
Agents: codex, antigravity, claude, gemini, cursor.
Codex and Antigravity share the same project skills. Removing one affects both.
Use an existing project folder. Existing local changes are protected.`;
const digest=data=>createHash('sha256').update(data).digest('hex');
async function info(path) {
 try {return await lstat(path)} catch(e){if(e.code==='ENOENT')return null;throw e}
}
async function directory(path) {
 const stat=await info(path);
 if(stat && !stat.isDirectory())throw Error('Expected a directory, not a link or file: '+path);
 return Boolean(stat);
}
async function file(path) {
 if(!(await info(path))?.isFile())throw Error('Expected a regular file: '+path);
 return readFile(path);
}
async function run() {
 const {positionals:[command,identifier,...extra],values:{all,agent,project}}=parseArgs({
  allowPositionals:true,options:{all:{type:'boolean'},agent:{type:'string'},project:{type:'string'}}
 });
 if(!command||command==='help')return console.log(help);
 const root=import.meta.dirname;
 const {skills,sourceRevision}=JSON.parse(await file(join(root,'catalog.json')));
 if(!skills.length || new Set(skills.map(s=>s.slug)).size!==skills.length ||
    skills.some(s=>!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug)))throw Error('Invalid skill catalog.');
 if(command==='list'){for(const s of skills)console.log(s.id,s.slug,'https://powerchords.lazo.tools/editor.html#'+s.slug);return}
 if(!['install','remove','verify'].includes(command)||extra.length||Boolean(all)===Boolean(identifier)||
    !Object.hasOwn(agents,agent)||!project)throw Error(help);
 const selected=all?skills:skills.filter(s=>s.slug===identifier||'power-chords-'+s.slug===identifier||s.id===identifier.padStart(2,'0'));
 if(!selected.length)throw Error('Unknown skill. Run node install.mjs list.');
 const projectRoot=await realpath(resolve(project));
 const parent=join(projectRoot,agents[agent]),base=join(parent,'skills');
 await directory(projectRoot);await directory(parent);await directory(base);
 const sourceRoot=join(root,'skills');await directory(sourceRoot);
 // Refuse the entire operation on conflict, including during removal.
 const jobs=[];
 for(const {slug,sha256} of selected){
  const name='power-chords-'+slug;
  const source=join(sourceRoot,name),target=join(base,name);
  await directory(source);
  const bytes=await file(join(source,'SKILL.md'));
  if(digest(bytes)!==sha256)throw Error('Damaged skill file: '+name);
  const exists=await directory(target);
  if(exists){
   const entries=await readdir(target);
   if(entries.length!==1||entries[0]!=='SKILL.md'||digest(await file(join(target,'SKILL.md')))!==sha256)
    throw Error('Protecting existing changes in '+target);
  }
  if(!exists&&command==='verify')throw Error('Missing skill: '+name);
  if(exists===(command==='remove'))jobs.push({target,bytes});
 }
 if(command==='verify'){
  // The operator can keep this result locally. No telemetry, paths, timestamps or account data.
  console.log(JSON.stringify({check:'project_skill_files',sourceRevision,agent,scope:all?'all':'one',checked:selected.length,matched:selected.length}));
  return;
 }
 if(command==='install'&&jobs.length){
  await mkdir(base,{recursive:true});
  const created=[];
  try {
   for(const {target,bytes} of jobs){
    await mkdir(target);created.push(target);
    await writeFile(join(target,'SKILL.md'),bytes,{flag:'wx'});
   }
  }catch(e){
   for(const dir of created.reverse()){
    const path=join(dir,'SKILL.md');
    if((await info(path))?.isFile()&&(await readFile(path)).equals(jobs.find(j=>j.target===dir).bytes))await unlink(path);
    await rmdir(dir).catch(()=>{});
   }
   throw e;
  }
 }else if(command==='remove'){
  for(const {target,bytes} of jobs){
   await directory(target);
   const path=join(target,'SKILL.md');
   if(!(await file(path)).equals(bytes))throw Error('File changed during removal: '+path);
   await unlink(path);await rmdir(target);
  }
 }
 console.log(`${command==='install'?'Installed':'Removed'} ${jobs.length}. Unchanged ${selected.length-jobs.length}. Folder: ${base}`);
 if(command==='install')console.log('Reopen your project and ask your assistant to use a skill by name. Extra tools may be required.');
}
run().catch(error=>{console.error(error.message);process.exitCode=1});
