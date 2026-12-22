// Keep practice separate from imported drafts and edits, including across navigation.
const exercises=new Map();
let exercise, practicing=false;
const inlineActivity=guide&&window.parent!==window&&new URLSearchParams(location.search).has('activity');
if(inlineActivity)document.documentElement.classList.add('inline-activity');
function selectActivity(){
 exercise=activityFor(c.key,defaults(t));
 $('#activity-title').textContent=c.lesson.title;
 selectLesson();
 $('#activity-task').textContent=c.lesson.tryIt;
 $('#activity').classList.remove('has-changes');
 $('#activity-controls').innerHTML=exercise.controls.map(({key,label,min,max,step,choices,write},i)=>{
  const id='practice-field-'+key;
  const field=t.fields.find(f=>f.key===key);
  const input=write?'<textarea id="'+id+'" maxlength="'+(field.maxlength||10000)+'" rows="2"></textarea>':
   choices?'':'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'">';
  return '<fieldset><legend>'+esc(label)+(choices?'':'<output for="'+id+'"></output>')+'</legend>'+
   (input?'<label class="activity-input">'+input+'</label>':'')+
   (choices?'<div class="options">'+choices.map(([name],j)=>'<button type="button" aria-label="'+esc(name)+'" data-control="'+i+'" data-item="'+j+'">'+esc(name)+'</button>').join('')+'</div>':'')+'</fieldset>';
 }).join('');
 exercise.controls.forEach(field=>{
  const el=$('#practice-field-'+field.key);
  if(!el)return;
  el.setAttribute('aria-label',field.label);
  el.oninput=()=>{v[field.key]=field.write?el.value:el.valueAsNumber;fill()};
 });
}
function updateActivity(){
 if(c.key==='48')$('#output').querySelectorAll('.mx-star b').forEach((label,i)=>{label.textContent=interviewHeadings[i]});
 if(!practicing)return;
 for(const field of exercise.controls){
  const el=$('#practice-field-'+field.key);
  if(!el)continue;
  const value=v[field.key];
  if(el.value!==String(value))el.value=value;
  if(field.unit!==undefined){
   const formatted=value.toLocaleString('en-US')+field.unit;
   el.setAttribute('aria-valuetext',formatted);
   el.closest('fieldset').querySelector('output').textContent=formatted;
   el.style.setProperty('--filled',100*(value-field.min)/(field.max-field.min)+'%');
  }
 }
 for(const button of document.querySelectorAll('[data-control]')){
  const field=exercise.controls[button.dataset.control];
  button.setAttribute('aria-pressed',String(field.choices[button.dataset.item][1]===v[field.key]));
 }
 const hint=$('#insight');
 hint.textContent=valid?exercise.feedback(v):$('#output').textContent;
 const changed=Object.keys(v).filter(key=>v[key]!==exercise.start[key]);
 $('#dirty').textContent=valid?(changed.length?'Updated':'Example'):'Check input';
 $('#activity').classList.toggle('has-changes',changed.length>0);
 $('#carry').disabled=!valid;
}
function remember(){
 if(c)(practicing?exercises:drafts).set(c.key,v);
}
function enterMode(active){
 practicing=active;
 // Keep the editor heading visible for assistive technology and Desktop tab checks.
 const heading=$('#task-title');
 (active?$('#edit .bar'):$('#edit .headline')).prepend(heading);
 $('#preview-label').hidden=active;
 $('#edit').classList.toggle('practicing',active);
 $('#practice').hidden=active;
 $('#activity').hidden=!active;
 $('#fields').hidden=active;
 const hasDraft=drafts.has(c.key)&&JSON.stringify(drafts.get(c.key))!==JSON.stringify(defaults(t));
 $('#return-draft').hidden=!drafts.has(c.key);
 $('#carry').textContent=hasDraft?'Replace my draft':'Try my own example →';
 if(active){
  v=exercises.get(c.key)||{...exercise.start};
 }else v=drafts.get(c.key)||defaults(t);
}
function changeMode(active,transfer=false){
 remember();
 if(transfer)drafts.set(c.key,{...v});
 enterMode(active);
 fill();
 const target=active?$('#activity-title'):$('#task-title');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'nearest'});
}
$('#practice').onclick=()=>changeMode(true);
$('#carry').onclick=()=>{
 if($('#carry').textContent==='Replace my draft'&&!window.confirm('Replace your edited draft with these practice values?'))return;
 changeMode(false,true);
};
$('#return-draft').onclick=()=>changeMode(false);
$('#restart').onclick=()=>{selectLesson();v={...exercise.start};fill()};
$('#jump-result').onclick=()=>{
 $('#output').focus({preventScroll:true});
 $('#output').scrollIntoView({block:'start'});
};
$('#activity-controls').onclick=e=>{
 const button=e.target.closest('button[data-control]');
 if(!button)return;
 const field=exercise.controls[button.dataset.control];
 v[field.key]=field.choices[button.dataset.item][1];
 if(c.key==='33'&&field.key==='replies')v.revision=['Draft A','Draft B','Draft C'][button.dataset.item];
 fill();
};
// The grader accepts one simulated reply per row. Keep focus across live scoring.
$('#output').addEventListener('input',event=>{
 const input=event.target;
 if(!practicing||c.key!=='33'||!input.matches('[data-reply]'))return;
 const rows=v.replies.split('\n'),i=Number(input.dataset.reply),position=input.selectionStart;
 const answer=input.value.replaceAll('|','');
 // An empty answer is a miss, even before the user types a replacement.
 rows[i]=rows[i].split('|').slice(0,2).join('|')+'| '+(answer.trim()||'No reply');
 v.replies=rows.join('\n');
 v.revision='Your draft';
 fill();
 const next=document.getElementById(input.id);
 if(next.closest('[hidden]'))$('#activity-controls button[aria-pressed=true]')?.focus({preventScroll:true});
 else{
  next.value=answer;
  next.focus({preventScroll:true});
  next.setSelectionRange(position,position);
 }
});
if(inlineActivity&&window.ResizeObserver){
 new ResizeObserver(()=>{
  const height=Math.ceil(document.body.getBoundingClientRect().height);
  window.parent.postMessage({type:'pc-activity-height',height},location.origin==='null'?'*':location.origin);
 }).observe(document.body);
}
