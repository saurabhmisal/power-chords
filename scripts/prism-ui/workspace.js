(()=>{
'use strict';
const $=id=>document.getElementById(id), engine=window.PrismEvidence;
const {lessons,drills,build,inspiration}=engine.curriculum;
const entries=[...lessons,...drills], find=id=>entries.find(x=>x.id===id);
const modes={decide:'Make a decision',critique:'Review a proposal',sources:'Find evidence',gaps:'Check for gaps',refresh:'Plan research'};
const steps={plan:'Plan your test',log:'Record observations',review:'Review results'};
const titles={learn:'Library',practice:'Exercises',decide:'Decision tools',test:'Ten-user test'};
const statuses={unused:'Not tested',unoffered:'No offer',pending:'Pending',declined:'Declined',paid:'Paid'};
const category=x=>+x.id.slice(1)<=11?'Cases':+x.id.slice(1)<=18?'Books':'AI';
const fresh=()=>({page:'learn',reading:'S01',exercise:'S01',tool:'decide',step:'plan',
 notes:{},drafts:{},idea:'',price:'',rows:Array.from({length:10},()=>({status:'unused',reason:''}))});
let state=fresh(), filter='All', query='', operation='', input='';
const stage=$('stage'),list=$('list'),cmd=$('command');
function add(parent,tag,text='',cls=''){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 el.textContent=text;parent.append(el);return el;
}
function button(parent,label,fn,cls='secondary'){
 const b=add(parent,'button',label,cls);b.type='button';b.onclick=fn;return b;
}
function link(parent,text,url){
 const a=add(parent,'a',text);
 a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function field(parent,label,id,value,placeholder,change,short=false){
 add(parent,'label',label).htmlFor=id;
 const el=add(parent,short?'input':'textarea','',''+(short?'':'answer'));
 el.id=id;el.maxLength=short?300:6000;el.value=value;el.placeholder=placeholder;
 el.oninput=()=>change(el.value);return el;
}
function hero(kicker,title,subtitle){
 const head=add(stage,'div','','hero'),copy=add(head,'div');
 add(copy,'p',kicker,'eyebrow');add(copy,'h1',title);
 if(subtitle)add(copy,'p',subtitle,'muted');
 head.append($('art').content.cloneNode(true));
}
function setCommand(mode,arg=''){
 operation=mode;input=arg.trim();
 const host=$('host').value;
 const prefix=host==='Codex'?'$prism':host==='Other chat'?'Use the attached Prism skill in mode':'/prism';
 cmd.value=(prefix+' '+mode+' '+input).trim();
 cmd.rows=Math.min(6,Math.max(1,Math.ceil(cmd.value.length/55),cmd.value.split('\n').length));
 $('copy').disabled=!input&&mode!=='refresh';
 $('notice').textContent=$('copy').disabled?'Add your question above to prepare a command.':
 host==='Other chat'?'Attach Prism’s instructions and the relevant reference files before pasting.':
 'Paste into '+host+' with Prism installed. Nothing is sent automatically.';
}
$('host').onchange=()=>setCommand(operation,input);
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(cmd.value);$('notice').textContent='Copied. Paste into your AI app when ready.';}
 catch{cmd.focus();cmd.select();$('notice').textContent='Command selected. Press Ctrl+C or ⌘C to copy.';}
};
function go(page,key){
 if(state.page!==page){query='';filter='All';$('search').value='';}
 state.page=page;
 if(key)state[{learn:'reading',practice:'exercise',decide:'tool',test:'step'}[page]]=key;
 saveSession();draw();stage.focus({preventScroll:true});window.scrollTo(0,0);
}
function rail(){
 const page=state.page,reading=page==='learn',practice=page==='practice';
 $('railTitle').textContent=titles[page];
 $('filters').hidden=!reading&&!practice;
 $('categories').hidden=!reading;
 $('search').placeholder=reading?'Search by topic or author':'Search exercises';
 for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(filter===b.dataset.cat));
 const selected=state[{learn:'reading',practice:'exercise',decide:'tool',test:'step'}[page]];
 const related=state.exercise.startsWith('S')?state.exercise:state.reading;
 const options=reading?lessons:practice?[find(related),...drills]:Object.entries(page==='test'?steps:modes).map(([id,title])=>({id,title}));
 const matches=options.filter(x=>(!reading||filter==='All'||category(x)===filter)&&
  [x.id,x.title,...(x.aliases||[]),x.scope||''].some(v=>v.toLowerCase().includes(query)));
 $('count').textContent=reading||practice?matches.length+' / '+options.length:'';
 list.replaceChildren();
 if(!matches.length)add(list,'p','No matches. Try another term or clear the filter.','muted');
 for(const [i,item] of matches.entries()){
  const b=button(list,'',()=>go(page,item.id),'item');
  add(b,'span',reading?item.id.slice(1):practice?item.id:String(i+1).padStart(2,'0'),'num');
  add(b,'span',item.title);
  if(item.id===selected)b.setAttribute('aria-current','true');
 }
 const current=list.querySelector('[aria-current]');
 if(current&&!query){
  if(list.scrollWidth>list.clientWidth)list.scrollLeft=current.offsetLeft-list.offsetLeft-2;
  else if(current.offsetTop<list.scrollTop||current.offsetTop+current.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=current.offsetTop-list.offsetTop-12;
 }
}
function learn(){
 const x=find(state.reading),d=find(x.drill),i=lessons.indexOf(x);
 const author=[0,1,3,11,12,13,14,15,16,17,18,26].includes(i)?x.aliases[0]+' · ':'';
 hero(({Cases:'Product case',Books:'Book or framework',AI:'AI products'})[category(x)]+'   /   '+x.id.slice(1)+' of 27',x.title,author+x.scope);
 add(stage,'p',x.lesson,'lead');
 const limit=add(stage,'p','','limit');add(limit,'strong','Where it stops');limit.append(x.limit);
 link(stage,'Read the source ↗',x.url);
 const task=add(stage,'section','','box');
 add(task,'p','Apply the idea','eyebrow');add(task,'p',x.exercise);
 const actions=add(task,'div','','actions');
 button(actions,'Try the exercise →',()=>go('practice',x.id),'primary');
 button(actions,'Next reading →',()=>{const filtered=lessons.filter(r=>filter==='All'||category(r)===filter);
 const next=filtered[(filtered.indexOf(x)+1)%filtered.length]||lessons[(i+1)%lessons.length];query='';$('search').value='';go('learn',next.id);},'text');
 const related=add(stage,'div','','actions');
 button(related,'Related drill · '+d.title,()=>go('practice',d.id),'text');
 setCommand('study',x.id);
}
function practice(){
 const x=find(state.exercise),d=x.drill?find(x.drill):x;
 hero((x.drill?'Case exercise':'Practice drill')+'   /   '+x.id,x.title,'Write your approach, then compare it with the criteria below.');
 add(stage,'p',x.exercise,'lead');
 const update=()=>setCommand('practice',x.id+(state.notes[x.id]?.trim()?'\nReview my attempt against the rubric.\n'+state.notes[x.id]:''));
 field(stage,'Your response','response',state.notes[x.id]||'','What would you do, and what would change your mind?',value=>{state.notes[x.id]=value;update();});
 const check=add(stage,'details','','box');add(check,'summary','Check your work');add(check,'p',d.rubric);
 const actions=add(stage,'div','','actions');
 button(actions,'Use in a decision →',()=>transfer('decide',x.title+'\n'+(state.notes[x.id]?.trim()||x.exercise)),'primary');
 button(actions,'Read the case',()=>{query='';filter='All';go('learn',x.url?x.id:lessons.find(s=>s.drill===d.id).id);});
 update();
}
function transfer(dest,value){
 const current=dest==='decide'?state.drafts.decide:state.idea;
 if(current?.trim()&&current!==value&&!confirm('Replace the existing draft with this one?'))return;
 if(dest==='decide'){state.drafts.decide=value;go('decide','decide');}
 else {state.idea=value;go('test','plan');}
}
function evidence(parent,topic){
 parent.replaceChildren();if(!topic.trim()){add(parent,'p','Enter a topic to search the bundled sources.','muted');return;}
 const result=engine.prepareQuestion(topic),gap=result.trace.status==='source_coverage_gap';
 if(gap){add(parent,'p','This pack has no reviewed passage for that work. Check the original before citing it.','limit');return;}
 const extra=engine.lab.search(topic).filter(x=>x.url).slice(0,3);
 if(!result.cards.length&&!extra.length)add(parent,'p','No reviewed passage matched. Try an author, case or narrower topic.','limit');
 for(const c of result.cards){
  const card=add(parent,'article','','source');
  add(card,'p',c.author+' · '+c.id,'eyebrow');link(card,c.title+' ↗',c.source_url);
  add(card,'p',c.lesson);add(card,'p',c.locator+' '+c.read_scope,'muted');add(card,'p',c.limits,'limit');
 }
 for(const x of extra){
  const card=add(parent,'article','','source');
  add(card,'p','Related reading · '+x.id,'eyebrow');
  button(card,x.title+' →',()=>go('learn',x.id),'text');add(card,'p',x.limit,'muted');
 }
 for(const p of result.research_pointers)link(add(parent,'p'),'Research lead only · '+p.name+' ↗',p.source_url);
}
function decide(){
 const k=state.tool;
 const tips={decide:'Describe who is affected, what they do now and the choice you face.',critique:'Paste a proposal. Separate observed facts from assumptions and identify what could disprove the claim.',sources:'Search '+engine.pack.cards.length+' evidence summaries and related study notes locally.',gaps:'Check which claims still need a primary source or customer observation.',refresh:'Prepare a research backlog in your AI app. This does not update the pack or schedule a review.'};
 hero('Decision tools',modes[k],tips[k]);
 if(k==='refresh'){
  add(stage,'p','What should the next research review resolve?','lead');
  const ul=add(stage,'ol');
  for(const prompt of ['Name a decision that depends on missing evidence.','Locate a primary passage and record the part you reviewed.','Identify a competing explanation and a test that can distinguish it.'])add(ul,'li',prompt);
  setCommand(k);return;
 }
 const tool=k==='sources'||k==='gaps';
 const draft=state.drafts[k]??(tool?state.drafts.decide||'':'');
 const el=field(stage,k==='critique'?'Proposal':tool?'Claim or topic':'Decision brief','question',draft,'Should we pilot an AI support assistant?',value=>{
  state.drafts[k]=value;setCommand(k,value);results.replaceChildren();next.disabled=!value.trim();
 });
 const actions=add(stage,'div','','actions');
 button(actions,'Check evidence',()=>evidence(results,el.value),'primary');
 const next=button(actions,tool?'Use in a decision →':'Plan a user test →',()=>transfer(tool?'decide':'test',el.value));
 next.disabled=!draft.trim();
 const results=add(stage,'div');results.setAttribute('aria-live','polite');
 if(draft.trim())evidence(results,draft);
 if(k==='decide'||k==='critique'){
  const box=add(stage,'div','','box');add(box,'h3',k==='decide'?'Before choosing':'Challenge the claim');
  add(box,'p',k==='decide'?'Compare the best alternative and the cost of waiting. Specify the smallest test that could change your choice.':'Which part is supported, which assumption matters most and what would make the recommendation wrong?');
 }
 setCommand(k,draft);
}

function testUsers(){
 const step=state.step;
 hero('Test with users   /   '+(Object.keys(steps).indexOf(step)+1)+' of 3',steps[step],
  'Observe ten independent users. Aim for a first payment and investigate every non-purchase.');
 if(step==='plan'){
  const update=()=>setCommand('build',state.idea+(state.price?'\nOffer · '+state.price:''));
  field(stage,'Working prototype and success measure','idea',state.idea,'Who is trying to do what? What counts as success?',v=>{state.idea=v;update();});
  field(stage,'Proposed offer and price','price',state.price,'What would the buyer receive?',v=>{state.price=v;update();},true);
  const guide=add(stage,'details');add(guide,'summary','How to run the test');
  const ol=add(guide,'ol');for(const line of build)add(ol,'li',line);
  button(stage,'Record observations →',()=>go('test','log'),'primary');update();return;
 }
 const meter=add(stage,'div','','meter');
 const update=()=>{
  const seen=state.rows.filter(r=>r.status!=='unused');
  const paid=seen.filter(r=>r.status==='paid').length;
  meter.replaceChildren();
  for(const [caption,value] of [['Used it',seen.length+'/10'],['Saw an offer',seen.filter(r=>r.status!=='unoffered').length],['Paid',paid]]){
   const cell=add(meter,'span');add(cell,'strong',String(value));cell.append(caption);
  }
  // Keep anonymous notes out of commands. Only explicit short reason tags travel.
  const tokens=seen.map(r=>r.status+(r.status==='declined'&&/^[a-z0-9_-]{1,32}$/i.test(r.reason.trim())?':'+r.reason.trim():''));
  setCommand('build',tokens.length?'results '+tokens.join(' '):state.idea);
  return seen;
 };
 const seen=update();
 if(step==='log'){
  add(stage,'p','Only count observed users. Use anonymous notes. Single-word decline tags such as cost are included in the command. Longer notes stay in your workbook.','muted');
  state.rows.forEach((r,i)=>{
   const id='U'+(i+1),line=add(stage,'div','','trial');
   add(line,'span',id,'num');
   const select=add(line,'select');select.setAttribute('aria-label',id+' outcome');
   for(const [value,label] of Object.entries(statuses))add(select,'option',label).value=value;
   select.value=r.status;
   const why=add(line,'input');why.setAttribute('aria-label',id+' observation');why.maxLength=300;
   why.placeholder='Reason or observation';why.value=r.reason;
   select.onchange=()=>{r.status=select.value;update();};
   why.oninput=()=>{r.reason=why.value;update();};
  });
  button(add(stage,'div','','actions'),'Review results →',()=>go('test','review'),'primary');
 }else{
  if(!seen.length)add(stage,'p','No observations yet. Start by watching someone try the prototype.','lead');
  else{
   const counts=Object.fromEntries(Object.keys(statuses).map(k=>[k,seen.filter(r=>r.status===k).length]));
   add(stage,'p',counts.declined+' declined, '+counts.pending+' pending and '+counts.unoffered+' without an offer.','lead');
   const grouped=new Map(),missing=[];
   state.rows.forEach((row,i)=>{
    if(row.status!=='declined')return;
    const why=row.reason.trim().toLowerCase();
    if(why)grouped.set(why,(grouped.get(why)||0)+1);else missing.push('U'+(i+1));
   });
   for(const [reason,n] of grouped)add(stage,'p',n+' × '+reason);
   if(missing.length)add(stage,'p','Ask '+missing.join(', ')+' what they chose instead and why.','limit');
   if(counts.unoffered||counts.pending)add(stage,'p','Follow up on outstanding offers separately from users who never saw one.');
   if(counts.paid)add(stage,'p','Ask what the buyer replaced and compare it with what non-buyers kept.');
   if(seen.length<10)add(stage,'p','Observe '+(10-seen.length)+' more people before reviewing the full cohort.');
   add(stage,'p',build.at(-1),'limit');
  }
  field(stage,'What will you change next time?','next',state.drafts.next||'','Choose one variable and a success measure.',v=>state.drafts.next=v);
  const actions=add(stage,'div','','actions');
  button(actions,'Edit observations',()=>go('test','log'));
  button(actions,'Save workbook',save,'primary');
  button(actions,'Start new cohort',()=>{
   if(!confirm('Clear these ten rows and the next-step note? Save your workbook first to keep them.'))return;
   state.rows=fresh().rows;state.drafts.next='';go('test','plan');
  },'text');
 }
}
function draw(){
 for(const b of document.querySelectorAll('[data-page]')){
  if(b.dataset.page===state.page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 }
 rail();stage.replaceChildren();
 ({learn,practice,decide,test:testUsers})[state.page]();
}
function save(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'prism-workbook-1',state},null,2)],{type:'application/json'}));
 const a=add(document.body,'a');a.download='Prism-Workbook.json';a.href=url;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function restore(raw){
 const fail=()=>{throw Error('Invalid workbook');};
 const record=JSON.parse(raw),s=record.state;
 if(record.format!=='prism-workbook-1'||!s)fail();
 const result=fresh();
 function string(v,max=6000){if(typeof v!=='string'||v.length>max)fail();return v;}
 for(const [k,keys] of [['page',Object.keys(titles)],['reading',lessons.map(x=>x.id)],['exercise',entries.map(x=>x.id)],['tool',Object.keys(modes)],['step',Object.keys(steps)]]){
  if(!keys.includes(s[k]))fail();result[k]=s[k];
 }
 result.price=string(s.price,300);result.idea=string(s.idea,6500);
 for(const x of entries)if(Object.hasOwn(s.notes,x.id))result.notes[x.id]=string(s.notes[x.id]);
 for(const k of [...Object.keys(modes),'next'])if(Object.hasOwn(s.drafts,k))result.drafts[k]=string(s.drafts[k],6500);
 if(!Array.isArray(s.rows)||s.rows.length!==10)fail();
 result.rows=s.rows.map(r=>{
  if(!Object.keys(statuses).includes(r.status))fail();
  return {status:r.status,reason:string(r.reason,300)};
 });
 return result;
}
// The learning page and workbook also run as standalone files. Keep the storage keys
// scoped to the current document and migrate the older tab-only format on first use.
function browserDraft(key,onChange){
 let lastRaw=null;
 function forgetTabCopy(){
  try{window.sessionStorage.removeItem(key)}catch{}
 }
 function load(){
  let raw=null,blocked=false;
  try{raw=window.localStorage.getItem(key)}catch{blocked=true}
  lastRaw=raw;
  let tabCopy=null;
  try{tabCopy=window.sessionStorage.getItem(key)}catch{}
  if(tabCopy!==null){
   // Recover a failed write only if another tab hasn't updated or reset the draft.
   let pending;
   try{pending=JSON.parse(tabCopy)}catch{}
   if(typeof pending?.unsaved==='string'){
    if(pending.previous===raw)return {raw:pending.unsaved,migrate:true};
   }else if(raw===null)return {raw:tabCopy,migrate:true};
   forgetTabCopy();
  }
  return {raw,blocked};
 }
 function write(raw){
  try{
   window.localStorage.setItem(key,raw);
   lastRaw=raw;
   forgetTabCopy();
   return true;
  }catch{
   // Preserve refresh recovery when the browser allows only temporary storage.
   try{window.sessionStorage.setItem(key,JSON.stringify({unsaved:raw,previous:lastRaw}))}catch{}
   return false;
  }
 }
 function clear(){
  forgetTabCopy();
  try{window.localStorage.removeItem(key);lastRaw=null;return true}
  catch{return false}
 }
 // Read the latest value instead of replaying queued changes from another tab.
 function sync(){
  let raw;
  try{raw=window.localStorage.getItem(key)}catch{return}
  if(raw===lastRaw)return;
  lastRaw=raw;
  forgetTabCopy();
  onChange(raw);
 }
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 return {load,write,clear};
}
const workbookKey='prism:workbook:v1:'+location.pathname;
function workbookWarning(text){
 const warning=$('workbook-warning');
 warning.textContent=text;
 warning.hidden=!text;
}
const workbookStore=browserDraft(workbookKey,raw=>{
 const previous=state;
 if(!applyWorkbook(raw))return;
 // Another tab may be working in a different exercise.
 if(raw!==null)for(const k of ['page','reading','exercise','tool','step'])state[k]=previous[k];
 draw();
});
const workbookUnavailable='Automatic saving is unavailable. Keep this tab open or copy your work before leaving.';
function workbookStatus(text){
 const status=$('workbook-status');
 status.textContent=text;status.hidden=!text;
}
function saveSession(){
 const saved=workbookStore.write(JSON.stringify({format:'prism-workbook-1',state}));
 workbookWarning(saved?'':workbookUnavailable);
 workbookStatus(saved?'Saved in this browser. You can close this tab and come back later.':'');
}
function clearSession(){
 workbookStatus('');
 const cleared=workbookStore.clear();
 workbookWarning(cleared?'':'Prism couldn’t erase the saved workbook. Check your browser’s site storage settings.');
 return cleared;
}
function applyWorkbook(raw){
 try{state=raw===null?fresh():restore(raw)}
 catch{workbookWarning('Prism couldn’t read your previous workbook. You can start a new draft here.');return false}
 workbookWarning('');
 workbookStatus(raw===null?'':'Your workbook is here. Changes save automatically in this browser.');
 return true;
}
function resumeSession(){
 const {raw,migrate,blocked}=workbookStore.load();
 if(!applyWorkbook(raw))return;
 if(migrate)saveSession();
 else if(blocked)workbookWarning(workbookUnavailable);
}
function replaceWorkbook(next){
 state=next;query='';filter='All';$('search').value='';$('modal').close();draw();
}
function workbook(){
 const body=$('modalBody');body.replaceChildren();
 $('modalTitle').textContent='Your workbook';
 add(body,'p','Prism saves your workbook automatically in this browser on this device. Anyone using this browser profile can see it. Choose Clear workbook to remove it. Save workbook gives you an optional file to use in another browser.');
 const actions=add(body,'div','','actions');
 button(actions,'Save workbook',save,'primary');
 const file=add(body,'input');file.type='file';file.accept='.json';file.hidden=true;
 button(actions,'Load workbook',()=>file.click());
 button(actions,'Clear workbook',()=>{
  if(!confirm('Clear all saved workbook drafts from this browser? This also clears them in other open tabs.'))return;
  if(clearSession())replaceWorkbook(fresh());else $('modal').close();
 },'text');
 const msg=add(body,'p','','muted');msg.setAttribute('role','status');
 file.onchange=async()=>{
  try{
   const pick=file.files[0];if(!pick||pick.size>1000000)throw Error();
   const incoming=restore(await pick.text());
   if(!confirm('Replace the drafts saved in this browser with the selected workbook?'))return;
   replaceWorkbook(incoming);saveSession();
  }catch{msg.textContent='Choose a valid Prism workbook under 1 MB. Your current work is unchanged.';}
  finally{file.value='';}
 };
 add(body,'p','Prism runs locally. Reading links open external websites. For model feedback, copy the prepared command to the app where you installed Prism.','muted');
 link(add(body,'p','','muted'),'Reading list inspired by Moe Ali ↗',inspiration);
 $('modal').showModal();
}
$('book').onclick=$('about').onclick=workbook;
$('close').onclick=()=>$('modal').close();
for(const b of document.querySelectorAll('[data-page]'))b.onclick=()=>go(b.dataset.page);
for(const b of document.querySelectorAll('[data-cat]'))b.onclick=()=>{filter=b.dataset.cat;rail();};
$('search').oninput=e=>{query=e.target.value.trim().toLowerCase();rail();};
stage.addEventListener('input',saveSession);
stage.addEventListener('change',saveSession);
resumeSession();
draw();
})();
