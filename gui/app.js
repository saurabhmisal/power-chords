// Runs unchanged in the offline bundle and on the private preview server.
const $=q=>document.querySelector(q), h=helpers(), esc=h.esc;
const local=document.documentElement.hasAttribute('data-private-runtime')&&window.parent===window&&location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname);
const drafts=new Map(), jobs=new Map();
let c,t,v,dispose,disposeResult,tab,valid,poll,epoch=0,jobRevision=0;
const msg=s=>$('#message').textContent=s;
const nameOf=x=>x.key==='prism'?'Agent':x.id?'Skill '+x.id:'Workflow';
const option=(v,label)=>'<option value="'+esc(v)+'">'+esc(label)+'</option>';
function saveFile(name,content,type='text/plain'){
 const url=URL.createObjectURL(new Blob([content],{type})),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function menu(){
 const query=$('#search').value.trim().toLowerCase(),family=$('#family').value;
 const choices=catalog.filter(x=>(!family||x.family===family)&&[x.name,x.family,x.slug,x.key,x.title,x.invocation,...(x.aliases||[])].join(' ').toLowerCase().includes(query));
 $('#count').textContent=choices.length+' / '+catalog.length;
 $('#library').innerHTML=choices.map(x=>'<a href="#'+x.key+'" '+(x.key===c?.key?'aria-current="page"':'')+'><small>'+esc(x.id||({prism:'PM','no-ai-slop':'Aa','reel-to-knowledge':'▶'})[x.slug])+'</small><span>'+esc(x.name)+'</span></a>').join('')||'<p>No matches. Clear the search or choose another family.</p>';
}
function showRail(visible){$('#browse').setAttribute('aria-expanded',String(visible));$('#rail').classList.toggle('open',visible);if(visible)$('#search').focus()}
$('#browse').onclick=()=>showRail(!$('#rail').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#rail').classList.contains('open')){showRail(false);$('#browse').focus()}});
$('#library').onclick=e=>{if(e.target.closest('a'))showRail(false)};
$('#search').oninput=menu;$('#family').onchange=menu;
$('#family').innerHTML=option('','All families')+[...new Set(catalog.map(x=>x.family))].map(x=>option(x,x)).join('');
function field(f){
 const id='f-'+f.key,attrs=' id="'+id+'" name="'+f.key+'" '+(f.optional||f.type==='checkbox'?'':'required '),label=esc(f.label);
 const limits=['min','max','step'].filter(k=>f[k]!==undefined).map(k=>k+'="'+f[k]+'"').join(' ');
 const input=f.type==='select'?'<select '+attrs+'>'+f.options.map(x=>option(x,x)).join('')+'</select>':
 f.type==='textarea'?'<textarea '+attrs+'rows="'+(f.rows||4)+'" maxlength="'+(f.maxlength||10000)+'"></textarea>':
 '<input '+attrs+'type="'+(f.type||'text')+'" '+limits+' '+(f.type==='number'&&!f.step?'step="any"':'')+' maxlength="'+(f.maxlength||10000)+'">';
 return f.type==='checkbox'?'<label class="tick">'+input+label+'</label>':'<div><label for="'+id+'">'+label+(f.type==='range'?'<output id="o-'+f.key+'"></output>':'')+'</label>'+input+'</div>';
}
function fill(){
 for(const f of t.fields){const el=document.getElementById('f-'+f.key);if(f.type==='checkbox')el.checked=v[f.key];else el.value=v[f.key]??''}
 draw();
}
function cleanup(){if(typeof dispose==='function')dispose();dispose=null}
function cleanupJob(){if(typeof disposeResult==='function')disposeResult();disposeResult=null}
function draw(){
 cleanup();msg('');valid=false;
 for(const f of t.fields)if(f.type==='range')document.getElementById('o-'+f.key).textContent=v[f.key];
 const el=$('#output');$('#dirty').textContent=JSON.stringify(v)===JSON.stringify(defaults(t))?'Example':'Edited';
 try{
  const error=validate(t,v);if(error)throw Error(error);
  el.innerHTML=t.render(v,h);
  dispose=t.mount?.(el,v,h);
  if($('#workbook'))$('#workbook').onclick=()=>{if(local)window.open('Prism.html','_blank','noopener');else saveFile('Prism.html',prismHTML,'text/html')};
  valid=true;
 }catch(error){el.innerHTML='<p role="alert" class="problem">'+esc(error.message)+'</p>'}
 $('#export').disabled=$('#save').disabled=!valid;
 $('#prompt').value=valid?brief(c,t,v):'';$('#copy').disabled=!valid;
}
$('#fields').onsubmit=e=>e.preventDefault();
$('#fields').oninput=e=>{
 const f=t.fields.find(f=>f.key===e.target.name);if(!f)return;
 v[f.key]=f.type==='checkbox'?e.target.checked:['number','range'].includes(f.type)?e.target.valueAsNumber:e.target.value;
 draw();
};
$('#output').addEventListener('click',e=>{
 const btn=e.target.closest('button[data-set]');if(!btn)return;
 const buttons=[...$('#output').querySelectorAll('button[data-set]')],index=buttons.indexOf(btn),key=btn.dataset.set;
 if(!Object.hasOwn(v,key))return;
 v[key]=JSON.parse(btn.dataset.choice);fill();$('#output').querySelectorAll('button[data-set]')[index]?.focus({preventScroll:true});
});
function workspace(x){
 if(!x)return;
 if(c)drafts.set(c.key,v);
 ++epoch;clearTimeout(poll);cleanupJob();cleanup();delete h.imageFile;delete h.imageJob;
 c=x;t=tools[c.key];v=drafts.get(c.key)||defaults(t);
 document.title=c.name+' · Power Chords';$('#family-name').textContent=nameOf(c)+'  /  '+c.family;
 const words=c.name.split(' '),end=words.pop();$('h1').innerHTML=esc(words.join(' '))+' <em>'+esc(end)+'</em>';
 $('#purpose').textContent=c.outcome.replace(/\.?$/,'.');$('#art').innerHTML=c.art;
 $('#task-title').textContent=t.title;$('#help').textContent=t.help;
 $('#fields').innerHTML=t.fields.map(field).join('');$('#native').replaceChildren();$('#connection').replaceChildren();$('#artifacts').replaceChildren();
 $('#job').innerHTML=h.note('No run in this session.');$('#version').textContent=revision;
 menu();fill();switchTab('edit');window.scrollTo(0,0);
 const active=$('#library a[aria-current]');if(active)$('#library').scrollTop=Math.max(0,active.offsetTop-$('#library').offsetTop-80);
}
function route(){
 const hash=location.hash.slice(1);
 const selected=resolveSkill(catalog,hash||initial);
 workspace(selected||resolveSkill(catalog,initial)||catalog[0]);
 if(hash&&!selected)msg('Unknown workspace. Choose a skill from the list.');
}
function switchTab(next){
 if(tab&&tab!==next){
  document.querySelectorAll('audio,video').forEach(el=>el.pause());
  document.querySelectorAll('.mx-mixer [data-play]').forEach(btn=>{if(btn.textContent==='Pause')btn.click()});
  if(tab==='run')cleanupJob();
  if(c.key==='40')$('.mx-speech button:last-of-type')?.click();
 }
 tab=next;msg('');clearTimeout(poll);epoch++;
 for(const btn of document.querySelectorAll('[data-tab]')){const active=btn.dataset.tab===tab;btn.setAttribute('aria-pressed',String(active));document.getElementById(btn.dataset.tab).hidden=!active}
 if(next==='checks')checks();
 if(next==='updates')updates();
 if(next==='run')runView();
}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>switchTab(btn.dataset.tab));
$('#reset').onclick=()=>{v=defaults(t);fill();msg('Example restored.')};
$('#save').onclick=()=>saveFile(c.slug+'.json',JSON.stringify({format:'power-chords/1',slug:c.slug,fields:v},null,2),'application/json');
$('#restore').onclick=()=>$('#import').click();
$('#import').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>1000000)throw Error();
  const draft=JSON.parse(await file.text()),entry=catalog.find(x=>x.slug===draft.slug);
  if(draft.format!=='power-chords/1'||!entry)throw Error();
  const target=tools[entry.key],fields=Object.fromEntries(target.fields.map(f=>[f.key,draft.fields[f.key]]));
  if(validate(target,fields))throw Error();
  history.replaceState(null,'','#'+entry.key);workspace(entry);v=fields;fill();msg('Draft opened. Reselect any local media.');
 }catch{msg('This draft is invalid or belongs to a different version. Your current work is unchanged.')}
};
$('#export').onclick=()=>saveFile(c.slug+'.txt',c.name+'\n\n'+$('#output').innerText+'\n\n'+brief(c,t,v));
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#prompt').value);msg('Brief copied.')}catch{$('#prompt').select();msg('Use the copy command to copy the selected brief.')}};
function checks(){
 const results=evaluate(c,t,catalog),n=results.filter(x=>x.pass).length;
 $('#checks').innerHTML='<div class="headline"><h2>Evaluations &amp; agent checks</h2><button id="again">Run checks again</button></div>'+
 h.note('These checks run locally on synthetic examples. They do not call an AI model.')+
 '<div class="work"><div class="sheet">'+h.metric('Local checks passed',n+' / '+results.length)+h.rows(results.map(x=>[x.name,x.pass?'Pass':'Fail']))+
 '<h3>Regression case</h3>'+'<p class="note regression">'+esc(t.test.key)+' → '+esc(t.test.value===''?'[empty field]':String(t.test.value))+' · Expected output contains “'+esc(t.test.includes)+'”.</p>'+'</div>'+
 '<div class="sheet"><h3>Agent acceptance criteria</h3><ul>'+c.checks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+h.note(c.live?'Historical · 19 Dec 2026 · One private runtime case completed, '+c.live.files+' files.':'No historical core runtime sweep for this workflow.')+
 h.note('Current live model and installed host checks are unverified. Review actual run receipts separately.')+'</div></div>';
 reviewPanel();
 $('#again').onclick=()=>{checks();msg('Rechecked the bundled example.');$('#again').focus()};
}
function updates(){
 $('#updates').innerHTML='<h2>What changed</h2><div class="work"><div class="sheet"><h3>Local draft · '+esc(revision)+'</h3>'+h.note(t.title+' · '+t.help)+h.note('Review draft only. No installed update or deployment.')+'<h3>Earlier reviews</h3>'+c.history.map(r=>'<p><b>'+esc(r.date)+'</b><br>'+esc(r.summary)+'</p>').join('')+(c.history.length?'':h.note('First-party workflow. No numbered skill history.'))+'</div><div class="sheet"><h3>Source references</h3>'+h.note('Reviewed design references. A revision change alone does not certify a new integration.')+c.sources.map(s=>'<p><a rel="noopener noreferrer" target="_blank" href="'+esc(s.url)+'">'+esc(s.name)+' ↗</a><br><small>'+esc(s.rev.slice(0,12))+' · '+esc(s.license)+'</small></p>').join('')+(c.sources.length?'':h.note('Power Chords · '+c.slug))+'</div></div>';
}
const reviews=new Map();
function reviewPanel(){
 const cases=c.cases.map((item,i)=>{
  const criteria=['The result meets the expected outcome.',...c.checks,'No unauthorized action was taken.'];
  return '<fieldset><legend>Case '+(i+1)+'</legend><p>'+esc(item.input)+'</p><p><b>Expected</b> '+esc(item.expected)+'</p><label for="evidence-'+i+'">Observed result or local evidence reference</label><textarea id="evidence-'+i+'" maxlength="4000" placeholder="Record a result from this version"></textarea>'+criteria.map(text=>'<label><input type="checkbox">'+esc(text)+'</label>').join('')+'<strong role="status"></strong></fieldset>';
 });
 const panel=document.createElement('section');panel.className='sheet review';
 panel.innerHTML='<h3>Review actual agent results</h3>'+h.note('Use synthetic inputs. Record evidence and confirm each criterion for both cases. These are manual judgments. They stay in this tab until you export or close it.')+cases.join('')+'<button id="save-review">Export review</button>';
 $('#checks').append(panel);
 const fields=[...panel.querySelectorAll('fieldset')],previous=reviews.get(c.key);
 fields.forEach((f,i)=>{
  if(!previous)return;
  f.querySelector('textarea').value=previous[i].evidence;
  f.querySelectorAll('input').forEach((el,k)=>el.checked=previous[i].criteria[k].confirmed);
 });
 function record(){
  const results=fields.map((field,i)=>{
   const evidence=field.querySelector('textarea').value.trim();
   const criteria=[...field.querySelectorAll('input')].map(input=>({rule:input.parentNode.textContent,confirmed:input.checked}));
   const status=!evidence?'No evidence':criteria.every(x=>x.confirmed)?'Reviewer confirmed':'Needs review';
   field.querySelector('strong').textContent=status;
   return {...c.cases[i],evidence,criteria,status};
  });
  reviews.set(c.key,results);
 }
 panel.oninput=record;record();
 $('#save-review').onclick=()=>saveFile(c.slug+'-review.json',JSON.stringify({revision,skill:c.slug,mode:'manual',results:reviews.get(c.key)},null,2),'application/json');
}
