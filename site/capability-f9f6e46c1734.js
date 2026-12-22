(()=>{
 const demo=document.querySelector('[data-demo-image]');
 const play=document.querySelector('[data-demo-toggle]');
 const mobile=document.querySelector('[data-mobile-demo]');
 const mobilePoster=document.querySelector('[data-mobile-poster]');
 const reducedPoster=document.querySelector('[data-reduced-poster]');
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!preference.matches;
 let pausedByUser=false;
 function setPlaying(value){
   playing=value;
   demo.src=value?demo.dataset.gif:demo.dataset.poster;
   if(mobile)mobile.srcset=value?mobile.dataset.gif:mobile.dataset.poster;
   if(mobilePoster)mobilePoster.media=value?'not all':'(max-width:600px) and (prefers-reduced-motion: reduce)';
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
 // Keep the answer key out of a copied evaluation input.
 for(const section of ['#commands','#evals','#use-it']){
   document.querySelector(section)?.querySelectorAll('[data-skill-copy], [data-case-copy]').forEach(button=>{
     const value=button.parentElement.querySelector('code, [data-eval-input]');
     const initial=button.textContent;
     const name=button.getAttribute('aria-label');
     let reset;
     button.addEventListener('click',async()=>{
       try {
         await navigator.clipboard.writeText(value.textContent);
         button.textContent='Copied';
         button.setAttribute('aria-label',name+' (copied)');
       } catch {
         const range=document.createRange(),selection=window.getSelection();
         range.selectNodeContents(value);
         selection.removeAllRanges();
         selection.addRange(range);
         button.textContent='Selected';
         button.setAttribute('aria-label','Selected. Copy the highlighted text manually.');
       }
       clearTimeout(reset);
       reset=setTimeout(()=>{
         button.textContent=initial;
         button.setAttribute('aria-label',name);
       },2400);
     });
   });
 }
// Build the selector from the published commands. Without JS the full list stays visible.
 const filter=document.querySelector('[data-command-filter]');
 if(filter){
   const select=filter.querySelector('select');
   const rows=Array.from(document.querySelectorAll('#agent-shortcuts > li'));
   const custom=document.querySelector('#commands .skill-more');
   for(const row of rows){
     const agent=row.querySelector('h3').textContent.trim();
     row.dataset.agent=agent;
     select.add(new Option(agent,agent));
   }
   const showCommands=()=>{
     for(const row of rows)row.hidden=Boolean(select.value && row.dataset.agent!==select.value);
     custom.hidden=Boolean(select.value && select.value!=='Gemini CLI');
   };
   const agents={chatgpt:'ChatGPT',claude:'Claude chat',codex:'Codex CLI / IDE',gemini:'Gemini web'};
   const choose=button=>{
     select.value=agents[button.dataset.appName]||'';
     showCommands();
   };
   for(const button of document.querySelectorAll('[data-app-name]')){
     button.addEventListener('click',()=>choose(button));
     if(button.getAttribute('aria-pressed')==='true')choose(button);
   }
   select.addEventListener('change',showCommands);
   filter.hidden=false;
 }
 // Core instructions stay inline. Optional resources remain readable without JavaScript.
 if(window.HTMLDialogElement?.prototype.showModal){
   for(const resource of document.querySelectorAll('[data-reference]')){
     const hash='#'+resource.id;
     const link=document.querySelector(`a[href="${hash}"]`);
     const close=resource.querySelector('[data-close-report]');
     if(!link || !close)continue;
     const dialog=document.createElement('dialog');
     dialog.className='skill-report';
     dialog.setAttribute('aria-labelledby',resource.getAttribute('aria-labelledby'));
     resource.replaceWith(dialog);
     dialog.append(resource);
     close.hidden=false;
     link.setAttribute('aria-haspopup','dialog');
     const show=()=>{
       dialog.showModal();
       dialog.scrollTop=0;
       close.focus({preventScroll:true});
     };
     link.addEventListener('click',event=>{
       if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
       event.preventDefault();
       show();
     });
     close.addEventListener('click',()=>dialog.close());
     dialog.addEventListener('click',event=>{
       if(event.target.closest('a[href^="#"]'))dialog.close();
     });
     const followHash=()=>{
       if(location.hash===hash){
         (link.closest('.guide-step')||link).scrollIntoView({block:'center'});
         link.focus({preventScroll:true});
         show();
       }else if(dialog.open)dialog.close();
     };
     window.addEventListener('hashchange',followHash);
     followHash();
   }
 }
 for(const [selector,target,message] of [['[data-copy-prompt]','#pc-example-prompt','Starter prompt copied. Paste it into a new chat in your AI app.'],['[data-copy-setup]','[data-workflow-command]','Install command copied.']]){
  document.querySelector(selector)?.addEventListener('click',async event=>{
   const button=event.currentTarget,label=button.querySelector('span:last-child')||button,status=document.querySelector('[data-copy-status]');
   try{await navigator.clipboard.writeText(document.querySelector(target).textContent);try{window.lazoAnalytics?.trackEvent?.('copy_success',{product:'power-chords',method:'chat',scope:'one'});}catch{}label.textContent='Copied';if(status)status.textContent=message;}
   catch {
     const range=document.createRange(),selection=window.getSelection();
     range.selectNodeContents(document.querySelector(target));
     selection.removeAllRanges();selection.addRange(range);
     label.textContent='Selected';
     if(status)status.textContent='Copy the selected text manually.';
   }
  });
 }
})();

// Enhance the published guide in place. Without JavaScript every step stays readable.
(() => {
  const steps = [...document.querySelectorAll('.guided > .guide-step')];
  if (!steps.length) return;
  const group = document.createElement('div');
  group.className = 'guide-controls';
  const toggleAll = document.createElement('button');
  toggleAll.type = 'button';
  group.append(toggleAll);
  steps[0].before(group);
  // The copy button reads textContent. Keep both paragraph breaks intact.
  const prompt = document.getElementById('pc-example-prompt');
  const parts = prompt?.textContent.split('\n\n');
  if (parts?.length === 3) {
    const sample = document.createElement('span');
    sample.className = 'prompt-sample';
    const split = parts[1].indexOf('\n');
    if (split > 0) {
      const title = document.createElement('strong');
      title.textContent = parts[1].slice(0, split);
      sample.append(title, parts[1].slice(split));
    } else {
      sample.textContent = parts[1];
    }
    prompt.replaceChildren(parts[0] + '\n\n', sample, '\n\n' + parts[2]);
  }

  const hints = {
    'use-it': 'Choose your app and get the file',
    example: 'What to share and what to type',
    checks: 'What to expect and how to check it'
  };
  const initialTarget = document.getElementById(location.hash.slice(1));
  const commands=document.getElementById('commands');
  const commandButton=document.createElement('button');
  function setCommands(open){
    if(!commands)return;
    commands.hidden=!open;
    commandButton.setAttribute('aria-expanded',String(open));
    commandButton.textContent=open?'Hide optional commands':'Already installed the skill? Show optional commands';
  }
  if(commands){
    commandButton.type='button';
    commandButton.className='more-options';
    commandButton.setAttribute('aria-controls','commands');
    commands.before(commandButton);
    commandButton.addEventListener('click',()=>setCommands(commands.hidden));
    setCommands(commands.contains(initialTarget));
  }
  const controls = steps.map(step => {
    const heading = step.querySelector('.guide-heading h2');
    const content = step.querySelector('.guide-heading + *');
    content.id ||= step.id + '-content';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'guide-toggle';
    toggle.setAttribute('aria-controls', content.id);
    toggle.setAttribute('aria-expanded', 'true');
    const hint = document.createElement('small');
    hint.textContent = hints[step.id];
    hint.setAttribute('aria-hidden', 'true');
    toggle.append(...heading.childNodes, hint);
    heading.append(toggle);
    const setOpen = open => {
      content.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    };
    setOpen(step === steps[0] || step.contains(initialTarget));
    toggle.addEventListener('click', () => { setOpen(content.hidden); sync(); });
    return {step, content, setOpen};
  });
  const allOpen = () => controls.every(({content}) => !content.hidden);
  function sync() { toggleAll.textContent = allOpen() ? 'Collapse all' : 'Expand all'; }
  toggleAll.setAttribute('aria-controls', controls.map(({content}) => content.id).join(' '));
  toggleAll.addEventListener('click', () => {
    const open = !allOpen();
    controls.forEach(item => item.setOpen(open));
    sync();
  });
  sync();

  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    const item = controls.find(({step}) => step.contains(target));
    if (!item) return;
    const showShortcuts=target?.closest('#commands')&&commands.hidden;
    if(showShortcuts)setCommands(true);
    if (!item.content.hidden&&!showShortcuts) return;
    item.setOpen(true);
    sync();
    target.scrollIntoView({block:'start'});
  }
  if(initialTarget)reveal(location.hash);
  window.addEventListener('hashchange', () => reveal(location.hash));
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) reveal(anchor.hash);
  });
})();

