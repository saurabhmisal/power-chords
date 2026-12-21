import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {catalog,gui,revision,root} from './gui-build.mjs';
import {evaluate,helpers} from '../gui/helpers.js';
import {getEnhancements} from './gui-enhancements.mjs';
const dir=join(root,'.local');
await mkdir(dir,{recursive:true});
async function evidence(name){
 try{
  const report=JSON.parse(await readFile(join(dir,'gui-'+name+'.json'),'utf8'));
  return report.revision===revision?report:null;
 }catch{return null}
}
const browser=await evidence('browser'),transport=await evidence('transport'),suite=await evidence('regression');
const enhancements=await getEnhancements();
const clean=suite?.status==='passed',integration=transport?.passed?.length===6;
const data=catalog.map(c=>{
 const tool=gui[c.key],checks=evaluate(c,tool,catalog);
 const record=browser?.records?.find(x=>x.skill===c.slug);
 const ok=browser?.failures?.length===0&&record?.checks?.length===6;
 const job=clean&&suite.jobs.includes(c.key)?'Simulated reply, files verified':clean&&suite.denied.includes(c.key)?'Failure path verified':!c.id?'Host handoff':'Unverified';
 return {key:c.key,skill:c.name,slug:c.slug,editor:c.title,description:tool.help,checks,browser:ok?'Pass':'Unverified',browserTests:record?.checks||[],job,manualCases:c.cases,criteria:c.checks,reference:c.sources.map(s=>s.name),live:'Unverified'};
});
const checks=data.flatMap(row=>row.checks),checksPassed=checks.filter(x=>x.pass).length;
const verified=data.filter(row=>row.browser==='Pass').length;
const summary={revision,checksPassed,total:checks.length,verified,workspaces:data.length,regression:suite,transport,enhancements,data};
await writeFile(join(dir,'gui-review.json'),JSON.stringify(summary,null,2));
const {esc:e}=helpers();
const details=(label,items)=>'<details><summary>'+e(label)+'</summary><ul>'+items.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul></details>';
const stats=[
 ['Workspace checks',checksPassed+' / '+checks.length],
 ['Browser workflows',verified+' / '+data.length],
 ['Regression tests',suite?.counts?suite.counts.pass+' / '+suite.counts.tests:'Unverified'],
 ['Source repositories',enhancements.sources.length]
];
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Power Chords · Review</title>
<style>*{box-sizing:border-box}body{background:#fcf4e9;color:#16120f;max-width:1160px;margin:auto;padding:4vw;font:16px/1.55 system-ui}h1,h2,b{line-height:1.12;letter-spacing:-.035em}h1{font-size:clamp(38px,6vw,75px);margin:.35em 0}h2{margin-top:2em}small,a,summary{color:#992e00}small{font: bold 14px monospace}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}section div,article{border:1px solid #c5bbae;border-radius:9px;background:#fffbf4;padding:17px}section b{display:block;font-size:34px}article{margin-block:.65rem;overflow-wrap:anywhere}article h3{margin:0 0 .4em}summary{cursor:pointer;font-weight:650;padding:.4em 0}p{max-width:78ch}nav{display:flex;flex-wrap:wrap;gap:18px}details{margin-top:.45em}li{margin-bottom:.3em}code{word-break:break-all}</style>
<small>POWER CHORDS / LOCAL REVIEW / ${revision}</small><h1>Workspace checks</h1>
<nav><a href="Power-Chords.html">Open the portable app</a><a href="#skills">All workspaces</a><a href="#sources">Source changes</a></nav>
<p>Each editor has an example, a changed input with a known expected result and a handoff to the agent. The browser tests use synthetic data. The test groups overlap and should be read separately.</p>
<section>${stats.map(([k,v])=>'<div><b>'+e(v)+'</b>'+e(k)+'</div>').join('')}</section>
<h2>What the tests establish</h2>
<p>${clean?'The full regression suite passed with no skips. '+suite.jobs.length+' private jobs used simulated model replies and verified the files produced by the runtime. '+suite.denied.length+' tests verified that a missing prerequisite or incomplete result stops the job.':'Full regression evidence is incomplete.'} The three companion workflows use a host handoff. No live model response or installed LLM interface has been certified for this build.</p>
<p>${data.length*2} manual acceptance cases are available under Evaluations. They require an observed result and reviewer checks. Test data entered by browser automation is discarded.</p>
${details(integration?'Private server and simulated integration checks':'Integration results unavailable',transport?.passed||[])}
<h2 id="skills">All workspaces</h2>
${data.map(r=>'<article><h3><a href="Power-Chords.html#'+r.key+'">'+e(r.skill)+'</a> · '+e(r.editor)+'</h3>'+e(r.description)+'<p><b>'+r.checks.filter(x=>x.pass).length+'/'+r.checks.length+' local</b> · Browser '+r.browser+' · '+e(r.job)+'</p>'+details('Checks and agent criteria',[...r.checks.map(x=>(x.pass?'Pass · ':'Fail · ')+x.name),...r.criteria,...r.manualCases.map(x=>x.input+' → '+x.expected)])+'</article>').join('')}
<h2 id="sources">Source changes</h2>
<p>Reference snapshot dated ${e(enhancements.baseline.slice(0,10))}. The comparison uses the local catalog. It does not query remote heads. Adoption stays unverified until a release identifies the behavior and revision included. Future reviews carry open items forward.</p>
${enhancements.sources.map(s=>'<article><details><summary>'+e(s.repository)+' · '+e(s.flags.join(', ')||'No pin changes')+'</summary><p>'+e(s.license)+' · Reviewed <code>'+e(s.reviewed||'unknown')+'</code> · Adopted <code>'+e(s.adopted||'unknown')+'</code></p>'+(s.current?'<a rel="noreferrer" href="'+e(s.reference)+'">Reference '+e(s.current)+'</a>':'Mapping removed')+'<p>'+e(s.affected?.join(', '))+'</p>'+s.pending.map(p=>'<p>'+e([p.decision,p.benefit,p.reason].join(' · '))+'</p>').join('')+'</details></article>').join('')}
<p>First-party reviews cover ${e(enhancements.firstParty.join(', '))}.</p></html>`;
await writeFile(join(dir,'Review.html'),html);
await writeFile(join(dir,'Power-Chords.html'),(await readFile(join(dir,'gui','Power Chords.html'))));
console.log(revision,checksPassed+' checks passed, '+verified+' browser workflows verified, suite '+(suite?.status||'unverified'));
if(!integration||!clean||verified!==data.length||checksPassed!==checks.length)process.exitCode=1;
