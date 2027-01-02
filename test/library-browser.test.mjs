import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../landing/landing.js',import.meta.url),'utf8');
import {skillCatalog} from '../scripts/skill-catalog.mjs';
import {resolve} from 'node:path';
const {skills}=await skillCatalog(resolve(import.meta.dirname,'..'));

function library(state,entries=skills){
  const node=props=>({
    hidden:false,value:'',addEventListener(event,fn){this[event]=fn;},
    focus(){this.focused=true;},scrollIntoView(){this.scrolled=true;},...props
  });
  const cards=entries.map(c=>node({
    dataset:{family:c.family,keywords:[...c.inputs,...c.outputs].join(' ')},
    querySelector(sel){return sel==='.library-card-link'?this:{textContent:sel==='h3'?c.name:c.outcome};}
  }));
  const search=node(),family=node({value:'all',options:[{value:'all'},...entries.map(c=>({value:c.family}))]});
  const more=node(),expand=node(),reset=node(),empty=node(),status=node();
  const fields={'#pc-library-search':search,'#pc-library-family':family,
    '[data-more]':more,'[data-expand]':expand,'#pc-library-reset':reset,
    '.catalog-paging':node(),'#pc-library-results':status,'#pc-library-empty':empty};
  const root={querySelector:s=>fields[s],querySelectorAll:s=>s==='.capability-card'?cards:[]};
  const history={state,replaceState(next){this.state=next;}};
  runInNewContext(source,{document:{getElementById:()=>root},history,window:node()});
  return {search,family,more,expand,reset,empty,status,history,visible:()=>cards.filter(c=>!c.hidden)};
}

test('the library reveals batches, restores the last view and searches beyond the visible cards',()=>{
  const page=library();
  assert.equal(page.visible().length,12);
  page.more.click();
  assert.equal(page.visible().length,24);
  assert(page.visible()[12].focused);
  assert.equal(library(page.history.state).visible().length,24);
  page.expand.click();
  assert.equal(page.visible().length,skills.length);
  assert(page.more.hidden);
  page.expand.click();
  assert.equal(page.visible().length,12);
  page.search.value=skills.at(-1).name;
  page.search.input();
  assert.equal(page.visible().length,1);
  assert.equal(library(page.history.state).visible().length,1);
});

test('every skill participates in the same search, category and reset behavior',()=>{
  const page=library();
  for(const item of skills){
    page.family.value=item.family;
    page.search.value=item.name;
    page.search.input();
    assert.equal(page.visible().length,1,item.slug);
    assert.equal(page.status.textContent,'1 skill');
  }
  page.search.value='no-match-example';
  page.search.input();
  assert(!page.empty.hidden);
  page.reset.click();
  assert(page.empty.hidden&&page.search.focused);
  assert.equal(page.visible().length,12);
  assert.equal(page.family.value,'all');
});

test('adding an agent changes the total and makes it searchable outside the first batch',()=>{
  const entries=[...skills,{name:'New Agent Example',family:'Writing',inputs:['Document'],outputs:['Summary'],outcome:'Check a draft'}];
  const page=library(null,entries);
  assert.equal(page.status.textContent,'12 of '+entries.length+' skills');
  page.expand.click();
  assert.equal(page.visible().length,entries.length);
  page.search.value='New Agent Example';
  page.search.input();
  assert.equal(page.visible().length,1);
});
