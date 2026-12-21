import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {ProductSenseAgent,productSenseCoverage,productSenseDefinition} from '../src/agents/product-sense.mjs';

class Element {
 constructor(){this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.children=[];this.handlers={};}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];}
 get lastElementChild(){return this.children.at(-1);}
 addEventListener(name,handler){this.handlers[name]=handler;}
 focus(){}
 set innerHTML(value){throw Error('The client must not render model or source text as HTML.');}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('Prism client renders actual evidence packets and prevents disconnected analysis',async()=>{
 const script=await readFile(new URL('../public/agents/prism.js',import.meta.url),'utf8');
 const nodes=new Map();const node=selector=>{if(!nodes.has(selector))nodes.set(selector,new Element());return nodes.get(selector);};
 node('#operation').value='decide';const agent=new ProductSenseAgent();const requests=[];
 const context=createContext({document:{querySelector:node,querySelectorAll:()=>[],createElement:()=>new Element()},fetch:async(path,options={})=>{
  requests.push(path);let result;
  if(path==='/api/agents')result={agents:[productSenseDefinition()],coverage:productSenseCoverage(),runs:[]};
  else if(path.endsWith('/connection'))result={connected:false};
  else result=agent.prepare(JSON.parse(options.body));
  return {ok:true,json:async()=>result};
 }});
 runInContext(script,context);await tick();await tick();
 assert.equal(node('#card-count').textContent,23);assert.equal(node('#run').disabled,true);
 assert.equal(node('#coverage-body').children.length,productSenseCoverage().families.length);
 node('#question').value='/prism decide How should we evaluate an AI product?';
 await node('#prepare').handlers.click();await tick();await tick();
 assert.equal(node('#result-state').textContent,'Evidence prepared');
 assert.match(node('#result-note').textContent,/No model ran/);
 assert(node('#source-cards').children.some(card=>card.children[0].textContent.startsWith('C11')));
 node('#operation').value='sources';node('#question').value='/prism decide A decision';node('#question').handlers.input();
 assert.equal(node('#run').disabled,true,'The command, not a stale dropdown, determines whether a model is needed.');
 node('#question').value='/prism refresh';node('#question').handlers.input();assert.equal(node('#run').disabled,false);
 node('#prism-form').handlers.submit({preventDefault(){}});await tick();await tick();
 assert.equal(node('#result-state').textContent,'Local inspection');
 assert.match(node('#result-content').textContent,/Unpublished research backlog/);
 assert(requests.includes('/api/agents/run'));
});
