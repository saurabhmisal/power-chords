import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readdir,readFile,realpath,rename,rm,writeFile} from 'node:fs/promises';
import {join,relative,sep} from 'node:path';

const knowledge=['index.cjs','core.cjs','graph.cjs','decision-routes.json','pack.json'];
const learning=['references/curriculum.json','scripts/lab.cjs'];
const digest=data=>createHash('sha256').update(data).digest('hex');

async function verifiedSources(root,skill,building=false){
  // Keep the browser and the archive tied to the same reviewed evidence.
  const expected=new Set(['SKILL.md','LICENSE','scripts/evidence.cjs','references/operations.md',
    'references/provenance.json',...learning,...knowledge.map(name=>'references/knowledge/'+name)]);
  for(const entry of await readdir(skill,{recursive:true,withFileTypes:true})){
    if(entry.isDirectory())continue;
    const name=relative(skill,join(entry.parentPath,entry.name)).split(sep).join('/');
    if(name==="Prism.html"&&entry.isFile())continue;
    if(!entry.isFile()||!expected.delete(name))throw Error('Unexpected Prism bundle entry: '+name);
  }
  if(expected.size)throw Error('Missing Prism bundle file: '+[...expected][0]);
  const refs=join(skill,'references');
  const receipt=JSON.parse(await readFile(join(refs,'provenance.json'),'utf8'));
  if(receipt.skill!=='prism'||receipt.schema_version!==1||receipt.files.length!==knowledge.length)
    throw Error('Invalid Prism provenance');
  const source={};
  for(const name of knowledge){
    const file='knowledge/'+name;
    const bytes=await readFile(join(refs,file));
    if(digest(bytes)!==receipt.files.find(item=>item.file===file)?.sha256 ||
       !bytes.equals(await readFile(join(root,'knowledge/product-judgement',name))))
      throw Error('Prism evidence mismatch: '+file);
    source[name]=bytes.toString('utf8');
  }
  for(const file of learning){
    const bytes=await readFile(join(skill,file));
    if(digest(bytes)!==receipt.learning?.find(item=>item.file===file)?.sha256)
      throw Error('Prism curriculum mismatch: '+file);
    source[file]=bytes.toString('utf8');
  }
  const pack=JSON.parse(source['pack.json']);
  if(receipt.pack_version!==pack.version||receipt.reviewed_at!==pack.reviewed_at||receipt.rights!==pack.rights)
    throw Error('Prism provenance does not match its knowledge pack');
  if(!building){
    const html=await readFile(join(skill,'Prism.html'),'utf8');
    if(digest(html)!==receipt.workspace?.sha256 || html!==await workspaceHtml(root,source))
      throw Error('Prism workspace is stale. Run npm run prism:bundle.');
  }
  return source;
}

function browserScript(source){
  // Keep the retrieval and curriculum factories independent of the Node runtime.
  const graph=source['graph.cjs'].replace('module.exports = { createEvidenceGraph };','');
  const core=source['core.cjs'].replace('module.exports = { createJudgementEngine };','')
    .replace("require('./graph.cjs').createEvidenceGraph",'createEvidenceGraph');
  const lab=source['scripts/lab.cjs'].replace('module.exports = { createLab };','');
  if(/\b(?:module\.exports|require\s*\()/.test(graph+core+lab))throw Error('Unsupported Prism browser dependency');
  const metadata={content_hash:digest(source['pack.json']),graph_hash:digest(knowledge.map(name=>source[name]).join('\0'))};
  const data=name=>'JSON.parse('+JSON.stringify(source[name])+')';
  return [
    "(()=>{'use strict';",graph,core,lab,
    'const pack='+data('pack.json')+';',
    'const engine=createJudgementEngine(pack,'+JSON.stringify(metadata)+','+data('decision-routes.json')+');',
    'const curriculum='+data('references/curriculum.json')+';',
    'const lab=createLab(curriculum);',
    'window.PrismEvidence=Object.freeze({lab,curriculum,prepareQuestion:engine.prepareQuestion,metadata:engine.metadata,pack});',
    '})();',''
  ].join('\n');
}

export async function buildPrismAssets(root,pageDir){
  const skill=await realpath(join(root,'skills/prism'));
  const script=browserScript(await verifiedSources(root,skill));
  const engine='evidence-'+digest(script).slice(0,12)+'.js';
  const archive='Prism_Skill.zip';
  await mkdir(pageDir,{recursive:true});
  const dir=await realpath(pageDir);
  if(dir===skill||dir.startsWith(skill+sep))throw Error('Build Prism outside the source skill');
  const stage=await mkdtemp(join(dir,'.prism-'));
  try {
    execFileSync('python3',[join(root,'scripts/package-prism.py'),join(stage,archive),'--store'],{timeout:30000});
    await writeFile(join(stage,engine),script);
    await writeFile(join(stage,'Prism.html'),await readFile(join(skill,'Prism.html')));
    for(const file of [engine,archive,'Prism.html'])await rename(join(stage,file),join(dir,file));
    for(const file of await readdir(dir)){
      if(/^evidence-[a-f0-9]{12}\.js$/.test(file)&&file!==engine)await rm(join(dir,file));
    }
    return {engine,archive};
  } finally {
    await rm(stage,{recursive:true,force:true});
  }
}

// The delivered file can be moved away from the skill and opened directly.
// Keep the engine and the interface in a single document for file:// origins.
async function workspaceHtml(root,source){
  const load=name=>readFile(join(root,'scripts/prism-ui',name),'utf8');
  const [template,css,js,art,font,license]=await Promise.all([
    load('workspace.html'),load('workspace.css'),load('workspace.js'),load('art.svg'),
    readFile(join(root,'assets/fonts/commissioner-latin.woff2')),
    readFile(join(root,'assets/fonts/Commissioner-OFL.txt'),'utf8')
  ]);
  const style=css.replace('FONT_DATA',()=>font.toString('base64'));
  const script=(browserScript(source)+js).replace(/<\/script/gi,'<\\/script');
  const hash=body=>createHash('sha256').update(body).digest('base64');
  const values={ART_BODY:art,STYLE_HASH:hash(style),SCRIPT_HASH:hash(script),STYLE_BODY:style,SCRIPT_BODY:script};
  return template.replace(/ART_BODY|STYLE_HASH|SCRIPT_HASH|STYLE_BODY|SCRIPT_BODY/g,key=>values[key])+
    '<!-- Commissioner font license\n'+license.replaceAll('--','- -').replace(/[ \t]+$/gm,'')+'\n-->\n';
}

export async function buildWorkspace(root){
  const dir=join(root,'skills/prism');
  const html=await workspaceHtml(root,await verifiedSources(root,dir,true));
  await writeFile(join(dir,'Prism.html'),html);
  return {file:'Prism.html',sha256:digest(html)};
}
