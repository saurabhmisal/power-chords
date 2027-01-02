import {hostedPrism,prismMetricsFrame} from './prism-sync.mjs';
import {getSkill} from './get-skill.mjs';
import {createHash} from 'node:crypto';
import {readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {illustration} from './skill-art.mjs';
import {buildPrismAssets} from './prism-assets.mjs';
import {geminiCommand} from './install-prism.mjs';
import {symbol} from './workflow-experience.mjs';
import {escape,companionStory,liveActivity,editorButton,firstVisit,useCases} from './skill-sections.mjs';

export async function prismPage(root,dir,c,intro,accountOrigin){
  const {engine,archive}=await buildPrismAssets(root,dir);
  await writeFile(join(dir,'prism.toml'),geminiCommand);
  const learn=await readFile(join(root,'landing/prism-learn.html'),'utf8');
  const workbook=await readFile(join(dir,'Prism.html'),'utf8');
  await writeFile(join(dir,'learn.html'),await hostedPrism(root,learn));
  await writeFile(join(dir,'Prism.html'),await hostedPrism(root,workbook));
  await writeFile(join(dir,'metrics.html'),await prismMetricsFrame(root));
  const assets={};
  for(const ext of ['css','js']){
    const source=await readFile(join(root,'landing','prism.'+ext));
    const content=ext==='css'?source:Buffer.from('(()=>{\n'+await readFile(join(root,'landing/prism-editor.js'),'utf8')+'\n'+source+'\n})();');
    const name='prism-'+createHash('sha256').update(content).digest('hex').slice(0,12)+'.'+ext;
    await writeFile(join(dir,name),content);
    assets[ext]=name;
  }
  for(const name of await readdir(dir)){
    if(/^prism-[a-f0-9]{12}\.(css|js)$/.test(name)&&!Object.values(assets).includes(name))await rm(join(dir,name));
  }
  const modes=[
    ['decide','Make a decision','Should we pilot an AI support assistant before expanding to all customers?'],
    ['critique','Critique a proposal','Our AI support assistant passed 92% of synthetic tests, so we should launch it to everyone.'],
    ['practice','Practice an interview','Design a way for marketplace sellers to handle returns.'],
    ['sources','Check sources','How should we evaluate an AI support assistant?'],
    ['gaps','Find evidence gaps','Which chapter of Inspired proves that we should prioritize an AI roadmap?'],
    ['refresh','Plan research',''],
    ['study','Study a case or drill','Duolingo'],
    ['build','Test with ten users','A weekly meal planner for shift workers']
  ];
  const apps=[['claude','Claude Code','.claude'],['codex','Codex','.agents'],['cursor','Cursor Agent','.cursor'],['gemini','Gemini CLI','.gemini']];
  const curriculum=JSON.parse(await readFile(join(root,'skills/prism/references/curriculum.json'),'utf8'));
  const groups=[
    ['Product cases',curriculum.lessons.slice(0,11)],
    ['Books and frameworks',curriculum.lessons.slice(11,18)],
    ['AI products and agents',curriculum.lessons.slice(18)],
    ['Practice drills',curriculum.drills]
  ];
  const pack=JSON.parse(await readFile(join(root,'skills/prism/references/knowledge/pack.json'),'utf8'));
  return {
    assets:`<link rel="stylesheet" href="${assets.css}"><script defer src="${engine}"></script><script defer src="${assets.js}"></script>`,
    content:`<header class="prism-hero">
      <div><p class="pc-eyebrow">PRODUCT SENSE AGENT</p>
        <p class="pc-eyebrow">PRISM</p><h1 id="workflow-title" class="value-task-title">See the decision from another angle.</h1>
        <p class="wf-outcome">${escape(intro.lead)}</p>
    ${firstVisit()}
        <div class="guide-actions"><a class="pc-button pc-primary" href="learn.html">Explore a way to think ↗</a><a class="pc-button" href="#composer">Work through a question</a></div>
        <p>Use your Lazo account to continue to Prism.</p>
        <div class="guide-actions" aria-label="Lazo account">
          <a class="pc-button" href="${accountOrigin}/connect/prism?method=email">Continue with email</a>
          <a class="pc-button" href="${accountOrigin}/connect/prism?method=google">Continue with Google</a>
          <a href="${accountOrigin}/connect/prism?method=email&amp;mode=signup">Create Lazo account</a>
        </div>
        <p>Already started? <a href="learn.html">Resume your work</a> in the same browser or <a href="learn.html#sync">sync another device</a> from the browser with your answers.</p>
        <ul class="value-proof"><li><strong>Learn a method</strong>See how a framework changes the questions you ask.</li><li><strong>Practise with evidence</strong>Make a choice, inspect the information and reconsider.</li><li><strong>Use your own AI app</strong>Prepare a question and review the response.</li></ul><details class="guide-more"><summary>Get Prism, study or open the workbook</summary><div class="skill-links"><a href="#use-it">Get Prism</a><a href="#study">Study &amp; practise</a><a href="Prism.html">Full workbook</a><a href="#commands">Commands</a><a href="#checks">Checks &amp; examples</a></div></details>
      </div>
      ${illustration(c)}
    </header>
    ${liveActivity(c)}
    ${useCases(intro)}
    <section id="composer" data-analytics-private aria-label="Prism command builder" class="prism-shell">
      <div class="prism-form">
        <h2>Try a question</h2>
        <p>Try the support question below to see relevant research in this browser. After installing Prism, copy the command into your AI app for a full answer.</p>
        <div class="prism-selects">
          <label>App<select id="prism-app">${apps.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
          <label>Task<select id="prism-mode">${modes.map(([id,label,example])=>`<option value="${id}" data-example="${escape(example)}"${id==='sources'?' selected':''}>${label}</option>`).join('')}</select></label>
        </div>
        <label id="prism-field"><span id="prism-label">Question or draft</span><textarea id="prism-question" rows="3" maxlength="4000" autocomplete="off" spellcheck="false">${modes[3][2]}</textarea></label>
        <div class="prism-buttons">
          <button type="button" class="pc-button pc-primary" id="prism-search"><span id="prism-action">Check sources</span> ${symbol('arrow-right')}</button>
          <button type="button" id="prism-example">Use example</button>
        </div>
        <div class="prism-code">
          <code id="prism-command">/prism sources ${modes[3][2]}</code>
          <button type="button" id="prism-copy">Copy command</button>
        </div>
        <span id="prism-notice" role="status"></span>
        <noscript>Turn on JavaScript for the source check, or use the setup and commands below.</noscript>
      </div>
      <section class="prism-results" aria-labelledby="prism-result-heading">
        <p class="pc-eyebrow" id="prism-kind">LOCAL EVIDENCE · ${pack.cards.length} SUMMARIES</p>
        <h2 id="prism-result-heading" aria-live="polite">Source check</h2>
        <div id="prism-results"></div>
        <p id="prism-scope" class="prism-fine">Pack reviewed ${escape(pack.reviewed_at)}. These summaries are research leads. Check the original before relying on a claim.</p>
      </section>
    </section>
    ${companionStory(c)}
    <section class="skill-section prism-study" id="study">
      <h2>Study and practise</h2>
      <p>Choose a case, then spend as much time trying the exercise as you spent reading. Use the ten-user test to try your own idea.</p>
      <label for="prism-topic">27 readings and 12 drills</label>
      <div class="prism-chooser">
        <select id="prism-topic">
          ${groups.map(([name,items])=>`<optgroup label="${name}">${items.map(item=>`<option data-study="${item.id}" value="${item.id}">${item.id} · ${escape(item.title)}</option>`).join('')}</optgroup>`).join('')}
        </select>
        <button type="button" id="prism-open">Open selection</button>
        <button type="button" id="prism-start">Start the ten-user test</button>
      </div>
      <p class="prism-fine">Reading list inspired by <a href="${escape(curriculum.inspiration)}">Moe Ali</a>. Each entry states what was reviewed. The exercises are original to Prism.</p>
    </section>
    <section id="use-it" class="skill-section">
      <h2>${escape(c.name)}</h2>
      ${getSkill(accountOrigin,c.slug,{guided:true})}
      <p><a href="Prism.html" download>Save the offline workspace</a> or open <code>Prism.html</code> inside the extracted skill. Downloaded copies save only in that browser. To switch devices, use the <a href="Prism.html">online workbook</a> and choose <strong>Sync devices</strong>.</p>
      <p><a href="${archive}" download>${symbol('download')} Download Prism (ZIP)</a> and extract it. In your project, put the entire <code>prism</code> folder at the path for your app. Keep the references and scripts together.</p>
      <ul class="skill-rows">${apps.map(([id,label,folder])=>`<li><h3>${label}</h3><div><code>${folder}/skills/prism/</code>${id==='gemini'?'<p>Also <a href="prism.toml" download>download prism.toml</a> to <code>.gemini/commands/prism.toml</code> and run <code>/commands reload</code>.</p>':''}</div></li>`).join('')}</ul>
      <p>Open a fresh session in that project. The optional search helper uses Node.js 20 or later. Without it, your app can read the evidence files directly.</p>
    </section>`
  };
}
