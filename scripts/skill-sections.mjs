import {stages,outcomeDetail} from './live-results.mjs';
import {symbol} from './workflow-experience.mjs';

export const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const list=items=>items.map(text=>`<li>${escape(text)}</li>`).join('');
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const copy=(code,label)=>`<div class="skill-copy"><code>${escape(code)}</code><button type="button" data-skill-copy aria-label="Copy ${escape(label)}" aria-live="polite">Copy</button></div>`;

export function commandList(c,{name}) {
  const project=`/${name}`;
  const plugin=`/power-chords:${name}`;
  const direct=[
    [link('https://code.claude.com/docs/en/skills','Claude Code'),'Project skill'],
    [link('https://cursor.com/changelog/2-4','Cursor'),'Select the match in Agent chat'],
    [link('https://antigravity.google/docs/slash-commands/','Antigravity'),'App, CLI or IDE']
  ];
  const openAI='https://learn.chatgpt.com/docs/build-skills';
  const namedPrompt=`Use the ${name} skill.`;
  const row=(agent,detail,value,label)=>`<li><div><h3>${agent}</h3><p>${detail}</p></div>${copy(value,label)}</li>`;
  const claudeChat=link('https://support.claude.com/en/articles/13837440-use-plugins-in-claude','Claude chat');
  const geminiWeb=link('https://support.google.com/gemini/answer/18560919?hl=en','Gemini web');
  return `<section class="skill-commands skill-section" id="commands" aria-labelledby="commands-title">
    <p class="pc-eyebrow">${symbol('square-terminal')} Agent shortcuts</p>
    <h2 id="commands-title">Slash commands and mentions</h2>
    <p>${c.id?'Install the skill in your app or project.':'Install the complete workflow folder first.'} Open a new session, choose the shortcut for your agent and add your task. ${c.id?'Attaching a file to a chat alone won’t register a command.':'Chat apps need access to the workflow files and any required tools.'}</p>
    <ul class="skill-rows">
      ${direct.map(([agent,note])=>row(agent,note,project,agent.replace(/<[^>]*>/g,'')+' command')).join('')}
      ${c.id?row('Claude Code plugin','Only for the Power Chords plugin',plugin,'Claude Code plugin command'):''}
      ${row(link(openAI,'Codex CLI / IDE'),'Mention with <code>$</code> or select it from <code>/skills</code>.','$'+name,'Codex mention')}
      ${c.id?row(link(openAI,'ChatGPT'),'Type <code>@</code> and select the installed skill.','@'+name,'ChatGPT mention'):''}
      ${c.id?row(claudeChat,'Type <code>/</code> to find the plugin skill or use its name.',namedPrompt,'Claude chat prompt'):''}
      ${c.id?row(geminiWeb,'Name the saved skill in your prompt.',namedPrompt,'Gemini web prompt'):''}
      ${row(link('https://geminicli.com/docs/cli/skills/','Gemini CLI'),'Check <code>/skills list</code> for the skill, then name it in your prompt.',namedPrompt,'Gemini CLI prompt')}
    </ul>
    <details class="skill-more"><summary>Set up a Gemini CLI slash command ${symbol('chevron-down')}</summary>
      <p>This optional shortcut needs a separate ${link('https://geminicli.com/docs/cli/custom-commands/','custom command')}. In a trusted project with this skill installed, save the following line in <code>.gemini/commands/${name}.toml</code>.</p>
      ${copy('prompt = "Activate the '+name+' skill and use it for this task. {{args}}"','Gemini CLI command definition')}
      <p>Run <code>/commands reload</code>. Then use this shortcut followed by your task.</p>
      ${copy(project,'custom Gemini CLI command')}
    </details>
  </section>`.replace(/^[ \t]+$/gm,'');
}

const liveDate=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
export function liveResult(live,criterion,fullRun) {
  const [status]=stages[live.stage];
  const date=liveDate.format(new Date(live.completed))+' · '+live.completed.slice(11,16);
  const score=fullRun?`<div class="skill-live-run" data-run-start="${fullRun.started}" data-run-end="${fullRun.finished}">
      <strong>${fullRun.passed}/${fullRun.total} passed in the full run</strong>
      <span>Started ${liveDate.format(new Date(fullRun.started))} at ${fullRun.started.slice(11,16)} UTC</span>
    </div>`:'';
  const prior=live.original;
  const history=prior?`<details class="skill-more"><summary>Earlier full run · ${stages[prior.stage][0]} · ${prior.completed.slice(11,16)} UTC ${symbol('chevron-down')}</summary><p>${escape(outcomeDetail(prior))}</p></details>`:'';
  const evidence=live.files?`<span>${live.files} files verified</span><span>${live.modelCalls} Codex ${live.modelCalls===1?'call':'calls'}${live.toolCalls?` · ${live.toolCalls} tool ${live.toolCalls===1?'step':'steps'}`:''}</span>`:'';
  return `<section id="live-eval" class="skill-live" data-outcome="${status.toLowerCase()}" aria-labelledby="live-title">
    <div class="skill-live-header"><h3 id="live-title">${prior?'Live follow-up':'Live evaluation'}</h3><strong>${status}</strong><time datetime="${live.completed}">${date} UTC</time></div>
    <p>The test ${escape(criterion)}.</p>
    <p class="skill-live-detail">${escape(outcomeDetail(live))}</p>
    ${history}<div class="skill-live-meta"><span>1 synthetic case</span>${evidence}</div>${score}
  </section>`;
}

