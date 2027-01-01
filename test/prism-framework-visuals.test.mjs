import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('Prism cards use exactly one unique accessible decorative visual for every existing framework',async()=>{
 const source=await readFile(new URL('../landing/prism-learn.html',import.meta.url),'utf8');
 const script=source.split('<script>').pop().split('</script>')[0].replace(/route=parse\(\);render\(false\);\s*$/,'');
 vm.runInNewContext(script+`
 assert.equal(Object.keys(frameworkCardVisuals).length,55);
 assert.equal(new Set(Object.values(frameworkCardVisuals)).size,55);
 for(const r of catalogue){
  assert(Object.hasOwn(frameworkCardVisuals,r.id),r.id);
  const visual=frameworkCardVisual(r.id);
  assert.match(visual,/aria-hidden="true"/);
  assert.match(visual,/focusable="false"/);
  assert.doesNotMatch(visual,/<(?:a|script|image|foreignObject)\\b|\\bon[a-z]+=|(?:xlink:)?href=/i);
 }
 for(const mode of ['lesson','exercise']){
  const all=catalogueList(mode,'');
  assert.equal((all.match(/class="framework-mini"/g)||[]).length,55);
  assert.equal((all.match(/class="list-card framework-list-card"/g)||[]).length,55);
  for(const r of catalogue){
   assert(all.includes('data-go="'+(r.hold?'lesson':mode)+'/'+r.route+'"'));
  }
 }
 assert(catalogueList('lesson','Amazon').includes(frameworkCardVisual('TF-002')));
 assert(!catalogueList('lesson','unmatched123').includes('framework-mini'));
 assert.equal(frameworkCardVisual('missing'),'');
 `,{assert,console,window:{addEventListener(){}},document:{addEventListener(){},querySelector(){return {addEventListener(){}}}},location:{hash:''}});
});
