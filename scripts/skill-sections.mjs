import {stages,outcomeDetail} from './live-results.mjs';
import {shortcutArt,evidenceArt,illustration} from './skill-art.mjs';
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
    <div class="command-heading">
      <h2 id="commands-title">${c.id?shortcutArt:symbol('square-terminal')} Slash commands and mentions</h2>
      ${c.id?'<label hidden data-command-filter>Agent <select aria-controls="agent-shortcuts"><option value="">All agents</option></select></label>':''}
    </div>
    <p>${c.id?'In a new chat, add your task after the shortcut. Commands require installation.':'Install the complete workflow folder first. Open a new session and add your task after the shortcut. Chat apps need access to the workflow files and any required tools.'}</p>
    <ul class="skill-rows" id="agent-shortcuts">
      ${direct.map(([agent,note])=>row(agent,note,project,agent.replace(/<[^>]*>/g,'')+' command')).join('')}
      ${c.id?row('Claude Code plugin','Only for the Power Chords plugin',plugin,'Claude Code plugin command'):''}
      ${row(link(openAI,'Codex CLI / IDE'),'Mention with <code>$</code> or select it from <code>/skills</code>.','$'+name,'Codex mention')}
      ${c.id?row(link(openAI,'ChatGPT'),'Type <code>@</code> and select the installed skill.','@'+name,'ChatGPT mention'):''}
      ${c.id?row(claudeChat,'Type <code>/</code> to find the plugin skill or use its name.',namedPrompt,'Claude chat prompt'):''}
      ${c.id?row(geminiWeb,'Name the saved skill in your prompt.',namedPrompt,'Gemini web prompt'):''}
      ${c.slug==='prism'?row(link('https://geminicli.com/docs/cli/custom-commands/','Gemini CLI'),'Save <a href="prism.toml" download>prism.toml</a> as <code>.gemini/commands/prism.toml</code> and run <code>/commands reload</code>.',project,'Gemini CLI command')+'</ul>':`${row(link('https://geminicli.com/docs/cli/skills/','Gemini CLI'),'Check <code>/skills list</code> for the skill, then name it in your prompt.',namedPrompt,'Gemini CLI prompt')}
    </ul>
    <div class="skill-more"><h3>Set up a Gemini CLI slash command</h3>
      <p>This optional shortcut needs a separate ${link('https://geminicli.com/docs/cli/custom-commands/','custom command')}. In a trusted project with this skill installed, save the following line in <code>.gemini/commands/${name}.toml</code>.</p>
      ${copy('prompt = "Activate the '+name+' skill and use it for this task. {{args}}"','Gemini CLI command definition')}
      <p>Run <code>/commands reload</code>. Then use this shortcut followed by your task.</p>
      ${copy(project,'custom Gemini CLI command')}
    </div>`}
  </section>`.replace(/^[ \t]+$/gm,'');
}

const liveDate=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
export function liveResult(live,criterion,fullRun) {
  const [status]=stages[live.stage];
  const date=liveDate.format(new Date(live.completed))+' · '+live.completed.slice(11,16);
  const score=fullRun?`<div class="skill-live-run" data-run-start="${fullRun.started}" data-run-end="${fullRun.finished}">
      <strong>${fullRun.passed}/${fullRun.total} passed in the full run</strong>
    </div>`:'';
  const prior=live.original;
  const note=outcomeDetail(live);
  const explain=note!==stages.complete[1]?`<p class="skill-live-detail">${escape(note)}</p>`:'';
  return `<section id="live-eval" class="skill-live" data-outcome="${status.toLowerCase()}" aria-labelledby="live-title">
    <div class="skill-live-header">${evidenceArt}<h3 id="live-title">${prior?'Live follow-up':'Live evaluation'}</h3><strong>${status}</strong></div>
    ${score}
    <time datetime="${live.completed}">${date} UTC</time>
    <p class="guide-evidence">The test ${escape(criterion)}.</p>
    ${explain}
    ${prior?`<p>Earlier full run · ${stages[prior.stage][0]} · ${prior.completed.slice(11,16)} UTC. ${escape(outcomeDetail(prior))}</p>`:''}
    ${reportLink}
  </section>`;
}

const reportLink=`<a class="skill-report-link" href="#evals">Test details and examples ${symbol('arrow-right')}</a>`;

export function runEvidence(live,fullRun) {
  const start=fullRun?`<p>Full run started ${liveDate.format(new Date(fullRun.started))} at ${fullRun.started.slice(11,16)} UTC.</p>`:'';
  const counts=live.files?` · ${live.files} files verified · ${live.modelCalls} Codex ${live.modelCalls===1?'call':'calls'}${live.toolCalls?` · ${live.toolCalls} tool ${live.toolCalls===1?'step':'steps'}`:''}`:'';
  return `${start}<p>1 synthetic case${counts}</p>`;
}

export function reviewSection(c,{checks,cases,coverage,live,fullRun}) {
  const {route,automated,limit}=coverage;
  const rule=c.validation.replace('; ','. ').replace(/\. ([a-z])/,(_,x)=>'. '+x.toUpperCase());
  const manual=`<div class="skill-manual">
    <h3>What to check yourself</h3>
    <ul>${list([rule.replace(/[.]?$/,'.'),...checks])}</ul>
    <p>${escape(limit)}</p>
  </div>`;
  const runtime=`<div>
    <h3>${c.id?'Power Chords runtime':'Execution'}</h3><p>${escape(route)}</p>
    <h3>Automated checks</h3><p>${escape(automated)}</p>
    ${c.id?`<p class="skill-offline">${escape(coverage.offline)}</p>`:''}
  </div>`;
  return `${c.id?`<div class="skill-section skill-review">
    <div class="skill-columns">${manual}${liveResult(live,coverage.liveCheck,fullRun)}</div>`:`<section class="skill-section skill-review" id="checks" aria-labelledby="checks-title">
    <p class="pc-eyebrow">${symbol('clipboard-check')} Quality checks</p>
    <h2 id="checks-title">How this skill works</h2>
    <div class="skill-columns">${runtime}${manual}</div>
    ${reportLink}`}
    <section id="evals" data-reference class="skill-evals" aria-labelledby="evals-title">
      <header class="report-heading">
        <h3 id="evals-title">Test details and examples</h3>
        <button type="button" data-close-report hidden>Close</button>
      </header>
      ${c.id?`${runtime}
      <p>Other apps use their own tools to run this skill.</p>
      <h3>Live evaluation</h3>
      ${runEvidence(live,fullRun)}
      <p>The evaluator checks the Codex completion receipt, output headings, file sizes and hashes. It then applies the skill-specific test to this example. Counts cover the main job.</p>`:''}
      <h3>Try these examples</h3>
      <p>Run each task separately with the requested files. Compare your output with the expected result.</p>
      <div class="skill-columns">
        ${cases.map(({input,expected},i)=>`<article data-eval="${i?'boundary':'standard'}">
          <h4>${i?'02 / Edge case':'01 / Typical task'}</h4>
          <p data-eval-input>${escape(input)}</p>
          <button type="button" data-case-copy aria-label="Copy ${i?'edge case':'typical task'} input" aria-live="polite">Copy input</button>
          <p class="skill-expected"><strong>Expected result</strong>${escape(expected)}</p>
        </article>`).join('')}
      </div>
    </section>
  ${c.id?'</div>':'</section>'}`.replace(/^[ \t]+$/gm,'');
}

export function companionIntro(c) {
  const command=agent=>`node workflows/${c.slug}/install.mjs --agent ${agent} --project ../my-project`;
  return `<header class="skill-companion">
    <p class="pc-eyebrow">${symbol(c.icon)} ${escape(c.family)}</p>
    ${illustration(c)}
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
    <p>Run the installer from a Power Chords source checkout with Node.js 24. Replace <code>../my-project</code> with your project folder.</p>
    <p>${escape(c.setup)}</p>
    <ul class="skill-rows">${[['codex','Codex / Antigravity'],['claude','Claude Code'],['cursor','Cursor'],['gemini','Gemini CLI']].map(([key,label])=>`<li><h3>${label}</h3>${copy(command(key),label+' install command')}</li>`).join('')}</ul>
    <p>Codex and Antigravity share <code>.agents/skills</code>. Install once for both.</p>
  </section>`;
}

export function pageLinks(demo=true) {
  return `<div class="skill-links">${demo?`<a class="wf-example-link" href="#demo">Try the demo ${symbol('arrow-right')}</a>`:''}<a href="#commands">Slash commands</a><a href="#checks">Checks &amp; evals</a></div>`;
}
