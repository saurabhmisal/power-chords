import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {skillCatalog} from '../scripts/skill-catalog.mjs';

const root=resolve(import.meta.dirname,'..');
const run=(...args)=>execFileSync(process.execPath,[join(root,'scripts/capabilities-cli.mjs'),...args],{encoding:'utf8'});

test('the CLI and guide index include the complete skill library exactly once',async()=>{
  const {skills,workflows}=await skillCatalog(root);
  const rows=run('list').trim().split('\n');
  const docs=await readFile(join(root,'docs/CAPABILITY_GUIDES.md'),'utf8');
  assert.equal(rows.length,skills.length);
  assert(docs.includes('Browse all '+skills.length+' skills'));
  for(const item of skills){
    assert.equal(rows.filter(row=>row.split(/\s+/).includes(item.slug)).length,1,item.slug);
    const url='https://powerchords.lazo.tools/editor.html#'+item.slug;
    assert(rows.some(row=>row.split(/\s+/).includes(item.slug)&&row.endsWith(url)),item.slug);
    assert(docs.includes('('+url+')'),item.slug);
    const folder=item.id?'capabilities':'workflows';
    assert((await readFile(join(root,folder,item.slug,'README.md'),'utf8')).includes('('+url+')'),item.slug);
    assert.equal(docs.split('/'+item.slug+'/README.md)').length,2,item.slug);
  }
  for(const item of workflows){
    for(const alias of [item.name,item.slug,'power-chords-'+item.slug,...(item.aliases||[])]){
      const detail=JSON.parse(run('show',alias));
      assert.equal(detail.slug,item.slug);
      assert.equal(detail.editor,'https://powerchords.lazo.tools/editor.html#'+item.slug);
    }
  }
});

test('new local skills join the catalog without a list edit and duplicate slugs fail',async t=>{
  const tmp=await mkdtemp(join(tmpdir(),'pc-catalog-'));
  t.after(()=>rm(tmp,{recursive:true,force:true}));
  for(const folder of ['data','assets'])await symlink(join(root,folder),join(tmp,folder),'dir');
  await mkdir(join(tmp,'workflows'));
  const {skills}=await skillCatalog(tmp);
  async function register(slug){
    const dest=join(tmp,'workflows',slug);
    await mkdir(dest);
    for(const file of ['SKILL.md','README.md','install.mjs'])await writeFile(join(dest,file),'');
    const metadata={name:'Example '+slug,family:'Writing',icon:'file-text',inputs:['Draft'],steps:['Review'],outputs:['Notes'],cases:[{}],outcome:'Edit',setup:'Open'};
    await writeFile(join(dest,'catalog.json'),JSON.stringify(metadata));
  }
  await register('new-writing-agent');
  const updated=await skillCatalog(tmp);
  assert.equal(updated.skills.length,skills.length+1);
  assert.equal(updated.skills.at(-1).slug,'new-writing-agent');
  await register(skills[0].slug);
  await assert.rejects(skillCatalog(tmp),/Duplicate skill identifier/);
});
