import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import {skillCatalog} from '../scripts/skill-catalog.mjs';

const source=readFileSync(new URL('../landing/first-visit.js',import.meta.url),'utf8');
const {skills}=await skillCatalog(fileURLToPath(new URL('..',import.meta.url)));

function chooser(){
  const buttons=['feedback','research','planning','building','unknown'].map(key=>({
    dataset:{starter:key},attributes:{},
    addEventListener(name,handler){this[name]=handler;},
    setAttribute(name,value){this.attributes[name]=value;}
  }));
  const fields=Object.fromEntries(['title','description','input','example','example-label','guide'].map(key=>['[data-starter-'+key+']',{}]));
  const result={hidden:true,querySelector:key=>fields[key]};
  const root={querySelector:()=>result,querySelectorAll:()=>buttons};
  runInNewContext(source,{document:{getElementById:()=>root}});
  return {buttons,result,fields};
}

test('the guided start updates one recommendation and points to working examples and setup guides',()=>{
  const {buttons,result,fields}=chooser();
  assert.equal(result.hidden,true,'Do not choose a task on the reader’s behalf');
  for(const button of buttons.slice(0,4)){
    button.click();
    assert.equal(result.hidden,false);
    assert.equal(buttons.filter(b=>b.attributes['aria-pressed']==='true').length,1);
    assert.equal(button.attributes['aria-pressed'],'true');
    for(const key of ['title','description','input'])assert(fields['[data-starter-'+key+']'].textContent.length>15);
    const example=fields['[data-starter-example]'].href;
    const guide=fields['[data-starter-guide]'].href;
    const slug=example.split('#')[1];
    assert(slug);
    assert.equal(guide,'capabilities/'+slug+'/index.html#use-it');
    assert(existsSync(new URL('../site/'+guide.split('#')[0],import.meta.url)),slug);
    assert(existsSync(new URL('../site/editor.html',import.meta.url)));
    assert(skills.some(item=>item.slug===slug),'Suggested skill must be in the catalog used to build the graphical activities');
  }
});

test('unrecognized choices preserve the current recommendation and non-home pages load safely',()=>{
  const {buttons,result,fields}=chooser();
  buttons[0].click();
  const before=fields['[data-starter-title]'].textContent;
  buttons.at(-1).click();
  assert.equal(fields['[data-starter-title]'].textContent,before);
  assert.equal(result.hidden,false);
  assert.doesNotThrow(()=>runInNewContext(source,{document:{getElementById:()=>null}}));
  assert.doesNotThrow(()=>runInNewContext(source,{document:{getElementById:()=>({querySelector:()=>null})}}));
});
