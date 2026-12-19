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
 const method=document.querySelector('#workflow');
 if(method){
   const revealMethod=()=>{if(location.hash==='#workflow')method.open=true;};
   window.addEventListener('hashchange',revealMethod);
   revealMethod();
   document.querySelector('.wf-journey a[href="#workflow"]')?.addEventListener('click',event=>{
     if(!event.metaKey && !event.ctrlKey && !event.shiftKey)method.open=true;
   });
 }
 for(const [selector,target,message] of [['[data-copy-prompt]','#pc-example-prompt','Starter prompt copied. Add your own inputs in your agent.'],['[data-copy-setup]','[data-workflow-command]','Install command copied.']]){
  document.querySelector(selector)?.addEventListener('click',async event=>{
   const button=event.currentTarget,label=button.querySelector('span:last-child')||button,status=document.querySelector('[data-copy-status]');
   try{await navigator.clipboard.writeText(document.querySelector(target).textContent);try{window.lazoAnalytics?.trackEvent?.('copy_success',{product:'power-chords',method:'chat',scope:'one'});}catch{}label.textContent='Copied';if(status)status.textContent=message;}
   catch {
     const range=document.createRange(),selection=window.getSelection();
     range.selectNodeContents(document.querySelector(target));
     selection.removeAllRanges();selection.addRange(range);
     label.textContent='Selected · Copy manually';
   }
  });
 }
})();
