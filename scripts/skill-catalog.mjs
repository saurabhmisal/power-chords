import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';

const json=async file=>JSON.parse(await readFile(file,'utf8'));

// Prism already has a portable installation with a stable name.
export function instructionsPath(slug){
  return slug==='prism' ? 'skills/prism/SKILL.md' : 'workflows/'+slug+'/SKILL.md';
}

// The library and CLI use one list. A skill's source determines how to install it,
// not whether it is listed. Portable IDs stay tied to their original runtime.
export async function skillCatalog(root){
  const {capabilities}=await json(join(root,'data/capability-guides.json'));
  const dir=join(root,'workflows');
  const folders=await readdir(dir,{withFileTypes:true});
  const workflows=[];
  for(const folder of folders.filter(f=>f.isDirectory()).map(f=>f.name).sort()){
    const path=join(dir,folder);
    const files=await readdir(path);
    if(!files.includes('SKILL.md')&&!files.includes('catalog.json'))continue;
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(folder)||
        !['catalog.json','README.md','install.mjs'].every(file=>files.includes(file))||
        !(await stat(join(root,instructionsPath(folder))).catch(()=>null))?.isFile()){
      throw Error('Incomplete skill registration in workflows/'+folder);
    }
    const guide=await json(join(path,'catalog.json'));
    if(guide.id!==undefined||(guide.listedOn!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(guide.listedOn))||
        !['name','family','outcome','setup','icon'].every(key=>typeof guide[key]==='string'&&guide[key].trim())
        || !['inputs','steps','outputs','cases'].every(key=>Array.isArray(guide[key])&&guide[key].length)
        || !/^[a-z0-9-]+$/.test(guide.icon)||!(await stat(join(root,'assets/workflow-icons',guide.icon+'.svg'))).isFile()){
      throw Error('Invalid catalog entry for '+folder);
    }
    workflows.push({...guide,slug:folder});
  }
  const skills=[...capabilities,...workflows];
  const keys=new Map();
  for(const skill of skills){
    for(const key of [skill.slug,skill.name,'power-chords-'+skill.slug,...(skill.aliases||[])]){
      const normalized=key.toLowerCase();
      if(keys.has(normalized)&&keys.get(normalized)!==skill)throw Error('Duplicate skill identifier '+key);
      keys.set(normalized,skill);
    }
  }
  return {capabilities,workflows,skills};
}
