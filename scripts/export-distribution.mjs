// Release tooling only. No runtime package manager, Git checkout or network needed by the installer.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {bundle,catalog} from './gui-build.mjs';
import {exportWorkflowDownloads} from './export-workflow-downloads.mjs';

const root=resolve(import.meta.dirname,'..');
const text=name=>readFile(join(root,name),'utf8');
const json=object=>JSON.stringify(object,null,2)+'\n';
const zipWriter=String.raw`
import io,sys,json,zipfile,pathlib,base64
dest=pathlib.Path(sys.argv[1])
for filename,items in json.load(sys.stdin).items():
    out=io.BytesIO()
    with zipfile.ZipFile(out,'w') as archive:
        for name,data in sorted(items.items()):
            info=zipfile.ZipInfo(name,(2026,1,1,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            payload=base64.b64decode(data['base64'],validate=True) if isinstance(data,dict) else data.encode('utf-8')
            archive.writestr(info,payload,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(out) as check:
        if check.testzip() is not None or set(check.namelist())!=set(items): raise ValueError(filename)
    (dest/filename).write_bytes(out.getvalue())
`;
// Only these reviewed supporting files may enter a download.
const supportFiles={
 'no-ai-slop':['editorial-policy.md','eval.md','LICENSE.upstream.txt','provenance.json','cases.json'],
 'reel-to-knowledge':['cli.mjs','core.mjs','mcp.mjs','README.md'],
 prism:['LICENSE','Prism.html','references/curriculum.json','references/operations.md','references/provenance.json',
  'references/knowledge/core.cjs','references/knowledge/decision-routes.json','references/knowledge/graph.cjs',
  'references/knowledge/index.cjs','references/knowledge/pack.json','scripts/evidence.cjs','scripts/lab.cjs']
};
const howTo=`# Use Power Chords on your computer

Pick one skill with \`node install.mjs list\`. Each folder under skills contains its instructions.
For one conversation, attach the matching SKILL.md or paste the instructions. Add your goal, source material and desired output.
Try “Use PRD Blueprint to turn these notes into requirements. Include acceptance criteria and flag missing evidence.”

## Install in an existing project

Use Node.js 24. Open a terminal in this folder. Replace ../my-project with the path to your project.
The verify command compares each installed file against the catalog. It prints local counts and sends nothing.
Choose codex, claude (Claude Code), antigravity, cursor or gemini (existing Gemini CLI users).

\`\`\`sh
node install.mjs install prd-and-specification-writing --agent codex --project "../my-project"
node install.mjs install --all --agent codex --project "../my-project"
\`\`\`

Run either command. Reopen the project and ask the assistant to use the skill by name.
To verify all 55 skills, run node install.mjs verify --all --agent codex --project "../my-project".
Installing again leaves identical files in place. Conflicting files stop the operation.
To undo an install with this same pack, replace install after install.mjs with remove.
Codex and Antigravity share the project's .agents/skills folder. Removal affects both.
A removal only targets exact matches, including identical files you copied manually.

## Chat apps

Gemini web users with Skills can upload one SKILL.md under Customize → Skills → Create → Upload.
In Claude, choose the Claude ZIP download on the site. Open Plugins → Add → Upload plugin.
For ChatGPT desktop and Codex, use the local plugin package from the site and follow its setup file.

Each skill includes Workspace.html. Open it in your browser to try the activity offline.
The installer copies the files to your project. It does not sign you in or enable additional tools.
Review the instructions before use. Keep private data out of prompts unless your organization permits it.
`;
const setup=`# Power Chords for ChatGPT desktop and Codex

This folder is a local marketplace. Keep the extracted folder in a permanent location.
If your Codex CLI supports local marketplaces, open a terminal in this folder and run
\`codex plugin marketplace add .\`. Otherwise open this folder as a project in a supported desktop app.
Restart the desktop app, open Plugins, choose the Lazo marketplace, select Power Chords and install it.
Start a new chat and ask for PRD Blueprint with a short example.
To remove it, uninstall Power Chords in Plugins and remove the local marketplace in settings.
Local plugins depend on your app and workspace settings. For a web chat, attach one SKILL.md or paste its instructions.
`;
function prefix(folder,files){
 return Object.fromEntries(Object.entries(files).map(([path,value])=>[folder+'/'+path,value]));
}
export async function exportDistribution(destination,{sourceRevision}={}){
 const out=resolve(destination);
 await mkdir(out,{recursive:true});
 const {workflows,sourceRevision:revision}=await exportWorkflowDownloads(null,{sourceRevision});
 const bySlug=new Map(catalog.map(c=>[c.slug,c]));
 const {version}=JSON.parse(await text('package.json'));
 const notices={LICENSE:await text('LICENSE'),'THIRD_PARTY_NOTICES.md':await text('THIRD_PARTY_NOTICES.md')};
 const manifest={name:'power-chords',version,description:'Product workflows for research, planning, delivery and review.'};
 const portable={},skills=[],archives={},names=[];
 if(workflows.length!==catalog.length||new Set(workflows.map(w=>w.slug)).size!==catalog.length)throw Error('Incomplete skill catalog.');
 for(const w of workflows){
  const {key,invocation:skill}=bySlug.get(w.slug);
  const stem='power-chords-'+w.slug;
  if(skill.length>64 || !w.content.startsWith('---\nname: '+skill+'\ndescription: ')||!w.content.includes('\n---\n'))throw Error('Invalid skill header: '+skill);
  const files={'SKILL.md':w.content,'Workspace.html':bundle(key).html,'LICENSE.txt':notices.LICENSE};
  for(const path of supportFiles[w.slug]||[]){
   const dir=w.slug==='prism'?'skills/prism':'workflows/'+w.slug;
   files[path]=await text(dir+'/'+path);
  }
  const hashes=Object.fromEntries(Object.entries(files).map(([path,bytes])=>
   [path,createHash('sha256').update(bytes).digest('hex')]));
  skills.push({id:key,slug:w.slug,name:skill,sha256:w.sha256,files:hashes});
  Object.assign(portable,prefix('skills/'+skill,files));
  await writeFile(join(out,w.filename),w.content);names.push(w.filename);
  archives[stem+'.zip']=files;
  archives[stem+'-claude.zip']=prefix(skill,files);
 }
 archives['power-chords-all.zip']=prefix('Power-Chords',{
  ...portable,...notices,'START_HERE.md':howTo,'catalog.json':json({sourceRevision:revision,skills}),
  'install.mjs':await text('scripts/portable-install.mjs')
 });
 archives['power-chords-claude.zip']={
  ...portable,...notices,'.claude-plugin/plugin.json':json({...manifest,author:{name:'Lazo'}}),
  '.claude-plugin/icon.png':{base64:(await readFile(join(root,'assets/power-chords-loop-pc-logo.png'))).toString('base64')},
  'README.md':`# Power Chords by Lazo

Use 55 skills in Claude to turn notes into first drafts, compare options and plan projects.

## Get started

Open Plugins in Claude. Choose Add, then Upload plugin and select the Power Chords ZIP.
If your workspace allows plugins, enable Power Chords and start a new chat.

## Try a campaign

Ask Claude to “Use Campaigns and Content Production to write a short email and a WhatsApp message for my flower shop. We offer same-day delivery on orders placed by 2 pm.”

Check the deadline and delivery details before sharing either draft. The plugin includes offline activities. It does not connect accounts or grant permissions.
`
 };
 const market={name:'lazo',interface:{displayName:'Lazo'},plugins:[{name:manifest.name,
  source:{source:'local',path:'./plugins/power-chords'},policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'},category:'Productivity'}]};
 archives['power-chords-openai.zip']=prefix('Power-Chords-OpenAI',{
  'START_HERE.md':setup,'.agents/plugins/marketplace.json':json(market),
  ...prefix('plugins/power-chords',{...portable,...notices,
   'plugin.json':json({$schema:'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',...manifest}),
   '.codex-plugin/plugin.json':json({...manifest,skills:'./skills/',interface:{displayName:'Power Chords',shortDescription:manifest.description}})
  })
 });
 const result=spawnSync('python3',['-c',zipWriter,out],{input:JSON.stringify(archives),encoding:'utf8'});
 if(result.error||result.status!==0)throw result.error||Error(result.stderr);
 const files=[];
 for(const filename of [...names,...Object.keys(archives)].sort()){
  const bytes=await readFile(join(out,filename));
  files.push({filename,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 const index={schemaVersion:1,sourceRevision:revision,files};
 await writeFile(join(out,'manifest.json'),json(index));
 return index;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error('Usage: node scripts/export-distribution.mjs <output-directory> [source-revision]');
 const result=await exportDistribution(process.argv[2],{sourceRevision:process.argv[3]});
 console.log('Packaged',result.files.length,'files for',result.sourceRevision);
}
