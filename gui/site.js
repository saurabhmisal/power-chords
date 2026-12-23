// Public editors work with the sample locally. They never start private jobs.
const fieldFor=key=>document.getElementById('f-'+key);
const installed=$('#installed');
const chatText=()=>brief(c,t,v,installed.checked);
function moveTo(element,block='center'){
 element.focus({preventScroll:true});
 element.scrollIntoView({block});
}
function seeResult(){
 const output=$('#output');
 output.focus({preventScroll:true});
 const context=$('#answer-context');
 (context.offsetHeight?context:output).scrollIntoView({block:'start'});
}
function firstProblem(){
 if(valid)return;
 // Native constraints identify missing values, steps and bounds. Some tools
 // also validate the relationship between several otherwise valid fields.
 for(const f of t.fields){
  const el=fieldFor(f.key);
  if(!el.validity.valid||(!f.optional&&typeof v[f.key]==='string'&&!v[f.key].trim()))return f;
 }
 return t.fields.find(f=>fieldFor(f.key)===document.activeElement&&v[f.key]!==f.value)||
   t.fields.find(f=>fieldFor(f.key).getAttribute('aria-invalid')==='true'&&v[f.key]!==f.value)||
   t.fields.find(f=>f.type==='textarea'&&v[f.key]!==f.value)||
   t.fields.find(f=>v[f.key]!==f.value);
}
function focusEditorInput(input){
 const marked=input.closest('#fields > div')?.querySelector('.entry-list [aria-invalid=true]');
 if(marked&&marked.offsetHeight){moveTo(marked);return}
 const details=input.closest('details');
 if(details)details.open=true;
 moveTo(input);
}
function showFirstStep(){
 // The guided activity has its own controls and dynamic explanation.
 // A visitor who opens the full editor gets the independent exercise.
 if(practicing){
  $('#answer-context').hidden=false;
  $('#meaning').textContent=$('#insight').textContent;
  $('#output').setAttribute('aria-describedby',innerWidth<=740?'meaning':'insight');
  return;
 }
 const [key,value,label,lesson]=c.first;
 const [scene,practice]=c.practice;
 const original=defaults(t);
 const sameExceptField=t.fields.every(f=>f.key===key||original[f.key]===v[f.key]);
 const fresh=sameExceptField&&original[key]===v[key];
 const changed=sameExceptField&&value===v[key];
 const button=$('#try-it');
 button.hidden=!fresh&&!changed;
 button.setAttribute('aria-controls','fields output try-hint');
 button.textContent=fresh?label:'Show original';
 button.onclick=()=>{
  if(!fresh&&!changed)return;
  v[key]=fresh?value:original[key];
  fill();
  seeResult();
 };
 $('#try-title').textContent=fresh?'Try the example':changed?'Example changed':valid?'Your example':'Check your entry';
 const hint=fresh?scene:changed?'See the result below, or return to the starting example.':
   valid?'Your result updates as you type. You can save it without using an AI app.':$('#output').innerText;
 if($('#try-hint').textContent!==hint)$('#try-hint').textContent=hint;
 $('#answer-context').hidden=!changed;
 $('#meaning').textContent=changed?lesson:'';
 if(changed)$('#output').setAttribute('aria-describedby','meaning');
 else $('#output').removeAttribute('aria-describedby');

 const fields=$('#fields'),problem=firstProblem();
 fields.querySelectorAll('[aria-invalid]').forEach(el=>{
  el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
 });
 $('#entry-error')?.remove();
 if(problem){
  const input=fieldFor(problem.key);
  const note=document.createElement('p');
  note.id='entry-error';
  note.textContent=input.validationMessage||(!String(v[problem.key]).trim()&&!problem.optional?
    'Enter a value here.':$('#output').textContent);
  input.setAttribute('aria-invalid','true');
  input.setAttribute('aria-describedby',note.id);
  const group=input.closest('label, #fields > div');
  const cells=group.querySelectorAll('.entry-list input');
  const cell=[...cells].find(el=>!el.value.trim())||group.querySelector('.entry-list input:focus');
  if(cell&&!input.closest('details')?.open){
   cell.setAttribute('aria-invalid','true');
   cell.setAttribute('aria-describedby',note.id);
   cell.parentElement.after(note);
  }else group.after(note);
 }
 const target=fieldFor(problem?.key||key);
 const edit=$('#edit-one');
 edit.textContent=valid?'Edit this field':'Check my entry';
 edit.onclick=()=>focusEditorInput(target);
 $('#to-chat').hidden=!valid;
 $('#next-title').textContent=valid?changed?'Your turn':'Next step':'Try again';
 $('#next-text').textContent=changed?practice:fresh?'Try the sample change above, or edit the highlighted field yourself.':
   valid?'Check the result against your entries. You can finish here or ask an AI chat to explain it.':'Check the entry or use Reset example to start over.';
 fields.querySelectorAll('.practice-field').forEach(el=>el.classList.remove('practice-field'));
 const wrapper=target.closest('label, #fields > div');
 wrapper.classList.add('practice-field');
 let footer=$('#from-fields');
 if(!footer){
  footer=document.createElement('button');
  footer.type='button';footer.id='from-fields';footer.onclick=seeResult;
  fields.append(footer);
 }
 footer.textContent=valid?'See my result ↓':'Check the problem ↓';
 // Keep the exercise in view while typing, even through a temporarily
 // incomplete value. A different skill gets a new form and a new note.
 let tip=$('#practice-note');
 if(changed||(!fresh&&tip&&document.activeElement===fieldFor(key))){
  if(!tip){
   tip=document.createElement('p');tip.id='practice-note';
   wrapper.before(tip);
  }
  tip.textContent=practice;
  fieldFor(key).setAttribute('aria-describedby',problem?.key===key?'entry-error practice-note':'practice-note');
 }else{
  tip?.remove();
  fields.querySelectorAll('[aria-describedby="practice-note"]').forEach(el=>el.removeAttribute('aria-describedby'));
 }
}
$('#jump-result').onclick=$('#see-result').onclick=seeResult;
$('#to-chat').onclick=()=>{switchTab('run');moveTo($('#run'),'start')};
$('#back-edit').onclick=()=>{
 switchTab('edit');
 if(valid)seeResult();
 else if(practicing)moveTo($('#activity-controls textarea')||$('#activity-title'));
 else focusEditorInput(fieldFor(firstProblem()?.key||c.first[0]));
};
function openWorkbook(){
 window.open('workflows/prism/Prism.html','_blank','noopener');
}
function runView(){
 $('#installed-label').hidden=!valid;
 $('#run .work').hidden=!valid;
 $('#copy').hidden=!valid;
 $('#back-edit').textContent=valid?'Back to my result':'Fix my entry';
 $('#mode-note').textContent=valid?'Copy the message and paste it into your AI chat. Remove private details before you send it. You can use the example without installing anything.':
  $('#output').textContent;
 $('#prompt').value=valid?chatText():'';
 $('#job').innerHTML=valid?'<h3>Check the reply</h3>'+h.note('AI can make mistakes. Compare the answer with your result. Check any facts or numbers before you use them.')+
   '<details><summary>What this skill can provide</summary>'+h.flow(c.outputs)+h.note(c.checks.join(' '))+'</details>':'';
}
installed.onchange=()=>{msg('');runView()};
$('#export').onclick=()=>saveFile(c.slug+'.txt',c.name+'\n\n'+currentResult()+'\n\n'+chatText());
$('#edition').textContent='Browser editor';
window.addEventListener('hashchange',route);
route();
