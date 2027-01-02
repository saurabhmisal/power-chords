import {hostedPrism,allowedConnections} from '../scripts/prism-sync.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

const root=join(import.meta.dirname,'..');
const read=p=>readFile(join(root,p),'utf8');

test('Prism learning UI retains the offline source and adds optional hosted sync',async()=>{
  const source=await read('landing/prism-learn.html');
  const built=await read('site/workflows/prism/learn.html');
  const existing=await read('site/workflows/prism/index.html');
  assert.match(existing,/href="learn.html">Explore a way to think/);
  assert.match(existing,/href="#composer">Work through a question/);
  assert.match(built,/rel="canonical" href="https:\/\/powerchords\.lazo\.tools\/workflows\/prism\/learn\.html"/);
  assert.match(await read('site/sitemap.xml'),/https:\/\/powerchords\.lazo\.tools\/workflows\/prism\/learn\.html/);
  assert.match(source,/href="Prism.html"/);
  assert.equal(await hostedPrism(root,await read('skills/prism/Prism.html')),await read('site/workflows/prism/Prism.html'));
  assert.match(source,/connect-src 'none'/);
  assert.ok(built.includes('connect-src '+allowedConnections));
  assert.doesNotMatch(source,/<script\s+[^>]*src=|\bfetch\(|navigator\.sendBeacon|XMLHttpRequest|localStorage\.clear|indexedDB|document\.cookie|chatgpt\.com\/space\/|127\.0\.0\.1|Private preview/);
  assert.match(source,/does not send your answers/);
  const script=source.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(()=>new Function(script));
});
test('four new teaching contexts contain distinct original examples and authored practice',async()=>{
 const html=await read('landing/prism-learn.html');
 const data=JSON.parse(html.match(/const audiences=(\{[^\n]+\});/)[1]);
 assert.deepEqual(Object.keys(data).sort(),['build','business','product','study']);
 const all=new Set();
 for(const context of Object.values(data)){
   for(const idea of ['frame','belief','choice','backwards']){
     const {example,exercise}=context[idea];
     assert(example.title&&example.scenario&&example.reason);
     assert(!all.has(example.title));all.add(example.title);
     assert(exercise.scenario&&exercise.prompt&&exercise.hints.length&&exercise.worked);
   }
 }
 assert.equal(all.size,16);
});
