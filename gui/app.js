// Shared editing, routing and draft handling for all workspace hosts.
const $=q=>document.querySelector(q), h=helpers(), esc=h.esc;
const guide=$('#skill-guide');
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
 const choices=catalog.filter(x=>(!family||x.family===family)&&[x.lesson.title,x.lesson.group,x.lesson.story,x.name,x.family,x.slug,x.key,x.title,x.invocation,...(x.aliases||[])].join(' ').toLowerCase().includes(query));
 $('#count').textContent=choices.length+' / '+catalog.length;
 $('#library').innerHTML=choices.map(x=>'<a href="#'+(guide?x.slug:x.key)+'" '+(x.key===c?.key?'aria-current="page"':'')+'><small>'+esc(x.id||({prism:'PM','no-ai-slop':'Aa','reel-to-knowledge':'▶'})[x.slug])+'</small><span>'+esc(x.lesson.title)+'</span></a>').join('')||'<p>No matches. Clear the search or choose another family.</p>';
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
 for(const f of t.fields){const el=document.getElementById('f-'+f.key);if(f.type==='checkbox')el.checked=v[f.key];else el.value=v[f.key]??'';renderRows(f,el)}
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
  el.innerHTML=t.render(v,h,practicing);
  dispose=t.mount?.(el,v,h);
  if($('#workbook'))$('#workbook').onclick=openWorkbook;
  valid=true;
 }catch(error){el.innerHTML='<p role="alert" class="problem">'+esc(error.message)+'</p>'}
 $('#export').disabled=$('#save').disabled=$('#keep-result').disabled=!valid;$('#copy-state').textContent='';
 updateActivity();
 if(guide)showFirstStep();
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
 remember();
 ++epoch;clearTimeout(poll);cleanupJob();cleanup();delete h.imageFile;delete h.imageJob;
 c=x;t=tools[c.key];selectActivity();enterMode(!drafts.has(c.key));
 if(guide)guide.href=(c.id?'capabilities/':'workflows/')+c.slug+'/index.html';
 document.title=c.name+' · Power Chords';$('#family-name').textContent=c.lesson.group;
 const words=c.name.split(' '),end=words.pop();$('h1').innerHTML=esc(words.join(' '))+' <em>'+esc(end)+'</em>';
 $('#purpose').textContent=c.lesson.story;$('#art').innerHTML=c.art;
 $('#task-title').textContent=t.title;$('#help').textContent=c.lesson.own+' '+t.help;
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
 if(typeof reviewView==='function')reviewView(next);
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
  history.replaceState(null,'','#'+(guide?entry.slug:entry.key));workspace(entry);enterMode(false);v=fields;fill();msg('Draft opened. Reselect any local media.');
 }catch{msg('This draft is invalid or belongs to a different version. Your current work is unchanged.')}
};
$('#export').onclick=()=>saveFile(c.slug+'.txt',c.name+'\n\n'+$('#output').innerText+'\n\n'+brief(c,t,v));
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#prompt').value);msg(guide?'Message copied. Paste it into your AI chat and review it before sending.':'Brief copied.')}catch{$('#prompt').select();msg('Use the copy command to copy the selected brief.')}};
