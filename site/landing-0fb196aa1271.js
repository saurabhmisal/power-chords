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
   function filter() {
     const terms = normalize(search.value).split(' ').filter(Boolean);
     let count = 0;
     cards.forEach((card, i) => {
       const match = (family.value === 'all' || family.value === card.dataset.family)
         && terms.every(word => data[i].includes(word));
       card.hidden = !match;
       if (match) count++;
     });
     let extraCount = 0;
     for (const item of additional) {
       const keywords = normalize(item.textContent+' '+item.dataset.extra);
       item.hidden = !['all','Additional workflows'].includes(family.value) || !terms.every(word=>keywords.includes(word));
       if(!item.hidden)extraCount++;
     }
     if(extras)extras.hidden = extraCount===0;
     count+=extraCount;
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
