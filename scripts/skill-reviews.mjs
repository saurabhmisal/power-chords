import {fullRunSummary,loadLatest} from './live-results.mjs';
import {readFile, readdir, stat} from 'node:fs/promises';
import {join} from 'node:path';
import {instructionsPath} from './skill-catalog.mjs';
import {coverageFor} from './skill-coverage.mjs';

export function validateReview(skill, review) {
  const validText = x => typeof x==='string' && x.trim().length > 0;
  const pair = items => Array.isArray(items) && items.length===2 && items.every(validText) && items[0].trim()!==items[1].trim();
  if(!review || review.slug!==skill.slug || !pair(review.checks) || !Array.isArray(review.cases) ||
     !pair(review.cases.map(c=>c?.input)) || !pair(review.cases.map(c=>c?.expected)) ||
     !['route','automated','limit'].every(key=>validText(review.coverage?.[key])) ||
     !Array.isArray(review.coverage.files) || !review.coverage.files.length)
    throw Error('Incomplete skill review for '+skill.slug);
}

export async function skillReviews(root,{capabilities,skills}) {
  const json=async path=>JSON.parse(await readFile(join(root,path),'utf8'));
  const reviews=await json('data/skill-evals.json');
  const snapshot=await json('data/skill-live-results.json');
  const fullRun=fullRunSummary(snapshot);
  const live=await loadLatest(snapshot);
  const bySlug=new Map();
  if(Object.keys(reviews).length!==capabilities.length)throw Error('Unexpected evaluation count.');
  for(const folder of ['capabilities','workflows']){
    const known=new Set(skills.filter(c=>Boolean(c.id)===(folder==='capabilities')).map(c=>c.slug));
    for(const item of await readdir(join(root,folder),{withFileTypes:true})){
      if(item.isDirectory() && !known.has(item.name) && (await readdir(join(root,folder,item.name))).includes('SKILL.md'))
        throw Error('Missing skill page for '+item.name);
    }
  }
  const evidenceFiles=new Set();
  for(const c of skills) {
    const file=c.id?'capabilities/'+c.slug+'/SKILL.md':instructionsPath(c.slug);
    const source=await readFile(join(root,file),'utf8');
    const name=source.match(/^---\nname: ([a-z0-9-]+)\n/)?.[1];
    if(name!==(c.slug==='prism'?'prism':'power-chords-'+c.slug) || name.length>64 || bySlug.has(c.slug) ||
       /^(?:user-invocable: false|disable-slash-command: true)$/m.test(source.split('\n---\n')[0]))
      throw Error('Check the installed name and invocation settings for '+c.slug);
    if(c.id) {
      const steps=c.steps.map((step,i)=>`${i+1}. ${step}`).join('\n');
      if(!source.includes('## Steps\n\n'+steps+'\n') ||
         ![...c.inputs,...c.outputs,c.validation].every(text=>source.includes(text)))
        throw Error('The instructions no longer match the pipeline for '+c.slug);
    }
    const review=c.id?{...reviews[c.id],coverage:coverageFor(c.id),live:live.get(c.id),fullRun}:{...c};
    if(!c.id && c.cases.some(test=>test.caseId)){
      const examples=await json('workflows/'+c.slug+'/cases.json');
      review.cases=c.cases.map(test=>{
        if(!test.caseId)return test;
        const entry=examples.find(item=>item.id===test.caseId);
        if(!entry)throw Error('Missing review case for '+c.slug);
        return {input:entry.request+' “'+entry.input+'”',expected:entry.expected};
      });
    }
    validateReview(c,review);
    for(const file of review.coverage.files)evidenceFiles.add(file);
    bySlug.set(c.slug,{...review,name});
  }
  for(const file of evidenceFiles) {
    if(!/^(src|test|scripts|workflows|data)\/[\w./-]+$/.test(file) || file.includes('..') ||
       !(await stat(join(root,file))).isFile())throw Error('Invalid check reference for '+file);
  }
  return {bySlug};
}
