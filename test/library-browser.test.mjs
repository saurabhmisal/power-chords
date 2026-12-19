import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../landing/landing.js',import.meta.url),'utf8');
const {capabilities}=JSON.parse(readFileSync(new URL('../data/capability-guides.json',import.meta.url),'utf8'));

function library(state){
  const node=props=>({
    hidden:false,value:'',addEventListener(event,fn){this[event]=fn;},
    focus(){this.focused=true;},scrollIntoView(){this.scrolled=true;},...props
  });
  const cards=capabilities.map(c=>node({
    dataset:{family:c.family,keywords:[...c.inputs,...c.outputs].join(' ')},
    querySelector(sel){return sel==='h3 a'?this:{textContent:sel==='h3'?c.name:c.outcome};}
  }));
  const extras=['No AI Slop','ReverseReel'].map(textContent=>node({textContent,dataset:{extra:''}}));
  const search=node(),family=node({value:'all',options:[{value:'all'},{value:'Additional workflows'}]});
  const more=node(),expand=node(),reset=node(),empty=node(),status=node();
  const fields={'#pc-library-search':search,'#pc-library-family':family,
    '[data-more]':more,'[data-expand]':expand,'#pc-library-reset':reset,
    '.catalog-paging':node(),'#pc-library-results':status,'#pc-library-empty':empty,'#skill-extras':node()};
  const root={querySelector:s=>fields[s],querySelectorAll:s=>s==='.capability-card'?cards:extras};
  const history={state,replaceState(next){this.state=next;}};
  runInNewContext(source,{document:{getElementById:()=>root},history,window:node()});
  return {search,family,more,expand,reset,empty,status,history,extras,visible:()=>cards.filter(c=>!c.hidden)};
}

test('the library reveals batches, restores the last view and searches beyond the visible cards',()=>{
  const page=library();
  assert.equal(page.visible().length,12);
  page.more.click();
  assert.equal(page.visible().length,24);
  assert(page.visible()[12].focused);
  assert.equal(library(page.history.state).visible().length,24);
  page.expand.click();
  assert.equal(page.visible().length,52);
  assert(page.more.hidden);
  page.expand.click();
  assert.equal(page.visible().length,12);
  page.search.value=capabilities.at(-1).name;
  page.search.input();
  assert.equal(page.visible().length,1);
  assert(page.extras.every(c=>c.hidden));
  assert.equal(library(page.history.state).visible().length,1);
});

test('the two separate workflows are searchable, resettable and excluded from the skill count',()=>{
  const page=library();
  page.family.value='Additional workflows';
  page.family.change();
  assert(page.extras.every(c=>!c.hidden));
  assert.equal(page.visible().length,0);
  assert.equal(page.status.textContent,'2 additional workflows');
  page.search.value='reverse';
  page.search.input();
  assert.equal(page.status.textContent,'1 additional workflow');
  page.search.value='no-match-example';
  page.search.input();
  assert(!page.empty.hidden);
  page.reset.click();
  assert(page.empty.hidden&&page.search.focused);
  assert.equal(page.visible().length,12);
  assert.equal(page.family.value,'all');
});