export function reviewSection(c,{checks,cases,coverage,live,fullRun}) {
  const {route,automated,limit,files}=coverage;
  const rule=c.validation.replace('; ','. ').replace(/\. ([a-z])/,(_,x)=>'. '+x.toUpperCase());
  return `<section class="skill-section skill-review" id="checks" aria-labelledby="checks-title">
    <p class="pc-eyebrow">${symbol('clipboard-check')} Quality checks</p>
    <h2 id="checks-title">How this skill works</h2>
    ${c.id?'<p>These automated checks run in Power Chords. If you open the skill in another app, the instructions rely on that app’s tools.</p>':''}
    ${c.id?liveResult(live,coverage.liveCheck,fullRun):''}
    <div class="skill-columns">
      <div>
        <h3>${c.id?'Power Chords runtime':'Execution'}</h3><p>${escape(route)}</p>
        <h3>Automated checks</h3><p>${escape(automated)}</p>
        ${c.id?`<p class="skill-offline">${escape(coverage.offline)}</p>`:''}
      </div>
      <div class="skill-manual">
        <h3>What to check yourself</h3>
        <ul>${list([rule.replace(/[.]?$/,'.'),...checks])}</ul>
        <p>${escape(limit)}</p>
      </div>
    </div>
    <details class="skill-more">
      <summary>Test coverage and source files ${symbol('chevron-down')}</summary>
      ${c.id?`<p>Project tests check the skill name, inputs, step order, outputs and approval settings. They test routing by ID and slug and reject a blank task. The runtime checks that each deliverable has at least 20 characters after trimming and that the structured output parses as JSON.</p>
      <p>The live evaluation uses a separate synthetic example in the Power Chords runtime. It checks the completed Codex receipt, output headings, file sizes and hashes before applying the skill-specific check. Counts cover the main job. A single result only describes this example.</p>`:''}
      <ul class="skill-files">${[...new Set([...files,...(c.id?['test/runtime-breadth.test.mjs','test/skill-pipelines.test.mjs','test/skill-reviews.test.mjs','scripts/verify-runtime.mjs','data/skill-evals.json']:[])])].map(file=>`<li><code>${escape(file)}</code></li>`).join('')}</ul>
    </details>
    <div id="evals" class="skill-evals">
      <h3>Manual evaluation cases</h3>
      <p>Use these examples to review the skill manually. Supply the test files described, run each case separately and compare your result with the expectation.</p>
      <div class="skill-columns">
        ${cases.map(({input,expected},i)=>`<article data-eval="${i?'boundary':'standard'}">
          <h4>${i?'02 / Edge case':'01 / Typical task'}</h4>
          <p data-eval-input>${escape(input)}</p>
          <button type="button" data-case-copy aria-label="Copy ${i?'edge case':'typical task'} input" aria-live="polite">Copy input</button>
          <p class="skill-expected"><strong>Expected result</strong>${escape(expected)}</p>
        </article>`).join('')}
      </div>
    </div>
  </section>`.replace(/^[ \t]+$/gm,'');
}

export function companionIntro(c) {
  const command=agent=>`node workflows/${c.slug}/install.mjs --agent ${agent} --project ../my-project`;
  return `<header class="skill-companion">
    <p class="pc-eyebrow">Additional workflow</p>
    <h1 id="workflow-title">${escape(c.name)}</h1>
    <p class="wf-outcome">${escape(c.outcome)}</p>
    ${pageLinks(false)}
    <div class="skill-columns">
      <div><h2>What to bring</h2><ul>${list(c.inputs)}</ul></div>
      <div><h2>What you’ll get</h2><ul>${list(c.outputs)}</ul></div>
    </div>
  </header>
  <section class="skill-section" id="use-it">
    <h2>Install this workflow</h2>
    <p>This workflow is separate from the 52-skill ZIP. Run the installer from a Power Chords source checkout with Node.js 24. Replace <code>../my-project</code> with your project folder.</p>
    <p>${escape(c.setup)}</p>
    <ul class="skill-rows">${[['codex','Codex / Antigravity'],['claude','Claude Code'],['cursor','Cursor'],['gemini','Gemini CLI']].map(([key,label])=>`<li><h3>${label}</h3>${copy(command(key),label+' install command')}</li>`).join('')}</ul>
    <p>Codex and Antigravity share <code>.agents/skills</code>. Install once for both.</p>
  </section>`;
}

export function pageLinks(demo=true) {
  return `<div class="skill-links">${demo?`<a class="wf-example-link" href="#demo">Try the demo ${symbol('arrow-right')}</a>`:''}<a href="#commands">Slash commands</a><a href="#checks">Checks &amp; evals</a></div>`;
}
