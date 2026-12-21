import {shortcutArt,illustration} from './skill-art.mjs';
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

const reportLink=`<a class="skill-report-link" href="#evals">${symbol('book-open')} Try two examples ${symbol('arrow-right')}</a>`;

export function reviewSection(c,{checks,cases,coverage}) {
  const {route,automated,limit}=coverage;
  const rule=c.validation.replace('; ','. ').replace(/\. ([a-z])/,(_,x)=>'. '+x.toUpperCase());
  const pointers=[rule.replace(/[.]?$/,'.'),...checks];
  const manual=`<div class="skill-manual">
    <div class="review-heading">
      <h3>${symbol('list-checks')} What to check yourself</h3>
      <output data-review-count hidden></output>
    </div>
    <ul>${pointers.map(text=>`<li><label><input type="checkbox" autocomplete="off"><span>${escape(text)}</span></label></li>`).join('')}</ul>
  </div>`;
  const reminder=`<aside class="review-note">
    <h3>${symbol('circle-help')} Keep in mind</h3>
    <p>${escape(limit)}</p>
    ${reportLink}
  </aside>`;
  const runtime=c.id?'':`<div>
    <h3>Execution</h3><p>${escape(route)}</p>
    <h3>Automated checks</h3><p>${escape(automated)}</p>
  </div>`;
  return `${c.id?`<div class="skill-section skill-review">
    <div class="skill-columns">${manual}${reminder}</div>`:`<section class="skill-section skill-review" id="checks" aria-labelledby="checks-title">
    <p class="pc-eyebrow">${symbol('clipboard-check')} Quality checks</p>
    <h2 id="checks-title">How this skill works</h2>
    <div class="skill-columns">${runtime}<div>${manual}${reminder}</div></div>`}
    <section id="evals" data-reference class="skill-evals" aria-labelledby="evals-title">
      <header class="report-heading">
        <h3 id="evals-title">Try these examples</h3>
        <button type="button" data-close-report hidden>Close</button>
      </header>
      <p>Run each task separately with the requested files. Compare your output with the expected result.</p>
      <div class="skill-columns">
        ${cases.map(({input,expected},i)=>`<article data-eval="${i?'boundary':'standard'}">
          <h4>${symbol(i?'compass':'file-text')} ${i?'Edge case':'Typical task'}</h4>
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
  ${companionStory(c.slug)}
  <section class="skill-section" id="use-it">
    <h2>Install this workflow</h2>
    <p>Run the installer from a Power Chords source checkout with Node.js 24. Replace <code>../my-project</code> with your project folder.</p>
    <p>${escape(c.setup)}</p>
    <ul class="skill-rows">${[['codex','Codex / Antigravity'],['claude','Claude Code'],['cursor','Cursor'],['gemini','Gemini CLI']].map(([key,label])=>`<li><h3>${label}</h3>${copy(command(key),label+' install command')}</li>`).join('')}</ul>
    <p>Codex and Antigravity share <code>.agents/skills</code>. Install once for both.</p>
  </section>`;
}

export function pageLinks(demo=true) {
  return `<div class="skill-links">${demo?`<a class="wf-example-link" href="#demo">Try the demo ${symbol('arrow-right')}</a>`:''}<a href="#commands">Slash commands</a><a href="#checks">Checks &amp; examples</a></div>`;
}

const examples={
  'no-ai-slop':{
    title:'What can the team say about retention?',
    stages:[
      ['Original draft','“The pilot may improve retention. We have not measured the effect yet.”'],
      ['Editorial review','“The pilot improves retention” sounds decisive, but it turns an untested possibility into a claim. In a review, flag that risk and leave the draft intact.'],
      ['Requested edit','If the writer wants a shorter version, keep the uncertainty. “We haven’t measured whether the pilot improves retention.”']
    ]
  },
  'reel-to-knowledge':{
    title:'Finding a launch reminder in a saved clip',
    stages:[
      ['Source clip','A three-second clip you can use has a caption at 00:01.300. “Measure activation before launch.”'],
      ['Capture the line','Keep the caption, timestamp and clip reference together. Without captions or an authorized transcription, stop before creating an empty note.'],
      ['Find it again','Import the same clip twice and search for “activation”. Check that one note leads back to the right moment.']
    ]
  },
  prism:{
    title:'Should an AI assistant reply to customers?',
    stages:[
      ['The decision','Support wants faster replies. A polished demo leaves one question open. Will the assistant recognize when a customer needs a person?'],
      ['Compare options','Consider automatic replies, drafts reviewed by staff, or waiting. Use approved examples of routine requests and cases that require a handoff.'],
      ['A first test','Start with reviewed drafts. Track missed handoffs and harmful omissions. Agree on a stop rule with support before expanding the pilot.']
    ]
  }
};

export function companionStory(slug){
  const {title,stages}=examples[slug];
  const icons=['file-text','scan-search','clipboard-check'];
  return `<section class="guide-story" aria-labelledby="story-title">
    <div class="story-heading"><div><p>Worked example</p><h2 id="story-title">${escape(title)}</h2></div></div>
    <ol class="companion-stages">${stages.map(([heading,body],i)=>`<li><h3>${symbol(icons[i])}${escape(heading)}</h3><p>${escape(body)}</p></li>`).join('')}</ol>
  </section>`;
}
