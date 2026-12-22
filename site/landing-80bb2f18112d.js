(()=>{
 const root=document.getElementById('pc-site');if(!root)return;
 const setup=root.querySelector('#pc-setup'),capability=root.querySelector('#pc-capability');
 const search=root.querySelector('#pc-library-search'),family=root.querySelector('#pc-library-family'),cards=[...root.querySelectorAll('.capability-card')];
 if (search && family) {
   const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
   const data = cards.map(card => normalize([
     card.querySelector('h3').textContent,card.dataset.family,card.dataset.keywords,
     card.querySelector('h3 + p').textContent
   ].join(' ')));
   const results = root.querySelector('#pc-library-results');
   const empty = root.querySelector('#pc-library-empty');
   const batch = 12;
   let goal='';
   const goals=root.querySelector('#goal-list');
   if(goals)for(const name of ['',...new Set(cards.map(card=>card.dataset.goal))]){
     const button=document.createElement('button');
     button.type='button';button.textContent=name||'All tasks';button.dataset.group=name;
     button.addEventListener('click',()=>{goal=name;family.value='all';restart()});
     goals.append(button);
   }
   const pager = root.querySelector('.catalog-paging');
   const more = root.querySelector('[data-more]');
   const expand = root.querySelector('[data-expand]');
   let limit = batch;
   function filter() {
     const terms = normalize(search.value).split(' ').filter(Boolean);
     for(const b of goals?.children||[])b.setAttribute('aria-pressed',String(b.dataset.group===goal));
     const matches = cards.filter((card,i)=>(!goal||card.dataset.goal===goal)&&
       (family.value === 'all' || family.value === card.dataset.family)
       && terms.every(word => data[i].includes(word)));
     const visible = new Set(matches.slice(0,limit));
     for (const card of cards) card.hidden = !visible.has(card);
     const count = matches.length;
     const limited = count > limit;
     const skills = (limited ? limit+' of ' : '')+count+(count===1?' skill':' skills');
     results.textContent = count ? skills : 'No results';
     empty.hidden = count > 0;
     pager.hidden = !count || count <= batch;
     more.hidden = !limited;
     expand.hidden = count <= batch;
     expand.textContent = limited ? 'Show all' : 'Show fewer';
   }
   function saveFilters() {
     filter();
     // Restore the same set on Back without including search terms in the URL.
     try { history.replaceState({...history.state,filters:{goal,query:search.value,family:family.value,limit}},''); } catch {}
   }
   function restoreFilters() {
     const saved = history.state?.filters;
     if (saved) {
       goal=saved.goal||'';
       search.value = saved.query;
       family.value = [...family.options].some(item => item.value === saved.family) ? saved.family : 'all';
       limit = saved.limit || batch;
     }
     filter();
   }
   function restart(){ limit=batch;saveFilters(); }
   search.addEventListener('input',restart);
   family.addEventListener('change',restart);
   root.querySelector('#pc-library-reset').addEventListener('click',() => {
     search.value = '';goal='';
     family.value = 'all';
     restart();
     search.focus();
   });
   expand.addEventListener('click',()=>{
     limit = more.hidden ? batch : cards.length;
     saveFilters();
   });
   more.addEventListener('click',()=>{
     const previous = new Set(cards.filter(card=>!card.hidden));
     limit += batch;
     saveFilters();
     const first = cards.find(card=>!card.hidden&&!previous.has(card));
     if(first){
       first.querySelector('h3 a').focus({preventScroll:true});
       first.scrollIntoView({block:'start'});
     }
   });
   window.addEventListener('pageshow',restoreFilters);
   restoreFilters();
 }
 if(!setup)return;
 const portable=root.querySelector('[data-portable-setup]');
 const workflow=root.querySelector('[data-workflow-setup]');
 function update(){
   const option=capability.selectedOptions[0];
   const path=option.dataset.setup;
   const editor=root.querySelector('[data-selected-editor]');
   if(editor){
     editor.href=option.dataset.editor;
     editor.setAttribute('aria-label','Open '+option.textContent+' editor');
   }
   portable.hidden=Boolean(path);
   workflow.hidden=!path;
   if(path){
     workflow.href=path;
     workflow.textContent='Set up '+option.textContent;
   }else capability.dispatchEvent(new Event('skillchange'));
 }
 capability.addEventListener('change',update);
 window.addEventListener('pageshow',update);
 root.addEventListener('click',event=>{const link=event.target.closest('[data-open-setup],[data-install]');if(!link)return;setup.open=true;if(link.dataset.install){capability.value=link.dataset.install;update();}});

 const selected=new URLSearchParams(location.search).get('capability');if(selected&&[...capability.options].some(option=>option.value===selected)){capability.value=selected;setup.open=true;}
 function openDeepLink() {
   if (location.hash === '#pc-setup') setup.open = true;
 }
 window.addEventListener('hashchange',openDeepLink);
 openDeepLink();
 update();
})();
