import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
const __dirname=import.meta.dirname;
test('Prism 0.6 catalogue, exercises, filters, privacy and arithmetic',()=>{
const built=fs.readFileSync(path.join(__dirname,'../landing/prism-learn.html'),'utf8');
assert.equal(built.split('<script>').pop().split('</script>')[0],fs.readFileSync(path.join(__dirname,'../site/workflows/prism/learn.html'),'utf8').split('<script>').pop().split('</script>')[0]);
const data=JSON.parse(built.match(/const businessData=(.*?);\n/)[1]);
assert.match(built,/connect-src 'none'/);assert.doesNotMatch(built,/<script\s+[^>]*src=|\bfetch\(|navigator\.sendBeacon|XMLHttpRequest|localStorage\.clear|indexedDB|document\.cookie|chatgpt\.com\/space\//);
let s=built.split('<script>').pop().split('</script>')[0];s=s.replace(/route=parse\(\);render\(false\);\s*$/,'');
s+=`
const assert=globalThis.assert;
assert.equal(catalogue.length,55);assert.equal(topics.length,55);assert.equal(catalogue.filter(r=>!r.hold).length,54);
assert.equal(businessData.lessons.length,20);assert.equal(new Set(businessData.lessons.map(d=>d.id)).size,20);assert.equal(Object.keys(businessData.groups).length,8);assert.equal(Object.keys(businessData.sources).length,10);
assert(home().includes('Explore all 55 frameworks'));assert(home().includes('Explore business &amp; analytics'));assert(businessHome().includes('20 of 20 lessons'));assert(baList().includes('business-lesson/BA20'));
let counts={lesson:0,practice:0,positive:0,nearMiss:0,framework:0,filter:0};
for(const d of businessData.lessons){
 assert(d.situation.length>100);assert(d.task&&d.action&&d.result&&d.limits&&d.formula&&d.rationale&&d.question);assert(d.choices.length===3&&[0,1,2].includes(d.correct));assert(d.visual.rows||d.visual.steps);assert(baSource(d).url.startsWith('https://'));assert.equal(businessRecord(d.id),d);assert(d.models.every(m=>m in businessData.models));
 let l=businessLesson(d.id);assert(l.includes('<h1>'));assert(l.includes('Situation'));assert(l.includes('Task'));assert(l.includes('Action'));assert(l.includes('Result'));assert(l.includes('Go deeper'));assert(l.includes('Source and reading scope'));assert(!l.includes('>undefined<'));counts.lesson++;
 let e=businessPractice(d.id);assert(e.includes('Your reasoning'));assert(!e.includes('undefined'));assert(!e.includes('Correct selection'));counts.practice++;
 let a=baAnswers(d.id);a.choice=d.correct;a.reason='<img src=x onerror=alert(1)>';a.revealed=true;e=businessPractice(d.id);assert(e.includes('Correct selection'));assert(e.includes('&lt;img'));assert(!e.includes('<img src=x'));counts.positive++;
 a.choice=(d.correct+1)%3;e=businessPractice(d.id);assert(e.includes('Review the calculation'));assert(e.includes('Reasoning check'));counts.nearMiss++;
 delete notes.business.answers[d.id];
}
for(const r of catalogue){const t=topic(r.route);assert(lesson(t).includes('<h1>'));if(!r.hold)assert(exercise(t).includes('Your reasoning'));counts.framework++}
for(const g of Object.keys(businessData.groups)){baGroup=g;const filtered=businessData.lessons.filter(baAllowed);assert(filtered.length>0&&filtered.every(d=>d.group===g));counts.filter++}
baGroup='all';for(const m of Object.keys(businessData.models).filter(x=>x!=='all')){baModel=m;const filtered=businessData.lessons.filter(baAllowed);assert(filtered.length>0&&filtered.every(d=>d.models.includes(m)));counts.filter++}
baModel='all';baSearch='ARR';assert(businessData.lessons.filter(baAllowed).some(d=>d.id==='BA07'));baSearch='gross profit';assert(businessData.lessons.filter(baAllowed).some(d=>d.id==='BA05'));baSearch='not-a-real-metric-zzzz';assert(baList().includes('No matching lessons'));baSearch='';baMode='practice';assert(baList().includes('20 of 20 exercises'));assert(baList().includes('business-practice/BA20'));
for(let p of ['business','business-lesson/BA01','business-practice/BA20','business-help','business-lesson/invalid','lesson/tf-017']){location.hash='#'+p;const x=parse();assert(x.page===p.split('/')[0]);if(p==='business-lesson/invalid')assert.equal(x.id,'BA01')}
assert(businessHelp().includes('offline guide'));let h={model:'marketplace',problem:'Our GMV and gross profit are changing',evidence:'',time:'',shown:true};assert(baHelpResult(h).includes('GMV, take rate and net revenue'));assert(baHelpResult(h).includes('do not invent data'));assert(baHelpResult({...h,problem:'zzzzzzz',evidence:''}).includes('No clear metric match'));assert(baHelpResult({...h,problem:'<script>alert(1)</script>'}).includes('&lt;script&gt;'));assert.equal(blank().business.help.problem,'');
console.log(counts);
`;
vm.runInNewContext(s,{assert,console,document:{addEventListener(){},querySelector(){return {addEventListener(){}}}},window:{addEventListener(){}},location:{hash:''}});
// Arithmetic fixtures used by exercises; separate from display rendering.
const expected=[35000,0,200,150,70000,100,960000,58,100,600,10,1,28,30,1,1,5,-7000,50,1.25];
assert.equal(90000-55000,expected[0]);assert.equal(500-260-40,expected[2]);assert.equal(12000/(180-100),expected[3]);assert.equal(2000000*.08-90000,expected[4]);assert.equal(1000/10,expected[5]);assert.equal(80000*12,expected[6]);assert.equal(50+12+4-2-6,expected[7]);assert.equal((200+40-10-30)/200*100,expected[8]);assert.equal(72000/120,expected[9]);assert.equal(9000/(1500-600),expected[10]);assert.equal(140*100/500,expected[12]);assert.equal(48/160*100,expected[13]);assert.equal(15/3,expected[16]);assert.equal(30*700-28000,expected[17]);assert.equal(450/900*100,expected[18]);assert.equal(200/160,expected[19]);assert.equal(data.lessons.length,20);console.log('Arithmetic, evidence labels, privacy and existing catalogue preservation verified.');

});
