// Leave all icons in place on older browsers and when reduced motion is enabled.
;(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.35});
  document.querySelectorAll('.wf-journey, .skill-art, .spot, .pc-icon, .wf-results li .wf-symbol, .wf-method li .wf-symbol, .wf-family-mark, .wf-file-icon, .pc-sample .wf-symbol, .wf-input-icon, .wf-page .pc-eyebrow .wf-symbol, .wf-related-icon, summary .wf-symbol:first-child, .pc-update-icon svg, #related-heading .wf-symbol').forEach(node => observer.observe(node));
})();
// Replay only on request. Motion preference changes take effect without a reload.
;(() => {
  const scene = document.querySelector('.story-art');
  if (!scene || !window.matchMedia || !scene.getAnimations) return;
  const replay = scene.querySelector('[data-replay]');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function sync() { replay.hidden = preference.matches; }
  sync();
  preference.addEventListener?.('change', sync);
  replay.addEventListener('click', () => {
    if (preference.matches) return;
    for (const animation of scene.getAnimations({subtree:true})) {
      animation.currentTime = 0;
      animation.play();
    }
  });
})();
// One component on the home page and on each skill page. No host installs silently.
;(()=>{
 const root=document.querySelector('[data-get-skill]');
 const track=(event,params)=>{try{window.lazoAnalytics?.trackEvent?.(event,{product:'power-chords',...params})}catch{}};
 document.querySelectorAll('[data-help]').forEach(a=>a.addEventListener('click',()=>track('help_open',{method:a.dataset.help})));
 if(!root)return;
 const guides={
  chatgpt:['','Download this skill','Attach the file in a new ChatGPT chat. Paste your notes and describe the result you want.','If your workspace supports Skills, use Skills → Add → Upload from your computer.'],
  claude:['claude','Download for Claude','In Claude, open Plugins → Add → Upload plugin. Choose the ZIP and review the skill.','Enable code execution if your workspace permits it. Start a new chat and add your notes.'],
  gemini:['zip','Download for Gemini','In Gemini on the web, go to Customize → Skills → Create → Upload. Select the ZIP and confirm.','Open a new chat. Mention the skill and add your notes.'],
  codex:['zip','Download for Codex','Unzip the file. Ask Codex to install the whole folder as a project skill.','Review the files and start a new chat. You can also open Workspace.html in your browser.']
 };
 const listings=root.querySelectorAll('[data-listing]');
 listings.forEach(link=>link.addEventListener('click',()=>track('listing_open',{app:link.dataset.listing,method:'plugin'})));
 const select=document.querySelector('#pc-capability');
 const q=s=>root.querySelector(s);
 const cli=q('[data-cli]'),scope=q('[data-scope]'),one=q('[data-get-one]'),all=document.querySelector('[data-get-all]'),copy=q('[data-get-copy]'),command=q('[data-workflow-command]'),plugin=q('[data-plugin]'),file=q('[data-plugin-file]');
 let app='chatgpt';
 function url(format,slug){
    const u=new URL('/signup',root.dataset.accountOrigin);
    u.searchParams.set('product','power-chords');
    if(slug)u.searchParams.set('workflow',slug);
    if(format)u.searchParams.set('format',format);
    u.searchParams.set('app',app);
    const test=new URLSearchParams(location.search).get('analytics');
    if(['test','exclude','off'].includes(test))u.searchParams.set('analytics',test);
    return u.href;
 }
 function update(){
   const slug=select?.value||root.dataset.getSkill;
   if(!/^[a-z0-9-]+$/.test(slug))return;
   const [format,label,first,last]=guides[app];
   one.href=url(format,slug);
   one.querySelector('span:last-child').textContent=label;
   q('[data-guide]').textContent=first;q('[data-save]').textContent=last;
   listings.forEach(link=>link.hidden=link.dataset.listing!==app);
   if(!all)return;
   all.href=url('all');
   plugin.hidden=app==='gemini';
   plugin.open=false;
   if(!plugin.hidden){
     const claude=app==='claude';
     q('[data-plugin] summary').textContent=claude?'Claude plugin · all skills':app==='codex'?'Codex plugin · all skills':'Desktop plugin · advanced setup';
     file.href=url(claude?'claude':'openai');
     q('[data-plugin-help]').textContent=claude?'Upload this ZIP in Claude under Plugins → Add → Upload plugin. Review its contents before you confirm.':'Local setup requires the Codex CLI. Unzip the file and open Power-Chords-OpenAI in a terminal. Run “codex plugin marketplace add .” and select Power Chords in the plugin browser. If local plugins are unavailable, use the single skill above.';
   }else file.removeAttribute('href');
   command.textContent='node install.mjs install '+(scope.value==='all'?'--all':slug)+' --agent '+cli.value+' --project ../my-project';
   q('[data-gemini-trust]').hidden=cli.value!=='gemini';
   copy.textContent='Copy command';
 }
 root.querySelectorAll('[data-app-name]').forEach(button=>button.addEventListener('click',()=>{
   app=button.dataset.appName;
   root.querySelectorAll('[data-app-name]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   if(cli)cli.value=app==='chatgpt'?'codex':app;
   track('tool_selected',{app});update();
 }));
 for(const field of [select,cli,scope])field?.addEventListener('change',update);
 select?.addEventListener('skillchange',update);
 for(const [link,method,size] of [[one,'skill','one'],[all,'zip','all'],[file,'plugin','all']]){
    link?.addEventListener('click',()=>track('install_handoff',{app,method,scope:size}));
 }
 copy?.addEventListener('click',async()=>{
   const text=command.textContent;
   try{
     await navigator.clipboard.writeText(text);
     if(text!==command.textContent)return;
     copy.textContent='Copied';
     track('copy_success',{method:'terminal',scope:scope.value,app:cli.value});
   }catch{
     track('copy_failed',{method:'terminal',scope:scope.value,result:'error'});
     const range=document.createRange();range.selectNodeContents(command);
     const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
     copy.textContent='Selected · Copy manually';
   }
 });
 const selectedApp=new URLSearchParams(location.search).get('app');
 if(Object.hasOwn(guides,selectedApp)){
   app=selectedApp;if(cli)cli.value=app==='chatgpt'?'codex':app;
   root.querySelectorAll('[data-app-name]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.appName===app)));
 }
 update();
})();
