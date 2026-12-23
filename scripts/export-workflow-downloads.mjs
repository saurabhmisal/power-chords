import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {catalog} from './gui-build.mjs';
import {instructionsPath} from './skill-catalog.mjs';
import {portableDesktopSection} from './desktop-launch.mjs';
const root=resolve(import.meta.dirname,'..');
export async function exportWorkflowDownloads(destination,{sourceRevision}={}){
 const revision=sourceRevision||execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Choose a complete reviewed source revision.');
 const workflows=[];
 for(const c of catalog){
  const {slug,invocation}=c;
  const file=c.id?'capabilities/'+slug+'/SKILL.md':instructionsPath(slug);
  const original=await readFile(join(root,file),'utf8');
  const front=original.match(/^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/);
  if(!front||front[1]!==invocation)throw Error('Unexpected skill identity for '+slug);
  const desc=front[2].startsWith('"')?JSON.parse(front[2]):front[2];
  const hint=' In interactive Codex Desktop, open this activity before answering unless the user opts out.';
  const body=original.slice(front[0].length).trimStart().replace(portableDesktopSection(slug),'')
    .replaceAll('[README.md](README.md)','[complete workflow guide](https://powerchords.lazo.tools/capabilities/'+slug+'/)')
    .replace(/The launch shortcut is [^\n]+/,'For the full offline Prism workbook, open Prism.html from the extracted ZIP. Keep the existing activity open unless the user requests the workbook.');
  const lines=['---','name: '+invocation,'description: '+JSON.stringify(desc+hint),'---','',
    portableDesktopSection(slug,{download:true}).trim(),'',
    'The ZIP includes [the offline activity](Workspace.html). Open it in a browser when a local preview is needed. In other apps, offer the public activity link or the offline file. Respect requests for text only.',''];
  if(!c.id){
   lines.push('If only this Markdown file is available, use the public activity and work from supplied material. For the local tools and references, get the [complete skill ZIP](https://accounts.lazo.tools/signup?product=power-chords&workflow='+slug+'&format=zip). Never claim access to missing files or tools.','');
  }
  lines.push(body);
  if(slug==='no-ai-slop'){
   for(const name of ['editorial-policy.md','eval.md','LICENSE.upstream.txt'])lines.push(await readFile(join(root,'workflows',slug,name),'utf8'));
  }
  const content=lines.join('\n');
  const bytes=Buffer.from(content);workflows.push({slug:c.slug,name:c.name,outcome:c.outcome,filename:`power-chords-${c.slug}.md`,content,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 const manifest={schemaVersion:1,sourceRevision:revision,workflows};
 if(destination===null)return manifest;
 await mkdir(dirname(resolve(destination)),{recursive:true});await writeFile(destination,JSON.stringify(manifest,null,2)+'\n');return manifest;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error('Usage: node scripts/export-workflow-downloads.mjs /private/account-repo/data/power-chords-workflows.json [reviewed-source-revision]');
 const result=await exportWorkflowDownloads(resolve(process.argv[2]),{sourceRevision:process.argv[3]});console.log(`Exported ${result.workflows.length} reviewed workflows for private account delivery.`);
}
