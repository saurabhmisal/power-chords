// Review tools for private and portable workspaces.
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
