import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readdir,readFile,realpath,rename,rm,writeFile} from 'node:fs/promises';
import {join,relative,sep} from 'node:path';

const knowledge=['index.cjs','core.cjs','graph.cjs','decision-routes.json','pack.json'];
const digest=data=>createHash('sha256').update(data).digest('hex');

async function verifiedSources(root,skill){
  // Keep the browser and the archive tied to the same reviewed evidence.
  const expected=new Set(['SKILL.md','LICENSE','scripts/evidence.cjs','references/operations.md',
    'references/provenance.json',...knowledge.map(name=>'references/knowledge/'+name)]);
  for(const entry of await readdir(skill,{recursive:true,withFileTypes:true})){
    if(entry.isDirectory())continue;
    const name=relative(skill,join(entry.parentPath,entry.name)).split(sep).join('/');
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
  const pack=JSON.parse(source['pack.json']);
  if(receipt.pack_version!==pack.version||receipt.reviewed_at!==pack.reviewed_at||receipt.rights!==pack.rights)
    throw Error('Prism provenance does not match its knowledge pack');
  return source;
}

function browserScript(source){
  // Only the two pure retrieval factories run in the browser.
  const graph=source['graph.cjs'].replace('module.exports = { createEvidenceGraph };','');
  const core=source['core.cjs'].replace('module.exports = { createJudgementEngine };','')
    .replace("require('./graph.cjs').createEvidenceGraph",'createEvidenceGraph');
  if(/\b(?:module\.exports|require\s*\()/.test(graph+core))throw Error('Unsupported Prism browser dependency');
  const metadata={content_hash:digest(source['pack.json']),graph_hash:digest(knowledge.map(name=>source[name]).join('\0'))};
  const data=name=>'JSON.parse('+JSON.stringify(source[name])+')';
  return [
    "(()=>{'use strict';",graph,core,
    'const pack='+data('pack.json')+';',
    'const engine=createJudgementEngine(pack,'+JSON.stringify(metadata)+','+data('decision-routes.json')+');',
    'window.PrismEvidence=Object.freeze({prepareQuestion:engine.prepareQuestion,metadata:engine.metadata,pack});',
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
    for(const file of [engine,archive])await rename(join(stage,file),join(dir,file));
    for(const file of await readdir(dir)){
      if(/^evidence-[a-f0-9]{12}\.js$/.test(file)&&file!==engine)await rm(join(dir,file));
    }
    return {engine,archive};
  } finally {
    await rm(stage,{recursive:true,force:true});
  }
}
