import {fullRunSummary,loadLatest} from './live-results.mjs';
import {readFile, readdir, stat} from 'node:fs/promises';
import {join} from 'node:path';
import {coverageFor} from './skill-coverage.mjs';

// These two installs carry local dependencies. Neither is part of the 52-skill ZIP.
function companionSkills(editorialCases) {
  return [
    {
      slug:'no-ai-slop', name:'No AI Slop',
      outcome:'Edit or audit a passage while preserving its facts, voice and scope.',
      inputs:['A draft', 'An editing or audit request', 'Constraints on wording and scope'],
      steps:['Read the bundled editorial policy.', 'Identify the requested operation and passage.', 'Edit only supported issues or report findings for an audit.', 'Compare the result with the source and the editorial checklist.'],
      outputs:['An edit or a list of findings, as requested'],
      validation:'Keep quotations, numbers and uncertainty intact',
      checks:['Compare names, numbers and qualifications with the original sentence.', 'For an audit, quote the issue and leave the draft intact.'],
      cases:['preserve-uncertainty','audit-only'].map(id=>{
        const c=editorialCases.find(item=>item.id===id);
        return {input:c.request+' “'+c.input+'”',expected:c.expected};
      }),
      coverage:{
        route:'The agent reads the policy and review checklist. The Power Chords runtime also adds the policy to its Codex prompts.',
        automated:'Tests check the policy fingerprint, installation and prompt assembly. The runtime rejects a missing or changed policy.',
        limit:'A reviewer still needs to judge whether the edit preserves the writer’s voice. The bundled cases describe expected behavior.',
        files:['test/no-ai-slop.test.mjs','src/runtime/editorial-policy.mjs','workflows/no-ai-slop/cases.json']
      },
      setup:'Keep the policy, checklist and case files together. Your agent needs access to the installed folder.'
    },
    {
      slug:'reel-to-knowledge', name:'ReverseReel',
      outcome:'Turn a short video into a searchable note with timestamps.',
      inputs:['A permitted clip up to three minutes long', 'Captions or local speech recognition'],
      steps:['Check media access, file size and duration.', 'Read captions or transcribe the audio locally.', 'Extract timestamped passages and optional on-screen text.', 'Save a Markdown note and index the passages in SQLite.', 'Search for a phrase and compare the timestamp with the clip.'],
      outputs:['A Markdown note with its source and timestamps', 'Searchable passages in a local index'],
      validation:'Treat claims in the video as claims from the source',
      checks:['Play the clip at each quoted timestamp and check the wording.', 'Search for a distinctive phrase and verify it opens the same note.'],
      cases:[
        {input:'Index a three-second test clip twice. Its caption at 00:01.300 says “Measure activation before launch.” Search for “activation”.',expected:'The phrase appears in one note at 00:01. The second import returns the same note as a duplicate.'},
        {input:'Import a new silent test clip with no captions and local speech recognition disabled.',expected:'Stop with a missing captions error. Do not save a transcript or index a new note.'}
      ],
      coverage:{
        route:'A local command or MCP tool reads the media, extracts passages and writes the note and search index on your computer.',
        automated:'Tests check caption timing and note references. With ffmpeg installed, a generated clip tests missing captions, import, search and duplicate detection.',
        limit:'A local caption test cannot establish the accuracy of speech recognition or access to a hosted clip.',
        files:['workflows/reel-to-knowledge/test.mjs','workflows/reel-to-knowledge/core.mjs']
      },
      setup:'Use a terminal-enabled agent with Node.js 24, ffmpeg and ffprobe. Supply captions or configure local speech recognition. Links also require yt-dlp.'
    }
  ];
}

export function validateReview(skill, review) {
  const validText = x => typeof x==='string' && x.trim().length > 0;
  const pair = items => Array.isArray(items) && items.length===2 && items.every(validText) && items[0].trim()!==items[1].trim();
  if(!review || review.slug!==skill.slug || !pair(review.checks) || !Array.isArray(review.cases) ||
     !pair(review.cases.map(c=>c?.input)) || !pair(review.cases.map(c=>c?.expected)) ||
     !['route','automated','limit'].every(key=>validText(review.coverage?.[key])) ||
     !Array.isArray(review.coverage.files) || !review.coverage.files.length)
    throw Error('Incomplete skill review for '+skill.slug);
}

export async function skillReviews(root, capabilities) {
  const json=async path=>JSON.parse(await readFile(join(root,path),'utf8'));
  const reviews=await json('data/skill-evals.json');
  const snapshot=await json('data/skill-live-results.json');
  const fullRun=fullRunSummary(snapshot);
  const live=await loadLatest(snapshot);
  const companions=companionSkills(await json('workflows/no-ai-slop/cases.json'));
  const skills=[...capabilities,...companions];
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
    const dir=c.id?'capabilities':'workflows';
    const source=await readFile(join(root,dir,c.slug,'SKILL.md'),'utf8');
    const name=source.match(/^---\nname: ([a-z0-9-]+)\n/)?.[1];
    if(name!=='power-chords-'+c.slug || name.length>64 || bySlug.has(c.slug) ||
       /^(?:user-invocable: false|disable-slash-command: true)$/m.test(source.split('\n---\n')[0]))
      throw Error('Check the installed name and invocation settings for '+c.slug);
    if(c.id) {
      const steps=c.steps.map((step,i)=>`${i+1}. ${step}`).join('\n');
      if(!source.includes('## Steps\n\n'+steps+'\n') ||
         ![...c.inputs,...c.outputs,c.validation].every(text=>source.includes(text)))
        throw Error('The instructions no longer match the pipeline for '+c.slug);
    }
    const review=c.id?{...reviews[c.id],coverage:coverageFor(c.id),live:live.get(c.id),fullRun}:c;
    validateReview(c,review);
    for(const file of review.coverage.files)evidenceFiles.add(file);
    bySlug.set(c.slug,{...review,name});
  }
  for(const file of evidenceFiles) {
    if(!/^(src|test|scripts|workflows|data)\/[\w./-]+$/.test(file) || file.includes('..') ||
       !(await stat(join(root,file))).isFile())throw Error('Invalid check reference for '+file);
  }
  return {bySlug,companions};
}
