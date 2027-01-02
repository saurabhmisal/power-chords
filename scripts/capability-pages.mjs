import {taskTitle} from './task-titles.mjs';
import {editorHref} from './editor-links.mjs';
import {prismPage} from './prism-page.mjs';
import {templateFor,renderTemplate} from './workflow-templates.mjs';
import {buildReleasePages} from './release-notes.mjs';
import {skillReviews} from './skill-reviews.mjs';
import {commandList,reviewSection,companionIntro,liveActivity,editorButton,firstVisit,useCases,escape} from './skill-sections.mjs';
import {getSkill,support} from './get-skill.mjs';
import {samples} from './sample-inputs.mjs';
import {appDemo} from './app-demo.mjs';
import {readdir,rm,writeFile,mkdir,copyFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {illustration,subjectIcon,actionIcon,workflowStory,outputArt,reviewArt} from './skill-art.mjs';
import {setupArt} from './setup-art.mjs';
import {capabilityUpdates,validateCapabilityUpdates} from './capability-updates.mjs';
import {symbol,experiences} from './workflow-experience.mjs';
// Keep specialist terms searchable in the library, but explain them in the guide.
const readerLabels=new Map([
  ['Target customer segment','Customers you want to reach'],
  ['Market sizing memo','A short summary of likely demand'],
  ['TAM/SAM/SOM scenarios','Total market, reachable customers and likely buyers'],
  ['assumption register','List of assumptions to verify'],
  ['Define a precise addressable customer segment','Describe exactly who could buy the product'],
  ['Compare top-down and bottom-up sizing','Compare the share of the wider market with a count of potential customers'],
  ['Run low-base-high scenarios','Compare low, expected and high estimates'],
  ['Competitor URLs or feature matrices','Competitor links or feature comparisons'],
  ['open-items ledger','Unanswered questions and next steps'],
  ['Opportunity solution tree','Diagram linking problems to possible solutions'],
  ['Normalized document index','Document index in a consistent format'],
  ['sample schema','Example showing the fields and their formats'],
  ['Structured extraction JSON','Extracted fields in a JSON file'],
  ['field-confidence report','Fields that need a second look'],
  ['Entity-relationship graph','Map of people, things and their connections'],
  ['provenance map','Sources for each connection'],
  ['PRD','Product requirements document (PRD)'],
  ['acceptance criteria','Conditions the feature must meet'],
  ['swimlane','Diagram showing who handles each step'],
  ['pain-point inventory','List of obstacles'],
  ['North-star metric','Main measure of success'],
  ['customer impact signals','Evidence of how customers are affected'],
  ['implementation estimates','Estimated work to build each idea'],
  ['event instrumentation plan','Plan for tracking actions'],
  ['payloads','Examples of data the apps exchange'],
  ['throughput expectations','How much work the system must handle'],
  ['reproduction','Steps that trigger the bug'],
  ['rollback plan','Plan to restore the previous version'],
  ['reporting cadence','How often to update the report'],
  ['Event schema','Events you track and the fields you record'],
  ['cohorts','Groups of users to compare'],
  ['rubrics','Scoring rules'],
  ['sensitivity table','Table showing how each assumption changes the forecast'],
  ['diarization needs','Whether to label each speaker'],
  ['desired stems','Audio tracks to separate'],
  ['Isolated stems','Separate audio tracks'],
  ['guardrail metrics','Measures that must not get worse'],
  ['Geocoded data','Data with map coordinates']
]);
export const plainLabel=value=>readerLabels.get(value)??value
    .replaceAll('Workflow DAG','Steps and handoffs').replaceAll('Capability bindings','Tools for each step')
    .replaceAll('Authorized knowledge corpus','Documents you can search').replaceAll('Retrieval trace','Where each answer came from')
    .replaceAll('Coverage assessment','What is missing').replaceAll('Input and output schemas','What each step needs and produces')
    .replaceAll('Constrain the smallest useful slice','Choose one task to prototype')
    .replaceAll('Draft UI and data entities','Sketch the screens and the data each needs')
    .replaceAll('Generate runnable scaffolding when coding tools are available','Build a working version if coding tools are available')
    .replaceAll('Implement representative happy and error paths','Handle successful actions and common errors')
    .replaceAll('Explain setup, test and missing integrations','Explain how to run and test the app and which services still need connecting')
    .replaceAll('Define failure taxonomy','List the ways an answer can go wrong').replaceAll('Compare revisions on holdouts','Compare versions on new examples');
export {escape};

export function guideView(c){
  const view={...c,inputs:c.inputs.map(plainLabel),steps:c.steps.map(plainLabel),outputs:c.outputs.map(plainLabel)};
  if(c.id==='02'){
    view.inputs=[plainLabel(c.inputs[0]),'Area you can deliver to','Other lunch options','What you might charge'];
    view.outputs=[plainLabel(c.outputs[0]),'How many people are nearby, within reach and likely to buy','A list of guesses to check before you cook'];
  }
  if(c.id==='45'){
    view.inputs=['Your offer','How you usually write','Customer feedback','Your audience'];
    view.outputs=['Campaign outline','Drafts for each channel','Ideas for images and other assets'];
    view.outcome='Turn one offer into an email and a WhatsApp message';
  }
  if(c.slug==='rapid-application-prototyping'){
    view.outcome='Build a prototype you can run locally';
    view.inputs=['Problem statement','Users','Tools','Features'];
  }
  return view;
}

function pipeline(c,fallback='workflow'){
 return `<section class="wf-method" id="workflow" aria-labelledby="workflow-heading">
  <h3 id="workflow-heading">How the skill works</h3>
  <ol>${c.steps.map((step,i)=>`<li><span>${i+1}</span>${symbol(actionIcon(step,fallback))}<div>${escape(step)}</div></li>`).join('')}</ol>
 </section>`;
}

export const statusLabel=()=> 'Agent workflow';
const statusDetail=()=> 'Run in your local Codex workspace, or use the instructions with another equipped agent. Review results before acting.';
const header=prefix=>`<header id="top" class="pc-nav pc-wrap"><a class="pc-brand" href="${prefix}index.html"><img class="pc-brand-icon" src="${prefix}assets/power-chords-loop-pc-icon.png" width="48" height="48" alt=""><span>Power Chords</span></a><nav aria-label="Main navigation"><a href="${prefix}library.html">Skills</a><a href="${prefix}index.html#pc-how">How it works</a></nav><a class="pc-setup-cta" href="${prefix}index.html#pc-setup">Get started</a></header>`;
export const footer=prefix=>`<footer class="story-footer">
 <div class="foot-inner">
  <div class="foot-links">
   <div class="foot-intro"><a href="https://lazo.tools/"><img src="${prefix}assets/lazo-mark.svg" width="46" height="46" alt="">Lazo</a><p>Free instructions for useful work with AI.</p></div>
   <nav aria-label="Footer Power Chords"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Power Chords</strong><a href="${prefix}library.html">All skills</a><a href="${prefix}index.html#pc-how">How it works</a><a href="${prefix}index.html#pc-setup">Get started</a></nav>
   <nav aria-label="Footer Resources"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14"/></svg>Resources</strong>${support({includeEmail:false})}<a href="${prefix}index.html#pc-setup">Installation guide</a><a href="${prefix}updates/index.html">Release notes</a><a href="${prefix}third-party-notices.html">Licenses &amp; attribution</a></nav>
   <nav aria-label="Footer Explore Lazo"><strong><svg class="spot mini" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5a3 3 0 1 1 6 0 3 3 0 0 1-6 0M2 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0M13 19a3 3 0 1 1 6 0 3 3 0 0 1-6 0M8 11l5-4M8 13l5 4"/></svg>Explore Lazo</strong><a href="https://lazo.tools/">Lazo home</a><a href="https://pencil.lazo.tools/">Pencil</a></nav>
  </div>
  <div class="foot-end"><small>© 2026 Lazo</small><a href="https://lazo.tools/terms/">Terms &amp; Conditions</a><a href="https://accounts.lazo.tools/privacy">Privacy</a><a class="up" href="#top">Back to top <svg class="spot" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V4M5 11l7-7 7 7"/></svg></a></div>
 </div>
</footer>`;
const head=(title,description,prefix,canonical,styles)=>`<!doctype html><html data-brand="power-chords" lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="theme-color" content="#fcf4e9"><meta property="og:title" content="${escape(title)} · Power Chords"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="https://powerchords.lazo.tools/${canonical}"><meta property="og:type" content="website"><meta property="og:image" content="https://powerchords.lazo.tools/assets/power-chords-loop-pc-icon.png"><script src="${prefix}analytics.js" defer></script><title>${escape(title)} · Power Chords</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="https://powerchords.lazo.tools/${canonical}"><link rel="icon" href="${prefix}assets/power-chords-favicon-32.png"><link rel="apple-touch-icon" href="${prefix}assets/power-chords-apple-touch-icon.png"><link rel="stylesheet" href="${prefix}${styles["landing.css"]}"><link rel="stylesheet" href="${prefix}${styles["capabilities.css"]}"><link rel="stylesheet" href="${prefix}${styles["workflow.css"]}"><link rel="stylesheet" href="${prefix}${styles["workflow-icons.css"]}"><link rel="stylesheet" href="${prefix}brand-type.css"><link rel="stylesheet" href="${prefix}brand-theme.css"><link rel="stylesheet" href="${prefix}stories.css"><link rel="stylesheet" href="${prefix}${styles["app-demo.css"]}"><script src="${prefix}stories.js" defer></script></head><body id="pc-site">`;
function methodNotes(capabilities,lessons){
 const groups=capabilities.map(c=>{
  const rows=c.upstream_sources.map(source=>{
   const key=source.fork_repository.split('/')[1];
   if(source.scope!=='reference_only'||!lessons[key])throw Error('Check reference for '+key);
   return `<li><strong>${escape(source.repository)}</strong> <code>${escape(source.revision.slice(0,8))}</code><p>${escape(lessons[key])}</p></li>`;
  });
  return `<details><summary>${escape(c.name)}</summary>
   <div id="guide-${c.id}"><ul>${rows.join('')}</ul>
   <a href="capabilities/${c.slug}/#story-title">Back to the example ${symbol('arrow-right')}</a> · <a href="${editorHref(c.slug)}">Open editor</a></div>
  </details>`;
 });
 return `<section class="method-notes" aria-labelledby="methods-title">
  <h2 id="methods-title">Workflow method notes</h2>
  <p>These are our practical takeaways from the listed project references. Each short code identifies the revision we reviewed. The examples don’t install or run those projects.</p>
  ${groups.join('')}
 </section>`;
}

export async function buildCapabilityPages(root,directory,catalog,styles,{accountOrigin,intros}={}){
 const {capabilities,workflows}=catalog;
 const {bySlug}=await skillReviews(root,catalog);
 const experience=await experiences(root,capabilities);
 const demos=JSON.parse(await readFile(join(root,'assets/capability-demos/manifest.json'),'utf8'));
 const gifCopy=JSON.parse(await readFile(join(root,'data/gif-copy.json'),'utf8'));
 if(gifCopy.schemaVersion!==1||Object.keys(gifCopy.capabilities).length!==capabilities.length||
    ['first','task','review'].some(key=>typeof gifCopy.labels[key]!=='string'||!gifCopy.labels[key].trim()))throw Error('Invalid GIF frame labels.');
 for(const c of capabilities){
  const copy=gifCopy.capabilities[c.slug];
  if(!copy||typeof copy.review!=='string'||!copy.review.trim()||copy.review.length>180||
     (copy.example!==undefined&&(typeof copy.example!=='string'||!copy.example.trim())))throw Error('Invalid GIF frame copy for '+c.slug);
 }
 const updates=JSON.parse(await readFile(join(root,'data/capability-updates.json'),'utf8'));
 validateCapabilityUpdates(updates,capabilities);
 await mkdir(join(directory,'capabilities'),{recursive:true});
 await mkdir(join(directory,'assets/capability-demos'),{recursive:true});
 const stories=JSON.parse(await readFile(join(root,'data/workflow-stories.json'),'utf8'));
 const lessons=JSON.parse(await readFile(join(root,'data/source-lessons.json'),'utf8'));
 const apps=JSON.parse(await readFile(join(root,'data/app-demos.json'),'utf8'));
 if(Object.keys(apps).length!==capabilities.length)throw Error('Every skill needs its own app demo.');
 const script=(await Promise.all(['capability.js','app-demo.js'].map(file=>readFile(join(root,'landing',file),'utf8')))).join('\n');
 const scriptName=`capability-${createHash('sha256').update(script).digest('hex').slice(0,12)}.js`;
 await writeFile(join(directory,scriptName),script);
 const templateAssets={};
 for(const ext of ['css','js']){
  const content=await readFile(join(root,'landing','workflow-template.'+ext));
  const hash=createHash('sha256').update(content).digest('hex').slice(0,12);
  templateAssets[ext]='workflow-template-'+hash+'.'+ext;
  await writeFile(join(directory,templateAssets[ext]),content);
 }
 for(const name of await readdir(directory)){
  if(/^workflow-template-[a-f0-9]{12}[.](js|css)$/.test(name)&&!Object.values(templateAssets).includes(name))await rm(join(directory,name));
 }
 for(const c of capabilities){
  const review=bySlug.get(c.slug);
  const app=apps[c.id];
  const story=stories[c.id];
  const intro=intros[c.id];
  const {action,art}=workflowStory(c.id);
  const signature=createHash('sha256').update(JSON.stringify([c.name,c.family,c.inputs,c.steps,c.outputs,app.task,c.validation,action,art,{labels:gifCopy.labels,...gifCopy.capabilities[c.slug]}])).digest('hex');
  if(demos[c.slug]!==signature)throw Error(`Outdated or missing workflow GIF for ${c.name}; regenerate the original demo assets before building.`);
  for(const suffix of ['.gif','.png','-mobile.gif','-mobile.png']){
   const path=join('assets/capability-demos',c.slug+suffix);
   await copyFile(join(root,path),join(directory,path));
  }
  const view=guideView(c);
  const prefix='../../';const path=join(directory,'capabilities',c.slug);await mkdir(path,{recursive:true});
  const demo=`${prefix}assets/capability-demos/${c.slug}`;
  const demoUrl=suffix=>demo+suffix+'?v='+signature.slice(0,12);
  const [source,...values]=samples[c.id];
  const sample=values.length===6?[0,2,4].map(i=>values[i]+' · '+values[i+1]):values;
  if(story.context)sample.push(story.context);
  const task=c.id==='45'?'Draft a WhatsApp message and an email for BloomPost. Customers can reply by 2 pm to get a bouquet delivered today.'
    :c.id==='16'?'Build a mobile checkout for SupperDash in one local HTML file. Require a street address for delivery. Allow free pickup without losing the items.'
    :app.task;
  const prompt=`Use Power Chords ${c.name}. ${task}\n\nSample input · ${source}\n${sample.join('\n')}\nCompare ${app.choices.map(choice=>'“'+choice+'”').join(' and ')}.\n\nRequested outputs · ${view.outputs.join(' · ')}\n${story.brief} Flag anything you can’t verify. Keep the work in draft.`;
  const related=capabilities.filter(other=>other.family===c.family&&other.id!==c.id).slice(0,3);
  const meta=experience[c.slug];
  const stages=[
    ['inputs-heading',view.inputs.length,'input',view.inputs[0]],
    ['workflow',view.steps.length,'step',action],
    ['outputs-heading',view.outputs.length,'output',view.outputs[0]]
  ];
  if(c.id==='45')stages[1][3]='Write both messages';
  const journey=stages.map(([target,count,noun,label],i)=>`<li><a href="#${target}">${art[i]}<span>${count} ${noun}${count===1?'':'s'}</span><strong>${escape(label)}</strong></a><p>${escape([story.start,story.turn,story.result][i])}</p></li>`).join('');
  const step=(number,scene,title,id)=>`<div class="guide-heading">${scene==='review'?reviewArt:setupArt(scene,prefix)}<h2 id="${id}">${number===1?'':`<span>Step ${number}</span>`}${title}</h2></div>`;
  const items=labels=>`<ul class="guide-items">${labels.map((text,i)=>`<li>${outputArt(text,i)}<span>${escape(text.charAt(0).toUpperCase()+text.slice(1))}</span></li>`).join('')}</ul>`;
  const template=templateFor(c.slug);
  const pageHead=head(c.name,intro.lead,prefix,`capabilities/${c.slug}/`,styles);
  const assets=template?`<link rel="stylesheet" href="${prefix}${templateAssets.css}"><script type="module" src="${prefix}${templateAssets.js}"></script>`:'';
  const html=pageHead.replace('</head>',assets+'</head>')+header(prefix).replace(prefix+'index.html#pc-setup','#use-it')+`<main class="pc-wrap wf-page guided" data-workflow="${escape(c.slug)}">
   <nav class="pc-breadcrumb" aria-label="Breadcrumb"><a href="../../library.html">${symbol('arrow-left')} All workflows</a><span aria-hidden="true">/</span><span>${symbol(meta.icon)} ${escape(c.family)}</span></nav>
   <section class="wf-hero" aria-labelledby="workflow-title">
     <p class="pc-eyebrow">${escape(c.name)}</p>
     <h1 id="workflow-title" class="value-task-title">${escape(taskTitle(c))}</h1>
     ${illustration(c)}
     <p class="wf-outcome">${escape(intro.lead)}</p>
    ${firstVisit()}
     <div class="guide-actions">
       <a class="pc-button pc-primary" href="#demo">${symbol('play')} Try it now</a>
       <a class="pc-button" href="#use-it">${symbol('download')} Get free skill</a>
     </div>
     <ul class="value-proof" aria-label="What this skill needs and gives you"><li><strong>Your starting point</strong>${escape(view.inputs[0])}</li><li><strong>What you keep</strong>${escape(view.outputs[0])}</li><li><strong>Your next move</strong>Check the result against your source material.</li></ul>
     <details class="guide-more"><summary>Templates, commands and review checks</summary><div class="skill-links">${template?`<a href="#template" aria-label="Free template">${symbol('file-text')} Template</a>`:''}<a href="#commands" aria-label="Slash commands">${symbol('square-terminal')} Commands</a><a href="#checks" aria-label="Checks and examples">${symbol('shield-check')} Checks</a></div></details>
   </section>
   ${liveActivity(c)}
   ${useCases(intro)}
   <section class="guide-story" aria-labelledby="story-title">
     <div class="story-heading">
       <div><h2 id="story-title" tabindex="-1">${escape(c.name)}</h2><p>Example · ${escape(app.name)}</p><h3>${escape(story.title)}</h3></div>
       <a href="../../third-party-notices.html#guide-${c.id}">${symbol('book-open')} Method notes</a>
     </div>
     <ol class="wf-journey" aria-label="Workflow overview">${journey}</ol>
   </section>
   <button type="button" class="pc-button" data-walkthrough aria-expanded="false" aria-controls="walkthrough">Compare the worked examples</button>
   <div id="walkthrough" hidden>${appDemo(c,app,meta.icon)}</div>
   <div class="guide-start">
     <h2>Try it in your AI app</h2>
     <p>A skill is a set of instructions for a task. To use it in a chat app like ChatGPT, follow the steps below. You can practise with the ${escape(app.name)} example first.</p>
     <div class="next-actions"><a href="${editorHref(c.slug,'../../')}">${symbol('panels-top-left')} Edit your own example</a>
       <a href="#prompt-heading">${symbol('messages-square')} Preview starter prompt</a></div>
   </div>
   <section class="guide-step" id="use-it" aria-labelledby="use-heading">
     ${step(1,'download',escape(c.name),'use-heading')}
     ${getSkill(accountOrigin,c.slug,{guided:true})}
   </section>
   <section class="guide-step" id="example" aria-labelledby="example-heading">
     ${step(2,'chat','Start a chat','example-heading')}
     <div>
       <div class="guide-example">
         <div class="guide-inputs">
           <h3 id="inputs-heading">What to bring</h3><p class="review-intro">Using the sample? The message already includes the details. For your own task, gather these first.</p>
           <dl>${view.inputs.map((label,i)=>`<div><dt>${symbol(subjectIcon(label,'files'))}${escape(label.charAt(0).toUpperCase()+label.slice(1))}</dt><dd>${escape(meta.sources[i])}</dd></div>`).join('')}</dl>
           <p class="guide-privacy">${symbol('lock-keyhole')} Share only material your app is allowed to use.</p>
         </div>
         <section class="guide-prompt" aria-labelledby="prompt-heading">
           <div class="prompt-bar">
             <h3 id="prompt-heading">Starter prompt</h3>
             <button class="pc-button pc-primary" type="button" data-copy-prompt aria-label="Copy starter prompt">${symbol('copy')}<span>Copy</span></button>
           </div>
           <pre class="wf-starter" id="pc-example-prompt">${escape(prompt)}</pre>
           <p class="prompt-hint">A prompt is the message you send to an AI app. Copy this one, paste it into your chat and send it. Check the reply against the example below.</p>
           <p data-copy-status role="status" class="wf-copy-status"></p>
         </section>
       </div>
       <div class="guide-example guide-walkthrough">
         ${pipeline(view,meta.icon)}
         <div class="wf-example"><figure class="pc-demo"><picture>
           <source data-mobile-poster media="(max-width:600px) and (prefers-reduced-motion: reduce)" srcset="${demoUrl('-mobile.png')}">
           <source data-mobile-demo media="(max-width:600px)" srcset="${demoUrl('-mobile.png')}" data-poster="${demoUrl('-mobile.png')}">
           <source data-reduced-poster media="(prefers-reduced-motion: reduce)" srcset="${demoUrl('.png')}"><img data-demo-image data-poster="${demoUrl('.png')}" src="${demoUrl('.png')}" width="1120" height="630" alt="Illustrated ${escape(c.name)} workflow: ${escape(view.inputs[0])} through ${escape(view.steps[0].toLowerCase())} to ${escape(view.outputs[0].toLowerCase())}."></picture><figcaption><span><a data-open-diagram href="${demoUrl('.png')}" target="_blank" rel="noopener noreferrer" aria-label="Open full-size workflow diagram">Illustrated workflow ↗</a></span></figcaption></figure></div>
       </div>
       ${commandList(c,review)}
     </div>
   </section>
   <dialog class="workflow-viewer" aria-label="Workflow diagram"><div class="diagram-tools"><button type="button" data-diagram-zoom aria-pressed="false">Zoom in</button><button type="button" autofocus data-diagram-close>Close ×</button></div><div class="diagram-viewport"><picture><source media="(max-width:600px)" srcset="${demoUrl('-mobile.png')}"><img alt="${escape(c.name)} diagram" width="1120" height="630"></picture></div></dialog>
   <section class="guide-step" id="checks" aria-labelledby="checks-title">
     ${step(3,'review','Review your result','checks-title')}
     <div>
       <h3 id="outputs-heading">What you’ll get</h3>
       <p class="review-intro">Read the answer next to your original notes. If the app guessed a detail, check it before you use or share the result.</p>
       ${items(view.outputs)}
       <aside class="example-check">
         ${symbol('scan-search')}
         <p><strong>Check the ${escape(app.name)} example</strong> ${escape(story.check)}</p>
         <a href="#demo">Try the activity ${symbol('arrow-right')}</a>
       </aside>
       ${reviewSection(c,review)}
     </div>
   </section>
   ${template?renderTemplate(template,c.name)+'\n   ':''}<div class="skill-links guide-updates"><a href="#weekly-update">${symbol('calendar-clock')} Workflow updates ${symbol('arrow-right')}</a></div>
   ${capabilityUpdates(c,updates)}
   <section class="wf-related" aria-labelledby="related-heading"><div class="wf-section-heading"><h2 id="related-heading">${symbol('route')} Related workflows</h2><a href="../../library.html">All workflows ${symbol('arrow-right')}</a></div><div>${related.map(item=>`<article><a href="../${item.slug}/index.html">${illustration(item)}<strong><span class="wf-related-icon">${symbol(experience[item.slug].icon)}</span>${escape(item.name)}</strong><span>${escape(intros[item.id].lead)}</span></a><a class="related-editor" href="${editorHref(item.slug,'../../')}" aria-label="Open ${escape(item.name)} editor">${symbol('panels-top-left')} Open editor</a></article>`).join('')}</div></section>
   </main>`+footer(prefix)+`<script src="../../${scriptName}" defer></script></body></html>`;
  await writeFile(join(path,'index.html'),html);
 }
 await buildReleasePages(root,directory,{head,header,footer,styles});
 for(const c of workflows){
   const review=bySlug.get(c.slug);
   const path=join(directory,'workflows',c.slug);
   await mkdir(path,{recursive:true});
   const intro=intros[c.slug];
   const prism=c.slug==='prism'?await prismPage(root,path,c,intro,accountOrigin):null;
   const html=head(c.name,intro.lead,'../../',`workflows/${c.slug}/`,styles).replace('</head>',(prism?.assets||'')+'</head>')
     +header('../../').replace('../../index.html#pc-setup','#use-it')
     +`<main class="pc-wrap wf-page" data-workflow="${escape(c.slug)}">
       <nav class="pc-breadcrumb" aria-label="Breadcrumb"><a href="../../library.html">${symbol('arrow-left')} All workflows</a></nav>
       ${prism?.content??companionIntro(c,intro,accountOrigin)}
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
 await writeFile(join(directory,'third-party-notices.html'),head('Licenses & attribution','Power Chords authorship and third-party license notices.','','third-party-notices.html',styles)+header('')+`<main class="pc-wrap pc-detail"><h1>Licenses & attribution</h1><p>Power Chords owns its original product experience, capability names, documentation, diagrams and illustrative animations. Independent open-source projects retain their original rights and licenses.</p><h2>MIT license</h2><pre class="pc-notices">${escape(license)}</pre>${methodNotes(capabilities,lessons)}<h2>Third-party credits</h2><pre class="pc-notices">${escape(notices)}</pre></main>`+footer('')+'</body></html>');
}
