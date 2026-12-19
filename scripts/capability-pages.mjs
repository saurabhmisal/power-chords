import {buildReleasePages} from './release-notes.mjs';
import {skillReviews} from './skill-reviews.mjs';
import {commandList,reviewSection,companionIntro,pageLinks,escape} from './skill-sections.mjs';
import {getSkill,support} from './get-skill.mjs';
import {samples} from './sample-inputs.mjs';
import {appDemo} from './app-demo.mjs';
import {writeFile,mkdir,copyFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {illustration,subjectIcon,actionIcon,workflowStory} from './skill-art.mjs';
import {setupArt,gifControl} from './setup-art.mjs';
import {capabilityUpdates,validateCapabilityUpdates} from './capability-updates.mjs';
import {symbol,experiences,workflowDownload} from './workflow-experience.mjs';
export const plainLabel=value=>value
    .replaceAll('Workflow DAG','Steps and handoffs').replaceAll('Capability bindings','Tools for each step')
    .replaceAll('Authorized knowledge corpus','Documents you can search').replaceAll('Retrieval trace','Where each answer came from')
    .replaceAll('Coverage assessment','What is missing').replaceAll('Input and output schemas','What each step needs and produces')
    .replaceAll('Define failure taxonomy','List the ways an answer can go wrong').replaceAll('Compare revisions on holdouts','Compare versions on new examples');
export {escape};

function pipeline(c,fallback='workflow'){
 return `<details class="wf-method" id="workflow" open><summary>${symbol('workflow')} Pipeline, step by step ${symbol('chevron-down')}</summary>
  <ol>${c.steps.map((step,i)=>`<li><span>${i+1}</span>${symbol(actionIcon(step,fallback))}<div>${escape(step)}</div></li>`).join('')}</ol>
 </details>`;
}

export const statusLabel=()=> 'Agent workflow';
const statusDetail=()=> 'Run in your local Codex workspace, or use the instructions with another equipped agent. Review results before acting.';
const header=prefix=>`<header id="top" class="pc-nav pc-wrap"><a class="pc-brand" href="${prefix}index.html"><img class="pc-brand-icon" src="${prefix}assets/power-chords-loop-pc-icon.png" width="48" height="48" alt=""><span>Power Chords</span></a><nav aria-label="Main navigation"><a href="${prefix}library.html">Workflows</a><a href="${prefix}index.html#pc-how">How it works</a></nav><a class="pc-setup-cta" href="${prefix}index.html#pc-setup">Get started</a></header>`;
export const footer=prefix=>`<footer class="story-footer">
 <div class="foot-inner">
  <div class="foot-links">
   <div class="foot-intro"><a href="https://lazo.tools/"><img src="${prefix}assets/lazo-mark.svg" width="46" height="46" alt="">Lazo</a><p>Workflows for your AI agent.</p></div>
   <nav aria-label="Footer Power Chords"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Power Chords</strong><a href="${prefix}library.html">All workflows</a><a href="${prefix}index.html#pc-how">How it works</a><a href="${prefix}index.html#pc-setup">Get started</a></nav>
   <nav aria-label="Footer Resources"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14"/></svg>Resources</strong>${support()}<a href="${prefix}index.html#pc-setup">Installation guide</a><a href="${prefix}updates/index.html">Release notes</a><a href="${prefix}third-party-notices.html">Licenses &amp; attribution</a></nav>
   <nav aria-label="Footer Explore Lazo"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5a3 3 0 1 1 6 0 3 3 0 0 1-6 0M2 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0M13 19a3 3 0 1 1 6 0 3 3 0 0 1-6 0M8 11l5-4M8 13l5 4"/></svg>Explore Lazo</strong><a href="https://lazo.tools/">Lazo home</a><a href="https://pencil.lazo.tools/">Pencil</a></nav>
  </div>
  <div class="foot-end"><small>© 2026 Lazo</small><a href="https://lazo.tools/terms/">Terms &amp; Conditions</a><a href="https://accounts.lazo.tools/privacy">Privacy</a><a class="up" href="#top">Back to top <svg class="spot" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V4M5 11l7-7 7 7"/></svg></a></div>
 </div>
</footer>`;
const head=(title,description,prefix,canonical,styles)=>`<!doctype html><html data-brand="power-chords" lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="theme-color" content="#fcf4e9"><meta property="og:title" content="${escape(title)} · Power Chords"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="https://powerchords.lazo.tools/${canonical}"><meta property="og:type" content="website"><meta property="og:image" content="https://powerchords.lazo.tools/assets/power-chords-loop-pc-icon.png"><script src="${prefix}analytics.js" defer></script><title>${escape(title)} · Power Chords</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="https://powerchords.lazo.tools/${canonical}"><link rel="icon" href="${prefix}assets/power-chords-favicon-32.png"><link rel="apple-touch-icon" href="${prefix}assets/power-chords-apple-touch-icon.png"><link rel="stylesheet" href="${prefix}${styles["landing.css"]}"><link rel="stylesheet" href="${prefix}${styles["capabilities.css"]}"><link rel="stylesheet" href="${prefix}${styles["workflow.css"]}"><link rel="stylesheet" href="${prefix}${styles["workflow-icons.css"]}"><link rel="stylesheet" href="${prefix}brand-type.css"><link rel="stylesheet" href="${prefix}brand-theme.css"><link rel="stylesheet" href="${prefix}stories.css"><link rel="stylesheet" href="${prefix}${styles["app-demo.css"]}"><script src="${prefix}stories.js" defer></script></head><body id="pc-site">`;
export async function buildCapabilityPages(root,directory,capabilities,styles,{accountOrigin}={}){
 const {bySlug,companions}=await skillReviews(root,capabilities);
 const experience=await experiences(root,capabilities);
 const demos=JSON.parse(await readFile(join(root,'assets/capability-demos/manifest.json'),'utf8'));
 const updates=JSON.parse(await readFile(join(root,'data/capability-updates.json'),'utf8'));
 validateCapabilityUpdates(updates,capabilities);
 await mkdir(join(directory,'capabilities'),{recursive:true});
 await mkdir(join(directory,'assets/capability-demos'),{recursive:true});
 const apps=JSON.parse(await readFile(join(root,'data/app-demos.json'),'utf8'));
 if(Object.keys(apps).length!==capabilities.length)throw Error('Every skill needs its own app demo.');
 const script=(await Promise.all(['capability.js','app-demo.js'].map(file=>readFile(join(root,'landing',file),'utf8')))).join('\n');
 const scriptName=`capability-${createHash('sha256').update(script).digest('hex').slice(0,12)}.js`;
 await writeFile(join(directory,scriptName),script);
 for(const c of capabilities){
  const review=bySlug.get(c.slug);
  const app=apps[c.id];
  const signature=createHash('sha256').update(JSON.stringify([c.name,c.family,c.inputs,c.steps,c.outputs,app.task])).digest('hex');
  if(demos[c.slug]!==signature)throw Error(`Outdated or missing workflow GIF for ${c.name}; regenerate the original demo assets before building.`);
  for(const ext of ['gif','png'])await copyFile(join(root,'assets/capability-demos',c.slug+'.'+ext),join(directory,'assets/capability-demos',c.slug+'.'+ext));
  const view={...c,inputs:c.inputs.map(plainLabel),steps:c.steps.map(plainLabel),outputs:c.outputs.map(plainLabel)};
  const prefix='../../';const path=join(directory,'capabilities',c.slug);await mkdir(path,{recursive:true});
  const demo=`${prefix}assets/capability-demos/${c.slug}`;
  const [source,...values]=samples[c.id];
  const exampleTask=c.id==='45'?'Turn today’s bouquet offer into two short messages.':app.task;
  const sample=values.length===6?[0,2,4].map(i=>values[i]+' · '+values[i+1]):values;
  const prompt=c.id==='45'?'Use the writing skill to draft a WhatsApp message and an email for my flower shop. Customers can reply by 2 pm to get a bouquet delivered today. Keep both drafts for my review.':`Use Power Chords ${c.name}.\n\n${app.task}\n\nFictional sample · ${source}\n${sample.join('\n')}\n\nReturn ${c.outputs.join(', ')}. Show supporting evidence, assumptions, validation and next actions. Ask for my approval before any external write or publication.`;
  const flow=[{label:'INPUT',text:c.inputs.join(' · '),className:'pc-flow-input'},...c.steps.map((text,i)=>({label:`STEP ${String(i+1).padStart(2,'0')}`,text,className:''})),{label:'REVIEW',text:c.validation,className:''},{label:'OUTPUT',text:c.outputs.join(' · '),className:'pc-flow-output'}];
  const related=capabilities.filter(other=>other.family===c.family&&other.id!==c.id).slice(0,3);
  const meta=experience[c.slug],get=workflowDownload(c.slug,accountOrigin);
  const {action,art}=workflowStory(c.id);
  if(c.id==='45'){
    view.inputs=['Your offer','How you usually write','Customer feedback','Your audience'];
    view.outputs=['Campaign outline','Drafts for each channel','Ideas for images and other assets'];
    view.outcome='Turn one offer into an email and a WhatsApp message';
  }
  const stages=[
    ['inputs-heading',view.inputs.length,'input',view.inputs[0]],
    ['workflow',view.steps.length,'step',action],
    ['outputs-heading',view.outputs.length,'output',view.outputs[0]]
  ];
  if(c.id==='45')stages[1][3]='Write both messages';
  const journey=stages.map(([target,count,noun,label],i)=>`<li><a href="#${target}">${art[i]}<span>${count} ${noun}${count===1?'':'s'}</span><strong>${escape(label)}</strong></a></li>`).join('');
  const inputList=view.inputs.map((label,i)=>`<li><span class="wf-input-icon">${symbol(subjectIcon(label))}</span><div><h3>${escape(label.charAt(0).toUpperCase()+label.slice(1))}</h3><p>${escape(meta.sources[i])}.</p></div></li>`).join('');
  const steps=[['download','Get the skill','Choose your app and download the file.'],['chat','Open a chat','Follow the setup steps for your app.'],['notes','Try it','Add your details and check the result.']];
  const html=head(c.name,c.outcome+'.',prefix,`capabilities/${c.slug}/`,styles)+header(prefix).replace(prefix+'index.html#pc-setup','#use-it')+`<main class="pc-wrap wf-page" data-workflow="${escape(c.slug)}">
   <nav class="pc-breadcrumb" aria-label="Breadcrumb"><a href="../../library.html">${symbol('arrow-left')} All workflows</a><span aria-hidden="true">/</span><span>${escape(c.family)}</span></nav>
   <section class="wf-hero" aria-labelledby="workflow-title"><div class="wf-hero-copy"><span class="wf-family-mark">${symbol(meta.icon)}</span><p class="pc-eyebrow">${escape(c.family)}</p><h1 id="workflow-title">${escape(c.core_name)} <em>${escape(c.brand_word)}</em></h1><p class="wf-outcome">${escape(view.outcome)}.</p><ol class="wf-journey" aria-label="Workflow overview">${journey}</ol>${pageLinks()}</div>
   <aside class="wf-download-card" aria-label="Get this workflow">${illustration(c)}<h2>Use this skill</h2><p>Choose ChatGPT, Claude, Codex or Gemini.</p><a class="pc-button pc-primary wf-download" href="#use-it">${symbol('plug')} Choose your app</a><a data-analytics-cta="download" href="${escape(get)}">Download just this skill</a><a data-analytics-cta="download" href="${accountOrigin}/signup?product=power-chords&amp;format=all">All 52 skills (ZIP)</a></aside></section>
   ${appDemo(c,app,meta.icon)}
   <div class="wf-directions"><ol class="wf-start" aria-label="How to use this workflow">${steps.map(([scene,title,body],i)=>`<li>${setupArt(scene,prefix)}<div><h2><span class="wf-step-number">${String(i+1).padStart(2,'0')}</span>${title}</h2><p>${body}</p></div></li>`).join('')}</ol></div>
   <section class="wf-preparation" aria-labelledby="inputs-heading"><div><p class="pc-eyebrow">${symbol('files')} INPUTS</p><h2 id="inputs-heading">What to bring</h2><p class="wf-section-note">Add these in your AI agent when you start.</p><ul class="wf-inputs">${inputList}</ul></div><aside class="wf-results"><p class="pc-eyebrow">${symbol('file-check')} OUTPUTS</p><h2 id="outputs-heading">What you’ll get</h2><ul>${view.outputs.map(text=>`<li>${symbol(subjectIcon(text,'file-check'))}<span>${escape(text.charAt(0).toUpperCase()+text.slice(1))}</span></li>`).join('')}</ul><p>Check the sources and review the result. Some tasks need extra tools in your app.</p><div class="wf-privacy-note">${symbol('lock-keyhole')}<span>Share only what your AI app is allowed to use.</span></div></aside></section>
   <section class="wf-use" id="use-it" aria-labelledby="use-heading"><div class="wf-section-heading"><div><p class="pc-eyebrow">${symbol('plug')} SETUP</p><h2 id="use-heading">Get this skill</h2></div></div>${getSkill(accountOrigin,c.slug)}</section>
   ${commandList(c,review)}
   <section class="wf-example" id="example" aria-labelledby="example-heading"><div><p class="pc-eyebrow">${symbol('messages-square')} EXAMPLE</p><h2 id="example-heading">Try this prompt</h2><p class="wf-example-request">${escape(exampleTask)}</p><p class="wf-section-note">Replace this example with your task and sources.</p><button class="pc-button" type="button" data-copy-prompt>${symbol('copy')}<span>Copy starter prompt</span></button><p data-copy-status role="status" class="wf-copy-status"></p><pre class="wf-starter" id="pc-example-prompt">${escape(prompt)}</pre></div><figure class="pc-demo"><picture><source data-reduced-poster media="(prefers-reduced-motion: reduce)" srcset="${demo}.png"><img data-demo-image data-gif="${demo}.gif" data-poster="${demo}.png" src="${demo}.gif" width="1120" height="630" alt="Illustrated ${escape(c.name)} workflow: ${escape(view.inputs[0])} through ${escape(view.steps[0].toLowerCase())} to ${escape(view.outputs[0].toLowerCase())}."></picture><figcaption><span>Illustrated workflow · <a data-open-diagram href="${demo}.png" target="_blank" rel="noopener noreferrer" aria-label="Open full-size workflow diagram">Open diagram ↗</a></span><button class="wf-motion" type="button" data-demo-toggle aria-pressed="true">Pause animation</button></figcaption></figure></section>
   <dialog class="workflow-viewer" aria-label="Workflow diagram"><div class="diagram-tools"><button type="button" data-diagram-zoom aria-pressed="false">Zoom in</button><button type="button" autofocus data-diagram-close>Close ×</button></div><div class="diagram-viewport"><img alt="${escape(c.name)} diagram" width="1120" height="630"></div></dialog>
   ${pipeline(view,meta.icon)}
   ${reviewSection(c,review)}
   <details class="wf-review-history"><summary>${symbol('calendar-clock')} Latest workflow review ${symbol('chevron-down')}</summary>${capabilityUpdates(c,updates)}</details>
   <section class="wf-related" aria-labelledby="related-heading"><div class="wf-section-heading"><h2 id="related-heading">${symbol('route')} Related workflows</h2><a href="../../library.html">All workflows ${symbol('arrow-right')}</a></div><div>${related.map(item=>`<a href="../${item.slug}/index.html">${illustration(item)}<strong><span class="wf-related-icon">${symbol(experience[item.slug].icon)}</span>${escape(item.name)}</strong><span>${escape(item.outcome)}.</span>${symbol('arrow-right')}</a>`).join('')}</div></section>
   </main>`+footer(prefix)+`<script src="../../${scriptName}" defer></script></body></html>`;
  await writeFile(join(path,'index.html'),html);
 }
 await buildReleasePages(root,directory,{head,header,footer,styles});
 for(const c of companions){
   const review=bySlug.get(c.slug);
   const path=join(directory,'workflows',c.slug);
   await mkdir(path,{recursive:true});
   const html=head(c.name,c.outcome,'../../',`workflows/${c.slug}/`,styles)
     +header('../../').replace('../../index.html#pc-setup','#use-it')
     +`<main class="pc-wrap wf-page" data-workflow="${escape(c.slug)}">
       <nav class="pc-breadcrumb" aria-label="Breadcrumb"><a href="../../library.html">${symbol('arrow-left')} All workflows</a></nav>
       ${companionIntro(c)}
       ${commandList(c,review)}
       ${pipeline(c)}
       ${reviewSection(c,review)}
       </main>`+footer('../../')+`<script src="../../${scriptName}" defer></script></body></html>`;
   await writeFile(join(path,'index.html'),html);
 }
 const license=await readFile(join(root,'LICENSE'),'utf8');
 const notices=(await readFile(join(root,'THIRD_PARTY_NOTICES.md'),'utf8'))
   .replace(/\[([^\]]+)\]\(https:\/\/github\.com\/([^/]+)\/([^)]+)\)/gi,'$2/$3')
   .replace(/https:\/\/github\.com\//gi,'').replace('Attribution / URL','Attribution');
 await writeFile(join(directory,'third-party-notices.html'),head('Licenses & attribution','Power Chords authorship and third-party license notices.','','third-party-notices.html',styles)+header('')+`<main class="pc-wrap pc-detail"><h1>Licenses & attribution</h1><p>Power Chords owns its original product experience, capability names, documentation, diagrams and illustrative animations. Independent open-source projects retain their original rights and licenses.</p><h2>MIT license</h2><pre class="pc-notices">${escape(license)}</pre><h2>Third-party credits</h2><pre class="pc-notices">${escape(notices)}</pre></main>`+footer('')+'</body></html>');
}
