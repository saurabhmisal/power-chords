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

// Each skill ships only its own prepared views. No model, network or account required.
(() => {
  const root = document.querySelector('[data-app]');
  if (!root) return;
  const one = (s) => root.querySelector(s);
  const all = (s) => Array.from(root.querySelectorAll(s));
  const toggle = one('[data-toggle]');
  const choices = all('[data-choice]');
  const lines = all('[data-line]');
  const views = all('[data-view]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false,
    timer,
    phase = reduced.matches ? 2 : 0,
    mode = reduced.matches ? 'finished' : 'auto';
  const durations = [3200, 3900];
  let remaining = durations[0],
    started = 0;

  function stop() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
  }

  function sync() {
    const running = mode === 'auto' && visible && !document.hidden;
    root.classList.toggle('sd-running', running);
    if (!running) {
      stop();
      return;
    }
    if (timer !== undefined) return;
    started = performance.now();
    timer = setTimeout(() => {
      timer = undefined;
      if (mode !== 'auto') return;
      phase++;
      if (phase === 2) mode = 'finished';
      remaining = durations[phase] || 0;
      render(0);
    }, remaining);
  }

  function render(selected) {
    root.dataset.phase = String(phase);
    root.dataset.mode = mode;
    lines.forEach((line, i) => (line.hidden = i !== phase + selected));
    one('[data-sample]').hidden = phase !== 0;
    views.forEach((view, i) => (view.hidden = phase === 0 || i !== selected));
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(selected === i));
      if (i > 1) button.hidden = selected === 0;
    });
    const pause = mode === 'auto';
    if (phase === 2 && document.activeElement === toggle)
      one('[data-restart]').focus({ preventScroll: true });
    toggle.hidden = phase === 2;
    toggle.lastElementChild.textContent = pause ? 'Pause' : 'Resume';
    toggle.firstElementChild.className = 'wf-symbol wf-icon-' + (pause ? 'pause' : 'play');
    sync();
  }

  function choose(index) {
    stop();
    mode = 'manual';
    phase = 2;
    render(index);
  }
  choices.forEach((button, index) => button.addEventListener('click', () => choose(index)));
  toggle.addEventListener('click', () => {
    if (phase === 2) return;
    mode = mode === 'auto' ? 'paused' : 'auto';
    render(0);
  });
  one('[data-restart]').addEventListener('click', () => {
    stop();
    phase = 0;
    remaining = durations[0];
    mode = 'auto';
    render(0);
  });
  one('.sd-actions').hidden = false;
  one('.sd-playback').hidden = false;
  reduced.addEventListener?.('change', (event) => {
    if (event.matches && phase !== 2) choose(0);
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: [0, 0.35] },
    ).observe(root);
  } else visible = true;
  render(0);
})();
