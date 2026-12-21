import {readFile,readdir,lstat,mkdir,cp,writeFile,realpath} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const hosts={claude:'.claude/skills',codex:'.agents/skills',cursor:'.cursor/skills',gemini:'.gemini/skills'};
export const geminiCommand='description = "Prism: product decisions, critiques, practice, sources, study and build"\nprompt = """\nUse the Prism skill at .gemini/skills/prism/SKILL.md. Read it and follow its relevant workflow.\nUser task: {{args}}\n"""\n';
const present=async path=>{try{return await lstat(path);}catch(error){if(error.code==='ENOENT')return null;throw error;}};
async function safeTree(path){
 const info=await present(path);if(!info)return;
 if(info.isSymbolicLink()||(!info.isDirectory()&&!info.isFile()))throw Error('Refusing an unsafe installed path: '+path);
 if(info.isDirectory())for(const name of await readdir(path))await safeTree(join(path,name));
}
async function safeManagedPath(base,relative){
 let path=base;
 for(const part of relative.split('/')){
  path=join(path,part);const info=await present(path);
  if(info&&(info.isSymbolicLink()||!info.isDirectory()))throw Error('Refusing an unsafe skill directory: '+path);
 }
 return path;
}
export async function installPrism({agent,project=process.cwd(),destination,force=false}={}){
 if(destination&&agent)throw Error('Use --agent or --dest, not both.');
 if(!destination&&!Object.hasOwn(hosts,agent))throw Error('Choose --agent claude|codex|cursor|gemini or --dest an existing skills directory.');
 const base=await realpath(resolve(destination||project));
 if(!(await lstat(base)).isDirectory())throw Error('Choose an existing project or skills directory.');
 const skills=destination?base:await safeManagedPath(base,hosts[agent]);
 const target=join(skills,'prism');const current=await present(target);
 await safeTree(target);
 if(current&&!current.isDirectory())throw Error('The Prism target is not a directory.');
 if(current&&!force)throw Error('Prism is already installed. Review it before using --force to update managed files.');
 const command=agent==='gemini'?join(await safeManagedPath(base,'.gemini/commands'),'prism.toml'):null;
 if(command){const state=await present(command);if(state&&(state.isSymbolicLink()||!state.isFile()))throw Error('Unsafe Gemini command path.');if(state&&!force)throw Error('A /prism Gemini command already exists.');}
 // All destination paths are checked before creating or overwriting files.
 await mkdir(skills,{recursive:true});await cp(join(root,'skills/prism'),target,{recursive:true,force,errorOnExist:!force});
 if(command){await mkdir(dirname(command),{recursive:true});await writeFile(command,geminiCommand,{flag:force?'w':'wx'});}
 return {status:'installed',agent:agent||'generic',directory:target,command_file:command,
  workspace:join(target,'Prism.html'),workspace_invocation:agent==='codex'?'$prism ui':agent?'/prism ui':'Open Prism.html',
  invocation:agent==='codex'?'$prism decide <question>':agent?'/prism decide <question>':'Ask the host to use the Prism SKILL.md',
  host_session_verified:false,external_dependencies_installed:false};
}
export async function runInstaller(args){
 try{
  const options={};
  for(let i=0;i<args.length;i++){
   const flag=args[i];if(flag==='--force'){options.force=true;continue;}
   const key={'--agent':'agent','--project':'project','--dest':'destination'}[flag];
   if(!key||!args[i+1]||args[i+1].startsWith('--')||options[key]!==undefined)throw Error('Usage: node scripts/install-prism.mjs --agent claude|codex|cursor|gemini --project /existing/project [--force], or --dest /existing/skills');
   options[key]=args[++i];
  }
  if(options.destination&&options.project)throw Error('--dest cannot be combined with --project.');
  console.log(JSON.stringify(await installPrism(options),null,2));
 }catch(error){console.error('Prism install: '+error.message);process.exitCode=1;}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await runInstaller(process.argv.slice(2));
