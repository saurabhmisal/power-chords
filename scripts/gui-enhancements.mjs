// Offline comparison. Source metadata is evidence of a pin, never of adoption.
import {catalog,root} from './gui-build.mjs';
import {join} from 'node:path';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const pin=/^[a-f0-9]{40}$/;
export function compareSources(entries,ledger){
 const mapped=new Map();
 for(const c of entries)for(const s of c.sources){
  if(!pin.test(s.rev)||!s.name||!s.license)throw Error('Incomplete source mapping');
  const row=mapped.get(s.name)||{repository:s.name,current:s.rev,license:s.license,reference:s.url,affected:[]};
  if(row.current!==s.rev||row.license!==s.license)throw Error('Conflicting source pins or licensing');
  row.affected.push(c.slug);mapped.set(s.name,row);
 }
 const sources=new Set([...mapped.keys(),...Object.keys(ledger)]);
 return [...sources].sort().map(name=>{
  const src=mapped.get(name),prior=ledger[name]||{};
  const {reviewed=null,adopted=null,pending=[]}=prior;
  for(const rev of [reviewed,adopted])if(rev!==null&&!pin.test(rev))throw Error('Invalid source revision');
  if(!Array.isArray(pending)||pending.some(p=>!p.reason||!p.benefit||!p.decision||!pin.test(p.revision)))throw Error('Missing enhancement decision details');
  const flags=[];
  if(!src)flags.push('removed mapping');
  else {
   if(src.current!==reviewed)flags.push(reviewed?'changed pin':'new source');
   if(prior.license&&prior.license!==src.license)flags.push('license changed');
   if(!adopted)flags.push('adoption unverified');
   else if(adopted!==src.current)flags.push('compare adopted version');
  }
  if(pending.length)flags.push('carry forward');
  const compare=ref=>ref&&src&&ref!==src.current?'https://github.com/'+name+'/compare/'+ref+'...'+src.current:null;
  return {repository:name,reviewed,adopted,pending,...src,flags,reviewDiff:compare(reviewed),adoptionDiff:compare(adopted)};
 });
}
export async function getEnhancements(){
 const ledger=JSON.parse(await readFile(join(root,'data/gui-source-review.json'),'utf8'));
 return {baseline:ledger.baseline,sources:compareSources(catalog,ledger.repositories),firstParty:catalog.filter(c=>!c.sources.length).map(c=>c.slug)};
}
if(process.argv[1]===import.meta.filename){
 const result=await getEnhancements();
 await mkdir(join(root,'.local'),{recursive:true});
 await writeFile(join(root,'.local/gui-enhancements.json'),JSON.stringify(result,null,2)+'\n');
 console.log(result.sources.length+' upstreams, '+result.firstParty.length+' first-party reviews. See .local/gui-enhancements.json');
}
