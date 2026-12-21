import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ProductSenseAgent} from '../src/agents/product-sense.mjs';
import judgement from '../knowledge/product-judgement/index.cjs';
import core from '../knowledge/product-judgement/core.cjs';
import portable from '../skills/prism/scripts/evidence.cjs';

const agent = new ProductSenseAgent();
const pack = judgement.catalogue();
const rows = [
 ['C34','Roll out my personal prototype to customers?', 'I built a calendar app for myself. It works for me. Can colleagues use it?',
  'How should we recruit new users?', 'Can we certify a private prototype without any supporting evidence?'],
 ['C11','Our test already passes without the fix.', 'The regression check is green on the broken version.',
  'How should we evaluate an AI product?', 'Can we prove a fix from a missing test report?'],
 ['C22','The speaker corrected the host.', 'The guest was unsure. The interviewer said impossible.',
  'How do engineers do code review?', 'The interview is unavailable. What was said?'],
 ['C19','DAU fell after automation. Is this churn?', 'After bots took over, human logins dropped.',
  'How do referral loops affect signups?', 'Can we infer churn from an unavailable report?']
];
for(const [id,positive,paraphrase,near,insufficient] of rows){
 const parent=pack.cards.find(c=>c.id===id);
 const source=parent.annotations?.[0]||parent;
 const key='PCJ:'+id+(parent.annotations?'@'+source.version:'');
 test(id+' routes a matched decision and its paraphrase with precise source boundaries',async()=>{
  for(const question of [positive,paraphrase,source.source_url]){
   const result=await agent.run({question:'/prism sources '+question});
   const {citations,reference_context,trace}=result.knowledge;
   assert.equal(citations[0].id,key);
   assert.equal(citations[0].url,source.source_url);
   assert.equal(trace.evidence_paths[0].source,'source:'+source.source_url);
   assert.deepEqual(portable.inspect({question}).citations,citations);
   for(const value of [source.author,source.locator,source.read_scope,source.lesson,source.limits,source.evidence]){
    assert.ok(result.content.includes(value));
    assert.ok(reference_context.includes(value));
   }
   assert.ok(reference_context.includes('research_candidate'));
   assert.ok(agent.prepare({question:'/product-sense decide '+question}).prompt.includes(key));
  }
 });
 test(id+' withholds the new source on unrelated and insufficient inputs',()=>{
  for(const question of [near,insufficient,'Summarize the book that covers '+positive]){
   const result=agent.prepare({question:'/prism decide '+question});
   assert.ok(!result.knowledge.citations.some(c=>c.url===source.source_url));
   assert.ok(!result.knowledge.reference_context.includes(source.lesson));
  }
  if(parent.annotations){
   const original=judgement.prepareQuestion(parent.source_url);
   assert.ok(original.citations.some(c=>c.url===parent.source_url));
   assert.ok(!original.reference_context.includes(source.lesson));
  }
 });
}
test('the answer validator preserves revision-qualified IDs and rejects a substituted revision',async()=>{
 const question='/prism critique The test already passes without the fix.';
 const key='PCJ:C11@2026.12.19.1';
 const simulated=new ProductSenseAgent({connection:{generate:async({schema})=>{
  const value=Object.fromEntries(schema.required.map(k=>[k,'Synthetic schema check.']));
  value.citation_ids=[key]; value.summary='Synthetic check '+key+'.';
  return {value,receipt:{completed:true}};
 }}});
 const result=await simulated.run({question},{directory:process.cwd()});
 assert.ok(result.content.includes('uber.com/us/en/blog/uber-swe-benchmark/'));
 const generate=simulated.connection.generate;
 simulated.connection.generate=async args=>{
  const reply=await generate(args);
  reply.value.summary='Synthetic check PCJ:C11@2026.12.19.2';
  return reply;
 };
 await assert.rejects(simulated.run({question},{directory:process.cwd()}),/undeclared/);
});
test('annotations cannot add private URLs or claim validation',()=>{
 for(const mutation of [{source_url:'https://mail.google.com/x'},{read_scope:''},{lazo_validated:true},{independent_validation:true},{validation_status:'approved'}]){
  const copy=judgement.catalogue();
  Object.assign(copy.cards.find(c=>c.id==='C11').annotations[0],mutation);
  assert.throws(()=>core.createJudgementEngine(copy),/Invalid annotation/);
 }
});
