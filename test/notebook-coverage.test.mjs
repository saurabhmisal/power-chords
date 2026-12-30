import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {skillCatalog} from '../scripts/skill-catalog.mjs';

const root=resolve(import.meta.dirname,'..');
test('all public skill guides and the shared GUI load the current notebook stylesheet last',async()=>{
  const {skills}=await skillCatalog(root);
  assert.equal(skills.length,55);
  const styles=(await readdir(resolve(root,'site'))).filter(file=>/^appearance-[a-f0-9]{12}\.css$/.test(file));
  assert.equal(styles.length,1,'Ship exactly one current notebook stylesheet');
  const pages=[...skills.map(skill=>(skill.id?'capabilities/':'workflows/')+skill.slug+'/index.html'),'editor.html'];
  for(const page of pages){
    const html=await readFile(resolve(root,'site',page),'utf8');
    const linked=[...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1]);
    assert(linked.length>0,page+' has styles');
    const final=linked.at(-1);
    assert.equal(final.split('/').at(-1),styles[0],page+' applies notebook fixes after legacy rules');
    assert.equal(resolve(root,'site',page,'..',final),resolve(root,'site',styles[0]),page+' resolves the shared stylesheet');
    assert(html.includes('data-pc-appearance'),page+' has the notebook scope');
    assert(!html.includes('data-theme-toggle'),page+' has no mode control');
  }
});
