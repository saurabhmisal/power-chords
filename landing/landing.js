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
   const extras = root.querySelector('#skill-extras');
   const additional = [...root.querySelectorAll('[data-extra]')];
   const results = root.querySelector('#pc-library-results');
   const empty = root.querySelector('#pc-library-empty');
   const batch = 12;
   const pager = root.querySelector('.catalog-paging');
   const more = root.querySelector('[data-more]');
   const expand = root.querySelector('[data-expand]');
   let limit = batch;
   function filter() {
     const terms = normalize(search.value).split(' ').filter(Boolean);
     const matches = cards.filter((card,i)=>
       (family.value === 'all' || family.value === card.dataset.family)
       && terms.every(word => data[i].includes(word)));
     const visible = new Set(matches.slice(0,limit));
     for (const card of cards) card.hidden = !visible.has(card);
     let extraCount = 0;
     for (const item of additional) {
       const keywords = normalize(item.textContent+' '+item.dataset.extra);
       item.hidden = !['all','Additional workflows'].includes(family.value) || !terms.every(word=>keywords.includes(word));
       if(!item.hidden)extraCount++;
     }
     extras.hidden = !extraCount;
     const count = matches.length;
     const limited = count > limit;
     const skills = (limited ? limit+' of ' : '')+count+(count===1?' skill':' skills');
     const separate = extraCount+(extraCount===1?' additional workflow':' additional workflows');
     results.textContent = [count && skills,extraCount && separate].filter(Boolean).join(' · ') || 'No results';
     empty.hidden = count + extraCount > 0;
     pager.hidden = !count || count <= batch;
     more.hidden = !limited;
     expand.hidden = count <= batch;
     expand.textContent = limited ? 'Show all' : 'Show fewer';
   }
   function saveFilters() {
     filter();
     // Restore the same set on Back without including search terms in the URL.
     try { history.replaceState({...history.state,filters:{query:search.value,family:family.value,limit}},''); } catch {}
   }
   function restoreFilters() {
     const saved = history.state?.filters;
     if (saved) {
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
     search.value = '';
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
 function update(){capability.dispatchEvent(new Event('skillchange'));}
 root.addEventListener('click',event=>{const link=event.target.closest('[data-open-setup],[data-install]');if(!link)return;setup.open=true;if(link.dataset.install){capability.value=link.dataset.install;update();}});

 const selected=new URLSearchParams(location.search).get('capability');if(selected&&[...capability.options].some(option=>option.value===selected)){capability.value=selected;setup.open=true;}
 function openDeepLink() {
   if (location.hash === '#pc-setup') setup.open = true;
 }
 window.addEventListener('hashchange',openDeepLink);
 openDeepLink();
 update();
})();