// Checks belong to this reading session. Nothing is sent or stored.
for (const list of document.querySelectorAll('.skill-manual')) {
  const count = list.querySelector('[data-review-count]');
  const boxes = [...list.querySelectorAll('input[type=checkbox]')];
  const update = () => {
    const checked = boxes.filter(box => box.checked).length;
    count.textContent = checked + ' of ' + boxes.length + ' checked';
  };
  list.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
  count.hidden = false;
}

// Companion examples switch between prepared outcomes without uploading material.
for (const choices of document.querySelectorAll('.story-options')) {
  const buttons = choices.querySelectorAll('button');
  const results = choices.closest('.guide-story').querySelector('[aria-live]').children;
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    buttons.forEach((option, j) => {
      option.setAttribute('aria-pressed', String(i === j));
      results[j].hidden = i !== j;
    });
  }));
  choices.hidden = false;
}

(() => {
 const frame=document.querySelector('.live-activity iframe');
 if(frame)window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!==location.origin)return;
  const data=event.data;
  if(data?.type==='pc-activity-height'&&Number.isInteger(data.height)&&data.height>0)
   frame.style.height=Math.min(6000,data.height+2)+'px';
 });
 const button=document.querySelector('[data-walkthrough]');
 if(button)button.onclick=()=>{
  const panel=document.getElementById('walkthrough');
  panel.hidden=!panel.hidden;
  button.setAttribute('aria-expanded',String(!panel.hidden));
 };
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
    phase = 2,
    mode = 'finished';
  const durations = [9000, 12000];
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
    lines.forEach((line, i) => (line.hidden = i !== 0 && i !== phase + selected));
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

  function choose(index,manual=true) {
    if(manual)try{window.lazoAnalytics?.trackEvent?.('example_changed',{product:'power-chords'});}catch{}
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
  const invite = one('[data-invite]');
  if (invite) invite.hidden = false;
  one('.sd-playback').hidden = false;
  reduced.addEventListener?.('change', (event) => {
    if (event.matches && phase !== 2) choose(0,false);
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
