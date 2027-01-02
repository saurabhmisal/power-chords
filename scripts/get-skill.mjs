import {accountOrigin,symbol,workflowDownload} from './workflow-experience.mjs';
import {startHereMarkup} from './start-here.mjs';
const providers = ['ChatGPT','Claude','Codex','Gemini'];
// Values are supplied only after a directory review and a signed-in acceptance check.
export function directoryLinks(env=process.env){
  const origins={chatgpt:['chatgpt.com'],codex:['chatgpt.com','openai.com'],claude:['claude.ai','claude.com'],gemini:['gemini.google.com']};
  const links=[];
  for(const display of providers){
    const name=display.toLowerCase(), value=env['LAZO_'+name.toUpperCase()+'_LISTING'];
    if(!value)continue;
    const url=new URL(value);
    if(url.protocol!=='https:'||!origins[name].includes(url.hostname)||url.port||url.username||url.password||url.search||url.hash||!/^\/[\w./-]+$/.test(url.pathname))throw Error('Invalid '+display+' listing.');
    links.push(`<a class="pc-button" data-listing="${name}" hidden href="${url.href}" rel="noreferrer">Open in ${display}</a>`);
  }
  return links.join('');
}
export function support({includeEmail=true}={}){
  const links=[];
  const discord=process.env.LAZO_DISCORD_URL, mail=process.env.LAZO_SUPPORT_EMAIL;
  if(discord){
    if(!/^https:\/\/(?:discord\.gg\/|discord\.com\/invite\/)[\w-]+$/.test(discord))throw Error('Invalid Discord invite');
    links.push(`<a data-help="discord" href="https://lazo.tools/discord/">Join Lazo on Discord</a>`);
  }
  if(includeEmail&&mail){
    if(!/^[a-z0-9._+-]+@lazo\.tools$/i.test(mail))throw Error('Invalid support address');
    links.push(`<a data-help="email" href="mailto:${mail}">Email support</a>`);
  }
  return links.join(' ')||'<a href="https://lazo.tools/discord/">Account and setup help</a>';
}
export function getSkill(origin,slug='prd-and-specification-writing',{guided=false,home=false}={}){
  const host=accountOrigin(origin);
  const single=workflowDownload(slug,host).replaceAll('&','&amp;');
  return `<div class="pc-get" data-get-skill="${slug}" data-account-origin="${host}">
${startHereMarkup({guide:(home?'':'../../')+'downloads/power-chords-one-request.md'})}
${guided?'<p class="get-first">Choose the app where you usually type questions. You’ll see which file to get and how to use it.</p>':'  <h3>Choose your app</h3>\n'}  <div class="get-apps" data-workflow-agent role="group" aria-label="Choose your app">${providers.map((name,i)=>`<button type="button" data-app-name="${name.toLowerCase()}" aria-pressed="${!i}">${guided?symbol(['messages-square','sparkles','square-terminal','globe'][i]):''}${name}</button>`).join('')}</div>
  <div class="get-main">
    <div class="get-actions">
      ${directoryLinks()}<a class="pc-button pc-primary" data-get-one data-analytics-cta="download" href="${single}">${symbol('download')} <span>Download this skill</span></a>
      <small>Free with your Lazo account. Verify your email on your first visit.</small>
    </div>
    <div class="get-notes" aria-live="polite">
      <p data-guide>Attach the file in a new ChatGPT chat. Paste your notes and describe the result you want.</p>
      <p data-save>If your workspace supports Skills, use Skills → Add → Upload from your computer.</p>
    </div>
  </div>
  ${home?`<details class="get-options"><summary>${symbol('puzzle')} Plugins, terminal and setup help ${symbol('chevron-down')}</summary>
    ${homeTools(slug)}
    <p>If your app blocks uploads, open the Markdown file and paste the instructions in your chat. Add only files you have permission to share.</p>${support()}
  </details>`:`<div class="guide-help"><a href="../../index.html?capability=${slug}#pc-setup">More installation options</a><span>If uploads are blocked, paste the skill instructions into your chat.</span></div>`}
  </div>`;
}

function homeTools(slug){
  return `  <details class="get-extra" data-plugin hidden><summary>Get the plugin</summary><p data-plugin-help></p>
    <a data-plugin-file data-analytics-cta="download">Download plugin ZIP</a></details>
  <details class="get-extra"><summary>${symbol('square-terminal')} Terminal guide</summary>
    <p>Get the <a href="#portable-download">portable skills ZIP</a> at the top of this page. Unzip the file and open a terminal inside Power-Chords. Use Node.js 24.</p>
    <div class="terminal-fields"><label>App<select data-cli><option value="codex">Codex</option><option value="claude">Claude Code</option><option value="gemini">Gemini CLI</option><option value="antigravity">Antigravity</option><option value="cursor">Cursor</option></select></label>
    <label>Install<select data-scope><option value="one">This skill</option><option value="all">All bundled skills</option></select></label></div>
    <p>Replace ../my-project with your project folder.</p>
    <p data-gemini-trust hidden>Gemini CLI skips skills in untrusted folders. Open a project you trust and run gemini skills list --all.</p>
    <pre class="pc-terminal" data-workflow-command>node install.mjs install ${slug} --agent codex --project ../my-project</pre>
    <button type="button" class="pc-button" data-get-copy aria-live="polite">Copy command</button>
    <p>Open a new session and check the skill list. To check the files, change the second “install” to “verify”. Use “remove” to uninstall.</p>
  </details>`;
}
