// Public editors prepare a brief locally. Only the separate private runtime can start jobs.
function showFirstStep(){
 const [key,value,label,lesson]=c.first;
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
 };
 $('#try-title').textContent=fresh?'Try it here':changed?'What changed':'Your turn';
 const hint=fresh?'Change one detail in the sample. You can switch back to the original.':changed?lesson:
   valid?'The result updates as you type. Check the details before using it.':'Select See result to find what needs fixing.';
 if($('#try-hint').textContent!==hint)$('#try-hint').textContent=hint;
}
$('#see-result').onclick=()=>{
 $('#output').focus({preventScroll:true});
 $('#output').scrollIntoView({block:'start'});
};
function openWorkbook(){
 window.open('workflows/prism/Prism.html','_blank','noopener');
}
function runView(){
 $('#mode-note').textContent=valid?'A brief is a message with your instructions. Copy it into a chat with this skill installed. You can edit it there. Remove private details before you send it.':'Correct the highlighted inputs first.';
 $('#job').innerHTML=valid?'<h3>What to look for in the reply</h3>'+h.flow(c.outputs)+'<h3>AI can make mistakes</h3>'+h.note(c.checks.join(' ')):'';
}
$('#edition').textContent='Browser editor';
window.addEventListener('hashchange',route);
route();
