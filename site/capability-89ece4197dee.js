(()=>{
 const demo=document.querySelector('[data-demo-image]');
 const play=document.querySelector('[data-demo-toggle]');
 const reducedPoster=document.querySelector('[data-reduced-poster]');
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!preference.matches;
 let pausedByUser=false;
 function setPlaying(value){
   playing=value;
   demo.src=value?demo.dataset.gif:demo.dataset.poster;
   if(reducedPoster)reducedPoster.media=value?'not all':'(prefers-reduced-motion: reduce)';
   play.textContent=value?'Pause animation':'Resume animation';
   play.setAttribute('aria-pressed',String(value));
 }
 if(demo&&play){
   setPlaying(playing);
   play.addEventListener('click',()=>{pausedByUser=playing;setPlaying(!playing);});
   preference.addEventListener('change',event=>{if(event.matches)setPlaying(false);else if(!pausedByUser)setPlaying(true);});
 }
 const viewer = document.querySelector('.workflow-viewer');
 if (viewer?.showModal && demo) {
   const zoom = viewer.querySelector('[data-diagram-zoom]');
   const picture = viewer.querySelector('img');
   function setZoom(active) {
     zoom.setAttribute('aria-pressed', String(active));
     zoom.textContent = active ? 'Fit to window' : 'Zoom in';
     picture.classList.toggle('actual-size',active);
     picture.parentElement.scrollTop = picture.parentElement.scrollLeft = 0;
   }
   document.querySelector('[data-open-diagram]').addEventListener('click',event => {
     if (event.metaKey || event.ctrlKey || event.shiftKey) return;
     event.preventDefault();
     picture.src = demo.dataset.poster;
     setZoom(false);
     viewer.showModal();
   });
   viewer.addEventListener('click',event => {
     if (event.target === viewer || event.target.closest('[data-diagram-close]')) viewer.close();
     else if (event.target === zoom || event.target === picture) setZoom(!picture.classList.contains('actual-size'));
   });
 }
 const testMode=new URLSearchParams(location.search).get('analytics');
 if(['test','exclude','off'].includes(testMode))for(const link of document.querySelectorAll('a[data-analytics-cta="download"]')){const target=new URL(link.href);target.searchParams.set('analytics',testMode);link.href=target.href;}
 const method=document.querySelector('#workflow');
 if(method){
   const revealMethod=()=>{if(location.hash==='#workflow')method.open=true;};
   window.addEventListener('hashchange',revealMethod);
   revealMethod();
   document.querySelector('.wf-journey a[href="#workflow"]')?.addEventListener('click',event=>{
     if(!event.metaKey && !event.ctrlKey && !event.shiftKey)method.open=true;
   });
 }
 const slug=document.querySelector('[data-workflow]')?.dataset.workflow;
 const agent=document.querySelector('[data-workflow-agent]');
 const directions={
  chat:['Open a new chat in ChatGPT or Claude.','Attach the workflow file you downloaded.','Add your inputs and paste the starter prompt below.'],
  codex:['Open your project in Codex.','Add the downloaded file and ask Codex to install it as a project skill.','Add your inputs and paste the starter prompt below.'],
  claude:['Open your project in Claude Code.','Add the downloaded file and ask Claude Code to install it as a project skill.','Add your inputs and paste the starter prompt below.'],
  cursor:['Open your project in Cursor.','Add the downloaded file and ask Cursor to install it as a project skill.','Add your inputs and paste the starter prompt below.'],
  gemini:['Open your project in Gemini CLI.','Add the downloaded file and ask Gemini CLI to install it as a project skill.','Add your inputs and paste the starter prompt below.']
 };
 if(agent&&/^[a-z0-9-]+$/.test(slug||'')){
  const update=()=>{
   const copied = document.querySelector('[data-copy-setup] span:last-child');
   if(copied && copied.textContent === 'Copied') copied.textContent='Copy command';
   const items=document.querySelectorAll('[data-agent-steps] li');
   const instructions=directions[agent.value]||directions.chat;
   const icons=agent.value==='chat'?['messages-square','file-text']:['folder-open','package'];
   items.forEach((item,i)=>{
     item.lastElementChild.textContent=instructions[i];
     if(icons[i])item.firstElementChild.className='wf-symbol wf-icon-'+icons[i];
   });
   const platform=agent.value==='chat'?'codex':agent.value;
   document.querySelector('[data-workflow-command]').textContent='git clone https://github.com/saurabhmisal/power-chords.git\ncd power-chords\nnode scripts/capabilities-cli.mjs install '+slug+' --agent '+platform+' --project ../my-project';
  };
  agent.addEventListener('change',update);update();
 }
 for(const [selector,target,message] of [['[data-copy-prompt]','#pc-example-prompt','Starter prompt copied. Add your own inputs in your agent.'],['[data-copy-setup]','[data-workflow-command]','Install command copied.']]){
  document.querySelector(selector)?.addEventListener('click',async event=>{
   const button=event.currentTarget,label=button.querySelector('span:last-child')||button,status=document.querySelector('[data-copy-status]');
   try{await navigator.clipboard.writeText(document.querySelector(target).textContent);label.textContent='Copied';if(status)status.textContent=message;}
   catch {
     const range=document.createRange(),selection=window.getSelection();
     range.selectNodeContents(document.querySelector(target));
     selection.removeAllRanges();selection.addRange(range);
     label.textContent='Selected · Copy manually';
   }
  });
 }
})();
