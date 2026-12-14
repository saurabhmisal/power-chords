(()=>{
 const root=document.getElementById('pc-site');if(!root)return;
 const setup=root.querySelector('#pc-setup'),platform=root.querySelector('#pc-platform'),capability=root.querySelector('#pc-capability'),command=root.querySelector('#pc-command'),download=root.querySelector('#pc-download');
 const search=root.querySelector('#pc-library-search'),family=root.querySelector('#pc-library-family'),cards=[...root.querySelectorAll('.capability-card')];
 if (search && family) {
   const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
   const data = cards.map(card => normalize([
     card.querySelector('h3').textContent,card.dataset.family,card.dataset.keywords,
     card.querySelector('h3 + p').textContent
   ].join(' ')));
   const results = root.querySelector('#pc-library-results');
   const empty = root.querySelector('#pc-library-empty');
   function filter() {
     const terms = normalize(search.value).split(' ').filter(Boolean);
     let count = 0;
     cards.forEach((card, i) => {
       const match = (family.value === 'all' || family.value === card.dataset.family)
         && terms.every(word => data[i].includes(word));
       card.hidden = !match;
       if (match) count++;
     });
     results.textContent = count + (count === 1 ? ' workflow found.' : ' workflows found.');
     empty.hidden = count !== 0;
   }
   function saveFilters() {
     filter();
     // Keep the previous view when returning from a workflow, without putting queries in URLs.
     try { history.replaceState({...history.state,filters:{query:search.value,family:family.value}},''); } catch {}
   }
   function restoreFilters() {
     const saved = history.state?.filters;
     if (saved) {
       search.value = saved.query;
       family.value = [...family.options].some(item => item.value === saved.family) ? saved.family : 'all';
     }
     filter();
   }
   search.addEventListener('input',saveFilters);
   family.addEventListener('change',saveFilters);
   root.querySelector('#pc-library-reset').addEventListener('click',() => {
     search.value = '';
     family.value = 'all';
     saveFilters();
     search.focus();
   });
   window.addEventListener('pageshow',restoreFilters);
   restoreFilters();
 }
 if(!setup)return;
 function update(){root.querySelector("#copy-install").textContent="Copy commands";const ending=platform.value==='other'?'--dest ../my-project/custom-skills':'--agent '+platform.value+' --project ../my-project';command.textContent='git clone https://github.com/saurabhmisal/power-chords.git\ncd power-chords\nnode scripts/capabilities-cli.mjs install '+capability.value+' '+ending;const target=new URL('/signup',root.querySelector('[data-account-origin]').dataset.accountOrigin);target.searchParams.set('product','power-chords');target.searchParams.set('workflow',capability.value);const analytics=new URLSearchParams(location.search).get('analytics');if(analytics)target.searchParams.set('analytics',analytics);download.href=target.href;root.querySelector('#pc-setup-guide').textContent=platform.value==='other'?'Attach your downloaded file to a new chat. Add your notes and ask your agent to use the workflow.':'Open your project in '+({codex:'Codex',claude:'Claude Code',cursor:'Cursor',gemini:'Gemini CLI'})[platform.value]+'. Add your downloaded file and ask your agent to install it as a project skill. Then add your inputs.';}

 root.addEventListener('click',event=>{const link=event.target.closest('[data-open-setup],[data-install]');if(!link)return;setup.open=true;if(link.dataset.install){capability.value=link.dataset.install;update();}});
 platform.addEventListener('change',update);capability.addEventListener('change',update);
 const selected=new URLSearchParams(location.search).get('capability');if(selected&&[...capability.options].some(option=>option.value===selected)){capability.value=selected;setup.open=true;}
 function openDeepLink() {
   if (location.hash === '#pc-setup') setup.open = true;
 }
 window.addEventListener('hashchange',openDeepLink);
 openDeepLink();
 const copy = root.querySelector('#copy-install');
 copy.addEventListener('click',async () => {
   const current = command.textContent;
   try {
     await navigator.clipboard.writeText(current);
     if (current === command.textContent) copy.textContent = 'Copied';
   } catch {
     const range = document.createRange();
     range.selectNodeContents(command);
     const selection = window.getSelection();
     selection.removeAllRanges();
     selection.addRange(range);
     copy.textContent = 'Selected · Copy manually';
   }
 });
 update();
})();
