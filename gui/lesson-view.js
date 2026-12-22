const interviewHeadings=['What happened','My goal','What I did','What changed'];
// Keep practice separate from the editor. Do not send answers, copied text or drafts anywhere.
function selectLesson(){
 const lesson=c.lesson;
 $('#lesson-story').textContent=lesson.story;
 $('#own-guide').textContent=lesson.own;
 $('#test-yourself').open=false;
 $('#challenge').textContent=lesson.question;
 $('#explain').replaceChildren();
 const choices=$('#answer-choices');
 choices.replaceChildren();
 const answers=[lesson.yes,lesson.no];
 if([...c.key].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%2)answers.reverse();
 for(const label of answers){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.setAttribute('aria-pressed','false');
  button.onclick=()=>{
   for(const item of choices.children)item.setAttribute('aria-pressed',String(item===button));
   const correct=label===lesson.yes;
   $('#explain').textContent=(correct?'That’s right. ':'Try again. ')+lesson.why;
   $('#explain').dataset.correct=String(correct);
  };
  choices.append(button);
 }
}
$('#back-controls').onclick=()=>{
 const target=practicing?$('#activity-title'):$('#task-title');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start'});
};
function currentResult(){
 const out=$('#output');
 // Select only visible output. Restore the current values of editable reply fields.
 const clone=out.cloneNode(true);
 clone.querySelectorAll('[hidden],button,audio,video,script,style,svg').forEach(e=>e.remove());
 for(const el of clone.querySelectorAll('input,textarea,select')){
  const replacement=document.createElement('span');
  replacement.textContent=' '+el.value+' ';
  el.replaceWith(replacement);
 }
 if(c.key==='48')return interviewHeadings.map((name,i)=>name+' — '+v[['situation','task','action','result'][i]]).join('\n');
 if(c.key==='33'&&practicing)return 'Practice reply · '+v.revision+'\n'+v.replies.split('\n').map(row=>{
   const [label,fact,answer]=row.split('|').map(s=>s.trim());
   return label+' — shop note “'+fact+'”, reply “'+answer+'”';
 }).join('\n');
 for(const part of clone.querySelectorAll('br,div,p,li,dt,dd,strong,small,th,td,tr,span,label,h3,h4,figcaption,summary,b'))part.after('\n');
 const text=clone.textContent.split('\n').map(line=>line.trim()).filter(Boolean).join('\n');
 if(c.key==='09')return [...out.querySelectorAll('[data-passage]')].map(el=>el.textContent).join('\n');
 return c.lesson.title+'\n'+(practicing?'Practice example':'Edited result')+'\n'+(text||out.innerText.trim());
}
async function copyResult(text,feedback){
 const key=c.key;
 try{
  if(!text)throw Error('Empty');
  await navigator.clipboard.writeText(text);
  if(c.key===key)feedback.textContent='Copied';
 }catch{
  if(c.key!==key)return;
  if(!text){feedback.textContent='No matching line to copy.';return}
  const area=document.createElement('textarea');
  area.readOnly=true;area.value=text;area.setAttribute('aria-label','Result ready to copy');
  feedback.replaceChildren('Select Copy from your device menu.',area);
  area.focus();area.select();
 }
}
$('#keep-result').onclick=()=>copyResult(currentResult(),$('#copy-state'));
$('#output').addEventListener('click',event=>{
 const button=event.target.closest('[data-copy-line]');
 if(button)copyResult(button.parentElement.querySelector('[data-passage]').textContent,button.nextElementSibling);
});

// The original textarea remains the portable format and advanced editing surface.
// Build labelled fields from the tool's own schema so users need not learn separators.
function renderRows(field,source){
 const overrides={
  '23':['From','To','Message'],'25':['Task','Who does it','Earlier task number (0 for none)'],
  '33':['What to check','Known answer','Reply to check'],'38':['Team','Available hours','Hours planned']
 };
 const labels=overrides[c.key]||field.label.split('|').map(x=>x.trim());
 if(field.type!=='textarea'||!field.value.includes(' | ')||labels.length<2)return;
 const parent=source.closest('details')?.parentElement||source.parentElement;
 let panel=parent.querySelector('.entry-list');
 if(!panel){
  panel=document.createElement('div');panel.className='entry-list';
  const raw=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Edit all lines as text';
  const label=parent.querySelector('label');
  raw.append(summary,label,source);parent.append(panel,raw);
  raw.ontoggle=()=>{panel.hidden=raw.open;if(!raw.open)renderRows(field,source)};
 }
 const rows=source.value.split('\n').map(line=>line.split('|').map(s=>s.trim()));
 if(rows.some(row=>row.length!==labels.length)||rows.length>60){
  panel.replaceChildren();panel.nextElementSibling.open=true;return;
 }
 const sync=()=>{
  source.value=rows.map(row=>row.join(' | ').trim()).join('\n');
  v[field.key]=source.value;draw();
 };
 const redraw=index=>{
  sync();renderRows(field,source);
  const inputs=panel.querySelectorAll('fieldset input');
  inputs[Math.min(index,rows.length-1)*labels.length]?.focus();
 };
 panel.replaceChildren();
 rows.forEach((row,i)=>{
  const group=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent='Entry '+(i+1);group.append(legend);
  labels.forEach((name,j)=>{
   const input=document.createElement('input'),label=document.createElement('label');
   input.value=row[j];label.textContent=name;
   input.oninput=event=>{
    event.stopPropagation();
    input.value=input.value.replaceAll('|',' ');
    row[j]=input.value;sync();
   };
   label.append(input);group.append(label);
  });
  const remove=document.createElement('button');
  remove.type='button';remove.textContent='Remove entry '+(i+1);remove.disabled=rows.length===1;
  remove.onclick=()=>{rows.splice(i,1);redraw(i)};
  group.append(remove);panel.append(group);
 });
 const add=document.createElement('button');add.type='button';add.textContent='+ Add another entry';
 add.disabled=rows.length>=60;
 add.onclick=()=>{rows.push(labels.map(()=>''));redraw(rows.length-1)};
 panel.append(add);
}
