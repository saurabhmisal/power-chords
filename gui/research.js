// First-party views for the stable IDs in data/capability-guides.json.
// Each preview derives from editable fields. Model and native work use the separate runtime.
const field = (key, label, value, opts={}) => ({key, label, type:'text', value, ...opts});
const memo = (key, label, value, rows=5, optional=false) => field(key,label,value,{type:'textarea',rows,optional});
const number = (key,label,value,min=0,max=1000000,step=1) => field(key,label,value,{type:'number',min,max,step});
const range = (key,label,value,max=100,min=0) => field(key,label,value,{type:'range',min,max,step:1});
const choice = (key,label,options) => field(key,label,options[0],{type:'select',options});
const lines = s => s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const records = s => lines(s).map(row=>row.split('|').map(x=>x.trim()));
const unique = a => [...new Set(a)];
const lower = x => x.toLowerCase().trim();
const fmt = n => Number(n.toFixed(2)).toLocaleString('en-US');
const positive = x => Number.isFinite(+x) && +x>0 && +x<=1e8;
const percent = x => Number.isFinite(+x) && +x>=0 && +x<=100;
const test = (key,value,includes) => ({key,value,includes});

function check(s,n,optionalLast=false,limit=100){
  const rows=records(s);
  if(!rows.length) return 'Add a row to begin.';
  if(rows.length>limit) return 'Use up to '+limit+' rows in this view.';
  const bad=rows.findIndex(r=>r.length>n || r.length<n-Number(optionalLast) || r.slice(0,n-Number(optionalLast)).some(v=>!v));
  if(bad>=0) return 'On row '+(bad+1)+', enter '+n+' columns separated by |.'+(optionalLast?' The last column can be blank.':'');
}

const title = (h,text) => '<h3 class="rg-title">'+h.esc(text)+'</h3>';
const chips = (h,key,options,selected) => '<div class="rg-chips">'+options.map(x=>h.button(x,key,x,x===selected)).join('')+'</div>';
const stack = html => '<div class="rg-stack">'+html+'</div>';
const card = (h,head,body,active=false) => '<article class="rg-card'+(active?' rg-selected':'')+'"><small>'+h.esc(head)+'</small><div>'+h.esc(body)+'</div></article>';
const code = (h,text) => '<pre class="rg-code">'+h.esc(text)+'</pre>';
function axis(h,values,labels) {
  const max=Math.max(1,...values);
  return '<div class="rg-axis">'+values.map((v,i)=>'<div><b>'+h.esc(labels[i])+'</b><span>'+h.esc(fmt(v))+'</span><meter aria-label="'+h.esc(labels[i])+'" min="0" max="'+max+'" value="'+v+'"></meter></div>').join('')+'</div>';
}
function quoteBoard(h,entries) {
  return stack(entries.map(([person,theme,quote])=>card(h,person+' · '+theme,'“'+quote+'”')).join(''));
}
const graphRows = (raw,focus) => records(raw).filter(([a,,b])=>a===focus||b===focus);
function graphSvg(h,focus,neighbors){
  // Keep the full labels and provenance in an accessible list below the diagram.
  const nodes=neighbors.slice(0,8), boxHeight=Math.max(150,nodes.length*49);
  const tag=(s,x,y,width,active=false)=>'<rect x="'+x+'" y="'+(y-17)+'" width="'+width+'" height="34" rx="6" fill="'+(active?'#ffbf92':'#fffaf2')+'" stroke="#191713"/><text x="'+(x+width/2)+'" y="'+(y+5)+'" text-anchor="middle">'+h.esc(s.length>13?s.slice(0,12)+'…':s)+'</text>';
  return '<svg class="rg-graph" aria-hidden="true" viewBox="0 0 360 '+boxHeight+'">'+nodes.map((n,i)=>{
    const y=(i+.5)*boxHeight/nodes.length;
    return '<path d="M137 '+boxHeight/2+' C196 '+boxHeight/2+' 167 '+y+' 218 '+y+'" stroke="#a83600" stroke-width="2" fill="none"/>'+tag(n,218,y,138);
  }).join('')+tag(focus,3,boxHeight/2,134,true)+'</svg>';
}

// OCR boxes use native image pixels. Corrections never overwrite source confidence.
function tokens(text){
  let data;
  try { data=JSON.parse(text); } catch {return null}
  const list=data?.lines;
  if(!Array.isArray(list)||!list.length||list.length>300)return null;
  const valid=list.every(t=>typeof t?.text==='string'&&t.text.trim()&&Number.isFinite(t.confidence)&&t.confidence>=0&&t.confidence<=1&&
    Array.isArray(t.box)&&t.box.length===4&&t.box.every((n,i)=>Number.isInteger(n)&&n>=Number(i>1)&&n<1e7));
  return valid?list:null;
}
function reviewLens(v,h){
  const list=tokens(v.source);
  const updates=new Map(records(v.edits).map(([i,value])=>[+i,value]));
  const w=Math.max(...list.map(t=>t.box[0]+t.box[2]))+10;
  const height=Math.max(...list.map(t=>t.box[1]+t.box[3]))+10;
  const picked=list[v.token-1];
  const layout=list.map((t,i)=>{
    const [x,y,width,bh]=t.box,active=i===v.token-1;
    return '<g data-box="'+i+'"><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+bh+'" stroke="'+(active?'#a83600':'#857961')+'" stroke-width="'+(active?2:1)+'" vector-effect="non-scaling-stroke" fill="'+(active?'#ffab68':'#f5eddf')+'"/>'+
      '<text x="'+(x+width/2)+'" y="'+(y+bh*.75)+'" font-size="'+Math.min(bh*.76,width*1.5/t.text.length)+'" text-anchor="middle">'+h.esc(t.text)+'</text></g>';
  }).join('');
  const flagged=list.filter((t,i)=>t.confidence*100<v.threshold&&!updates.has(i+1));
  return '<svg class="rg-boxes" role="img" aria-label="Extracted words at their original box coordinates" viewBox="0 0 '+w+' '+height+'">'+layout+'</svg>'+
    title(h,'Word '+v.token+' · '+picked.text)+h.rows([['Confidence',fmt(picked.confidence*100)+'%'],['Box in px',picked.box.join(', ')],['Correction',updates.get(v.token)||'Unchanged']])+
    title(h,flagged.length+(flagged.length===1?' word':' words')+' below threshold without edits')+'<div class="rg-chips rg-words">'+list.map((t,i)=>h.button((i+1)+' · '+t.text+(updates.has(i+1)?' ✓':t.confidence*100<v.threshold?' !':''),'token',i+1,i+1===v.token)).join('')+'</div>'+
    card(h,'Reviewed text',list.map((t,i)=>updates.get(i+1)||t.text).join(' '),true)+h.note('Word boxes use the extraction coordinates. Verify edits against the original image.');
}

// The optional image is read only within this tab. Keep the reconstruction when
// no source is available, its format is unsupported or the boxes do not fit.
function mountLens(root,v,h){
  const svg=root.querySelector('.rg-boxes');
  const words=root.querySelectorAll('.rg-words button');
  const choose=e=>{
    const token=e.target.closest('[data-box]');
    if(token)words[Number(token.dataset.box)]?.click();
  };
  svg.addEventListener('click',choose);
  let url,image;
  const cleanup=()=>{
    svg.removeEventListener('click',choose);
    if(url){
      image.onload=null;
      URL.revokeObjectURL(url);
    }
  };
  if(!['image/jpeg','image/png','image/webp'].includes(h.imageFile?.type))return cleanup;
  image=new Image();
  url=URL.createObjectURL(h.imageFile);
  image.onload=()=>{
    const {naturalWidth:w,naturalHeight:height}=image;
    if(!w||!height||tokens(v.source).some(({box:[x,y,a,b]})=>x+a>w||y+b>height))return;
    const bg=document.createElementNS('http://www.w3.org/2000/svg','image');
    bg.setAttribute('href',url);
    bg.setAttribute('width',w);
    bg.setAttribute('height',height);
    svg.prepend(bg);
    svg.setAttribute('viewBox','0 0 '+w+' '+height);
    svg.setAttribute('aria-label','Attached image with extraction boxes. Verify that the image matches the extraction.');
    svg.classList.add('rg-original');
  };
  image.src=url;
  return cleanup;
}

const tools = {
 '01': {
  title:'Interview board',action:'Group feedback',
  help:'Paste one observation per row. Edit the middle column to retag a quote. Select a theme to inspect its evidence.',
  fields:[memo('quotes','Speaker | theme | exact quote','P1 | Equipment | I only have a mat.\nP2 | Timing | I work the late shift.\nP3 | Equipment | No weights here.\nP1 | Pace | I need slower instructions.\nP4 | Equipment | I have no gear.',7),field('theme','Theme filter · blank shows all','',{optional:true})],
  validate:v=>check(v.quotes,3),
  render(v,h,practice){
    const all=records(v.quotes),themes=unique(all.map(t=>t[1]));
    const selected=all.filter(t=>!v.theme.trim()||lower(t[1])===lower(v.theme));
    const speakers=unique(selected.map(t=>t[0])).length;
    return h.metric('Distinct speakers',speakers)+h.note(selected.length+(selected.length===1?' matching quote':' matching quotes'))+
      (practice?axis(h,themes.map(theme=>unique(all.filter(r=>r[1]===theme).map(r=>r[0])).length),themes):'<div class="rg-chips">'+h.button('All themes','theme','',!v.theme)+themes.map(t=>h.button(t+' · '+unique(all.filter(q=>q[1]===t).map(q=>q[0])).length,'theme',t,t===v.theme)).join('')+'</div>')+
      (selected.length?quoteBoard(h,selected):h.note('No quotes match this tag. Choose another theme.'))+
      h.note('Each speaker counts once per theme. These notes cannot establish prevalence in the wider population.');
  },test:test('theme','Timing','1 matching quote')
 },
 '02': {
  title:'How many might order?',action:'Estimate trial demand',
  help:'The kitchen can deliver to 800 of the 2,000 workers nearby. Compare two guesses about how many will order. A rate of 10% means 10 orders per 100 people.',
  fields:[field('segment','Customer group','Workers near the lunch counter'),number('people','Total audience',2000,1,100000000),number('reach','Reachable audience',800,0,100000000),range('base','First guess (%)',10),range('rate','Second guess (%)',15)],
  validate:v=>v.reach>v.people?'Reach cannot exceed the total audience.':null,
  render(v,h,practice){
    const project=n=>Math.round(v.reach*n/100),diff=project(v.rate)-project(v.base);
    if(practice){
      const orders=project(v.rate);
      return '<div class="lunch-plan"><small>Estimated demand</small><strong>'+orders+' <span>/ 150 lunches</span></strong>'+
       '<div class="lunch-trays" aria-hidden="true">'+Array.from({length:150},(_,i)=>i<orders?'<i class="filled"></i>':'<i></i>').join('')+'</div>'+
       '<p>'+Math.min(orders,150)+' trays filled · '+(orders>150?(orders-150)+' on the waiting list':(150-orders)+' available')+'</p></div>'+
       h.rows([['At the original 10% rate',project(v.base)+' orders'],['At your '+v.rate+'% rate',orders+' orders']])+
       h.note(fmt(v.reach)+' people × '+v.rate+'% gives about '+orders+' first orders. Actual demand may differ.');
    }
    return title(h,v.segment)+h.metric('Possible first orders',fmt(project(v.rate)))+axis(h,[project(v.base),project(v.rate)],['First guess','Second guess'])+
      h.rows([['Reach',fmt(100*v.reach/v.people)+'%'],['Difference in orders',(diff>0?'+':'')+fmt(diff)]])+
      h.note('Estimate only. First orders equal '+fmt(v.reach)+' reachable people × '+v.rate+'%, rounded to whole people.');
  },test:test('rate',20,'160')
 },
 '03': {
  title:'Screen comparison',action:'Compare journeys',
  help:'Align two products by step. Leave an unobserved value blank. Use a filter to isolate differences.',
  fields:[field('left','Product A','Pine Inn'),field('right','Product B','Orchard'),memo('matrix','Step | A observation | B observation','Search | Nightly rate | Nightly rate\nRoom | Includes fees | Excludes fees\nCheckout | Includes fees | Includes fees\nConfirmation | Cancellation terms |',6),field('feature','Phrase to locate','Includes fees'),field('different','Show differences only',false,{type:'checkbox'})],
  validate(v){
    const data=records(v.matrix);
    if(!data.length||data.length>100)return 'Use 1–100 steps.';
    if(data.some(row=>row.length!==3||!row[0]))return 'Use three columns per step. Leave blank observations between | separators.';
  },
  render(v,h){
    const data=records(v.matrix),first=col=>data.find(r=>lower(r[col]).includes(lower(v.feature)))?.[0]||'Not observed';
    const diff=data.filter(r=>lower(r[1])!==lower(r[2]));
    return title(h,'First mention of “'+v.feature+'”')+h.rows([[v.left,first(1)],[v.right,first(2)]])+title(h,diff.length+' steps differ')+
      stack((v.different?diff:data).map(([step,a,b])=>'<div class="rg-compare"><b>'+h.esc(step)+'</b>'+card(h,v.left,a||'Unknown')+card(h,v.right,b||'Unknown',lower(a)!==lower(b))+'</div>').join(''))+h.note('Comparison uses the exact observations entered here. A blank field leaves the feature unverified.');
  },test:test('feature','Excludes fees','Not observed')
 },
 '04': {
  title:'Stakeholder map',action:'Map decision roles',
  help:'Use known roles from meeting notes. Change the selected contact’s role to find missing coverage.',
  fields:[memo('stakeholders','Contact | role | open item','Teacher | Champion | Trial class\nCoordinator | Reviewer | Equipment fit\nPrincipal | Approver | Review outcome'),number('index','Contact row',1,1,100),choice('role','Role override',['As recorded','Champion','Reviewer','Approver','Contributor'])],
  validate:v=>check(v.stakeholders,3)||(v.index>records(v.stakeholders).length?'Choose an existing row.':null),
  render(v,h){
    const data=records(v.stakeholders);
    if(v.role!=='As recorded')data[v.index-1][1]=v.role;
    const roles=unique(['Champion','Reviewer','Approver',...data.map(t=>t[1])]);
    return stack(roles.map(role=>{
      const group=data.filter(r=>r[1]===role);
      return card(h,role,group.length?group.map(r=>r[0]).join(' · '):'Unassigned',!group.length);
    }).join(''))+title(h,'Open items')+h.rows(data.map(([name,,item])=>[name,item]))+h.note('Role overrides are working assumptions. Check changes with the team.');
  },test:test('role','Approver','Unassigned')
 },
 '05': {
  title:'Evidence matrix',action:'Trace support',
  help:'Link each finding to a source and an observation. Remove a source temporarily to expose unsupported findings.',
  fields:[memo('entries','Finding | source | observation','Recipe skipped | Diary | No rice on Wednesday\nRecipe skipped | Interview | Pantry was empty\nLate pickup | Diary | Pickup closed at six'),field('exclude','Source to exclude','',{optional:true})],
  validate:v=>check(v.entries,3),
  render(v,h){
    const data=records(v.entries),ideas=unique(data.map(r=>r[0])),sources=unique(data.map(r=>r[1])),used=data.filter(r=>lower(r[1])!==lower(v.exclude));
    const evidence=t=>used.filter(r=>r[0]===t);
    return h.metric('Findings without support',ideas.filter(t=>!evidence(t).length).length)+
      '<div class="rg-chips">'+h.button('Use all','exclude','',!v.exclude)+sources.map(s=>h.button('Omit '+s,'exclude',s,s===v.exclude)).join('')+'</div>'+
      stack(ideas.map(t=>card(h,t+' · '+unique(evidence(t).map(r=>r[1])).length+' sources',evidence(t).map(r=>r[1]+' • '+r[2]).join('\n')||'Evidence gap',!evidence(t).length)).join(''))+h.note('The finding is an interpretation. The linked observations are its evidence.');
  },test:test('exclude','Diary','Evidence gap')
 },
 '06': {
  title:'Document queue',action:'Prepare the index',
  help:'Plan a batch from a manifest. Use the same content ID only for verified duplicates. Attach files separately for extraction.',
  fields:[memo('files','Filename | pages | content ID','manual.pdf | 24 | manual-3\nwarranty.pdf | 3 | warranty-1\nmanual-copy.pdf | 24 | manual-3\nnotes.txt | 1 | notes-2'),field('dedupe','Count duplicate content once',true,{type:'checkbox'})],
  validate(v){
    const issue=check(v.files,3);if(issue)return issue;
    const pages=new Map();
    for(const [,n,id] of records(v.files)){
      if(!positive(n)||!Number.isInteger(+n))return 'Use a positive whole number for each page count.';
      if(pages.has(id)&&pages.get(id)!==+n)return 'The same content ID has different page counts.';
      pages.set(id,+n);
    }
  },
  render(v,h){
    const files=records(v.files),seen=new Set();let sum=0;
    const list=files.map(([file,n,id])=>{
      const skipped=v.dedupe&&seen.has(id);if(!skipped)sum+=+n;seen.add(id);
      return [file,n,skipped?'Duplicate':'Include'];
    });
    return h.metric('Pages in plan',fmt(sum))+h.table(['File','Pages','Plan'],list)+h.note('No files read here. The plan does not filter runtime uploads. Attach only the files to process.');
  },test:test('dedupe',false,'52')
 },
 '07': {
  title:'OCR word review',action:'Inspect extracted text',
  help:'Attach an image for OCR or paste extraction JSON. Select a word to inspect its box. Record corrections by word number.',
  fields:[memo('source','Extraction JSON',JSON.stringify({lines:[{text:'North',confidence:.97,box:[12,12,74,24]},{text:'Gate',confidence:.91,box:[94,12,64,24]},{text:'R00m',confidence:.54,box:[12,48,72,24]},{text:'4A',confidence:.86,box:[94,48,40,24]}]}),4),number('token','Word number',3,1,300),range('threshold','Review below (%)',80),memo('edits','Corrections · number | text','',3,true)],
  validate(v){
    const list=tokens(v.source);
    if(!list)return 'Use JSON with 1–300 lines. Each needs text, confidence from 0 to 1 and a four-number pixel box.';
    if(v.token>list.length)return 'Select a word number within this extraction.';
    if(v.edits.trim()){
      const issue=check(v.edits,2,false,300);if(issue)return issue;
      const ids=records(v.edits).map(r=>+r[0]);
      if(ids.some(i=>!Number.isInteger(i)||i<1||i>list.length)||unique(ids).length!==ids.length)return 'Use each existing word number at most once.';
    }
  },
  fromJob(job){
    const source=JSON.stringify({lines:job.computed?.ocr?.lines});
    return source.length<=10000&&tokens(source)?{source,token:1,edits:''}:null;
  },
  mount:mountLens,render:reviewLens,test:test('edits','3 | Room','North Gate Room 4A')
 },
 '08': {
  title:'Knowledge graph',action:'Explore connections',
  help:'Enter one relationship per line. Choose a connected node to recenter the diagram. The fourth column records your evidence.',
  fields:[memo('edges','From | relation | to | evidence','Dev | sibling of | Asha | Letter 1\nAsha | met | Leela | Diary 7\nLeela | visited | Maya | Letter 4\nAsha | wrote to | Vik |'),field('focus','Selected node','Asha')],
  validate:v=>check(v.edges,4,true),
  fromJob(job){
    const g=job.structured;
    if(!Array.isArray(g?.nodes)||!Array.isArray(g?.edges)||!g.edges.length)return null;
    const clean=s=>String(s??'').replace(/[|\r\n]/g,' ').trim();
    const nodes=new Map(g.nodes.map(n=>[n.id,clean(n.label)]));
    const edges=g.edges.map(e=>[nodes.get(e.from),clean(e.label),nodes.get(e.to),clean(e.reference)].join(' | ')).join('\n');
    return edges.length<=10000&&!check(edges,4,true)?{edges,focus:nodes.get(g.edges[0].from)}:null;
  },
  render(v,h){
    const data=records(v.edges),names=unique(data.flatMap(([a,,b])=>[a,b]));
    const local=graphRows(v.edges,v.focus),neighbors=unique(local.map(([a,,b])=>a===v.focus?b:a));
    return (local.length?graphSvg(h,v.focus,neighbors):h.note('Select a node below.'))+
      chips(h,'focus',names,v.focus)+title(h,local.length+' links · '+v.focus)+
      stack(local.map(([a,r,b,ref])=>card(h,a+' → '+b,r+' · '+(ref||'Unverified link'),!ref)).join(''))+
      (neighbors.length>8?h.note('The diagram shows the first eight neighbors. The list includes every link.'):'' );
  },mount(root){
    const controls=[...root.querySelectorAll('.rg-chips button')];
    root.querySelectorAll('.rg-graph text').forEach(label=>{
      const text=label.textContent;
      if(text.endsWith('…'))return;
      const pick=()=>controls.find(c=>c.textContent===text)?.click();
      label.onclick=pick;
      label.previousElementSibling.onclick=pick;
    });
  },test:test('focus','Leela','2 links · Leela')
 },
 '09': {
  title:'Passage finder',action:'Find passages',
  help:'Use a line per passage. The local index ranks exact word matches. Run the skill for semantic retrieval.',
  fields:[field('query','Search words','pickup window'),memo('corpus','Passages','Pickup window closes at six.\nUse the east entrance for pickup.\nReturns go to the help desk.',6),range('limit','Maximum results',3,5,1)],
  validate:v=>v.query.length>2000?'Use a search phrase under 2,001 characters.':!lines(v.corpus).length?'Enter at least one passage.':lines(v.corpus).length>50?'Use up to 50 passages.':null,
  inputs:v=>({query:v.query,documents:lines(v.corpus)}),
  render(v,h){
    const words=s=>unique(lower(s).match(/[\p{L}\p{N}]+/gu)||[]);
    const terms=words(v.query);
    const ranked=lines(v.corpus).map((doc,i)=>{
      const vocab=new Set(words(doc)),matches=terms.filter(t=>vocab.has(t));
      return {doc,i,matches};
    }).filter(x=>x.matches.length).sort((a,b)=>b.matches.length-a.matches.length).slice(0,v.limit);
    return title(h,ranked.length+(ranked.length===1?' matching line':' matching lines'))+ranked.map(({doc,i,matches})=>{
      const marked=doc.split(/([\p{L}\p{N}]+)/gu).map(part=>matches.includes(lower(part))?'<mark>'+h.esc(part)+'</mark>':h.esc(part)).join('');
      return '<div class="proof-line"><small>Line '+(i+1)+' · '+matches.length+' of '+terms.length+' search words</small><p data-passage>'+marked+'</p><button type="button" data-copy-line>Copy this line</button> <span class="proof-copy" role="status"></span></div>';
    }).join('')+
      h.note(ranked.length?'Check the source date before relying on a passage.':'No matching words. Try a word that appears in the original notice.');
  },test:test('query','returns','Line 3 · 1 of 1 search words')
 },
 '10': {
  title:'PRD outline',action:'Review requirements',
  help:'Give each requirement an observable acceptance test. Leave the last column blank to flag a gap.',
  fields:[field('goal','Outcome','Let readers resume on another device'),field('metric','Metric and baseline','Successful resumes per attempt · baseline unknown'),memo('requirements','Requirement | acceptance test','Save position | Reopening the book restores the saved line\nSync across devices | A second device loads the same line\nHandle conflicts |'),field('outside','Out of scope','Shared annotations')],
  validate:v=>check(v.requirements,2,true),
  render(v,h){
    const data=records(v.requirements),covered=data.filter(r=>r[1]).length;
    return title(h,v.goal)+h.metric('Criteria defined',covered+' of '+data.length)+stack(data.map(([r,t],i)=>card(h,'R'+(i+1)+' · '+r,t||'Missing acceptance test',!t)).join(''))+
      h.rows([['Measurement',v.metric],['Non-goals',v.outside]])+h.note('A written test still needs execution.');
  },test:test('requirements','Resume | Returns to saved line','1 of 1')
 },
 '11': {
  title:'Journey map',action:'Map the handoffs',
  help:'List steps in sequence. Select a failed handoff to inspect the teams involved and the delay after it.',
  fields:[field('persona','Persona','Parcel sender'),memo('steps','Owner | event | minutes until next step','Shop | Packed | 30\nCourier | Pickup scheduled | 45\nCourier | Collected | 15\nDepot | Scanned | 0'),number('failed','Failed handoff after row · 0 for none',2,0,100)],
  validate(v){
    const issue=check(v.steps,3);if(issue)return issue;
    const data=records(v.steps);
    if(data.some(r=>!Number.isFinite(+r[2])||+r[2]<0||+r[2]>1e6))return 'Use nonnegative minutes for each interval.';
    if(+data.at(-1)[2]!==0)return 'Use zero minutes on the final step.';
    if(v.failed>=data.length)return 'A handoff needs another step after it.';
  },
  render(v,h){
    const data=records(v.steps);
    return title(h,v.persona)+h.metric('Total minutes',fmt(data.reduce((n,t)=>n+Number(t[2]),0)))+
      '<ol class="rg-journey">'+data.map(([owner,event,min],i)=>'<li>'+card(h,owner,event,i+1===v.failed)+(i+1<data.length?h.button((v.failed===i+1?'Flagged · ':'')+min+' min','failed',v.failed===i+1?0:i+1,i+1===v.failed):'')+'</li>').join('')+'</ol>'+
      h.note(v.failed?'Check '+data[v.failed-1][0]+' → '+data[v.failed][0]+' · '+data[v.failed-1][2]+' minutes between events.':'No handoff flagged.');
  },test:test('failed',1,'Shop → Courier')
 },
 '12': {
  title:'Outcome roadmap',action:'Check dependencies',
  help:'Assign each milestone to a quarter. Use the exact prerequisite name in the last column. The move control previews a new quarter for one row.',
  fields:[field('metric','Outcome','Increase repeat reading'),memo('plan','Milestone | quarter (1–4) | prerequisite','Sync position | 1 |\nResume anywhere | 2 | Sync position\nReading streak | 3 | Resume anywhere\nLibrary search | 2 |'),number('move','Milestone row to move',1,1,100),choice('to','Proposed quarter',['As planned','Q1','Q2','Q3','Q4'])],
  validate(v){
    const issue=check(v.plan,3,true);if(issue)return issue;
    const data=records(v.plan);
    if(data.some(r=>!['1','2','3','4'].includes(r[1])))return 'Use quarter numbers 1 to 4.';
    if(unique(data.map(r=>r[0])).length!==data.length)return 'Use distinct milestone names.';
    if(v.move>data.length)return 'Choose a row in this plan.';
  },
  render(v,h){
    const data=records(v.plan);
    if(v.to!=='As planned')data[v.move-1][1]=v.to.slice(1);
    const order=new Map(data.map(([name,q])=>[name,+q]));
    const issue=([,q,prev])=>!prev?'':!order.has(prev)?'Unknown prerequisite · '+prev:order.get(prev)>=+q?'Blocked by '+prev:'';
    return title(h,v.metric)+
      '<div class="rg-road">'+[1,2,3,4].map(q=>'<div><b>Q'+q+'</b>'+data.filter(r=>+r[1]===q).map(r=>card(h,r[0],issue(r)||(r[2]?'After '+r[2]:'Independent'),!!issue(r))).join('')+'</div>').join('')+'</div>'+
      h.note(data.filter(issue).length+' dependencies to review. This draft assumes prerequisites finish in an earlier quarter.');
  },test:test('to','Q3','Blocked by Sync position')
 },
 '13': {
  title:'Priority ranking',action:'Rank opportunities',
  help:'Estimate impact on a shared scale. Confidence adjusts the score for uncertainty. Check how the order changes with effort.',
  fields:[memo('opportunities','Option | impact | confidence % | effort','Shared lists | 5 | 90 | 2\nRepeat orders | 4 | 70 | 1\nScan items | 4 | 80 | 2'),range('floor','Minimum confidence (%)',0)],
  validate(v){
    const issue=check(v.opportunities,4);if(issue)return issue;
    if(records(v.opportunities).some(([,i,c,e])=>!positive(i)||!percent(c)||!positive(e)||+e<.01))return 'Use positive impact, 0–100% confidence and effort of at least 0.01.';
  },
  render(v,h){
    const ranked=records(v.opportunities).filter(r=>+r[2]>=v.floor).map(([name,i,c,e])=>[name,+((+i*c)/(100*e)).toFixed(2)]).sort((a,b)=>b[1]-a[1]);
    if(!ranked.length)return h.note('No option clears the confidence threshold.');
    const best=ranked.filter(row=>row[1]===ranked[0][1]).map(row=>row[0]);
    return card(h,best.length>1?'Tied at the top':'Highest score',best.join(' · '),true)+axis(h,ranked.map(r=>r[1]),ranked.map(r=>r[0]))+
      h.note(ranked.length+(ranked.length===1?' option':' options')+' included. Scores use impact × confidence ÷ effort and round to two decimals. Inputs are estimates.');
  },test:test('floor',85,'1 option included')
 },
 '14': {
  title:'Experiment planner',action:'Review the design',
  help:'Set a baseline and target. Size the planned traffic window for two equal groups. Define the stopping rule before launch.',
  fields:[field('hypothesis','Hypothesis','Showing available slots earlier increases bookings'),field('metric','Primary event','Booking completed'),range('baseline','Control estimate (%)',12),range('variant','Variant target (%)',15),number('daily','Eligible visitors per day',200,1),number('days','Duration in days',14,1,365),field('guard','Guardrail','Stop if errors exceed 2%'),field('stop','Planned decision rule','Review uplift at the end of the planned window',{optional:true})],
  render(v,h){
    const arm=Math.floor(v.daily*v.days/2),effect=v.variant-v.baseline;
    return title(h,v.hypothesis)+h.metric('Target difference',(effect>0?'+':'')+effect+' percentage points')+
      '<div class="rg-pair">'+card(h,'Control · '+fmt(arm)+' visitors',fmt(Math.round(arm*v.baseline/100))+' events')+card(h,'Variant · '+fmt(arm)+' visitors',fmt(Math.round(arm*v.variant/100))+' events',true)+'</div>'+
      h.rows([['Primary event',v.metric],['Guardrail',v.guard],['Decision',v.stop.trim()||'Missing decision rule']])+
      h.note('Traffic estimate only. Check statistical power, novelty, seasonality and group overlap separately.');
  },test:test('variant',17,'+5 percentage points')
 },
 '15': {
  title:'Request builder',action:'Validate the request',
  help:'Draft a relative API path and sample JSON. List required keys separated by commas. No requests are sent. Use fictional values only.',
  fields:[choice('method','Method',['POST','PUT','PATCH']),field('path','Relative endpoint','/v1/reservations'),field('required','Required keys','trip, seat, requestId'),memo('body','Example JSON','{\n  "trip": "B13",\n  "seat": "12B",\n  "requestId": "sample-one"\n}',6)],
  validate(v){
    if(!/^\/[a-zA-Z0-9_{}./-]+$/.test(v.path)||v.path.includes('//')||v.path.includes('..'))return 'Use a relative path starting with one slash.';
    if(!v.required.split(',').every(x=>x.trim()))return 'List one or more keys, separated by commas.';
    try{
      const input=JSON.parse(v.body);
      if(!input||Array.isArray(input)||typeof input!=='object')return 'Use a JSON object.';
      const stack=[[input,0]];
      while(stack.length){
        const [item,depth]=stack.pop();
        if(depth>10)return 'Limit example JSON to ten levels.';
        if(item&&typeof item==='object')for(const child of Object.values(item))stack.push([child,depth+1]);
        if(typeof item==='number'&&!Number.isFinite(item))return 'Check the number range in this example.';
      }
    }catch{return 'Check the JSON syntax.'}
  },
  render(v,h){
    const obj=JSON.parse(v.body),keys=unique(v.required.split(',').map(k=>k.trim()));
    const missing=keys.filter(k=>!Object.hasOwn(obj,k)||obj[k]===null||obj[k]==='');
    return code(h,v.method+' '+v.path+'\nContent-Type: application/json\n\n'+JSON.stringify(obj,null,2))+
      title(h,missing.length?'Missing keys · '+missing.join(', '):'Required keys present')+
      h.flow(['Caller','Validate',missing.length?'Hold draft':'Ready for review'])+
      h.note('Local key check only. Verify types, retry behavior and error responses with the API owner.');
  },test:test('body','{"trip":"B13"}','Missing keys · seat, requestId')
 },
 '16': {
  title:'Order prototype',action:'Preview order flow',
  help:'Walk through a two-item order. Change quantities, switch to pickup and exercise the error state. All actions are simulated.',
  fields:[field('shop','Store name','Corner Slice'),number('pizza','Margherita · quantity',1,0,50),number('tea','Iced tea · quantity',1,0,50),number('fee','Delivery charge in ₹',40),choice('method','Fulfillment',['Delivery','Pickup']),field('address','Delivery area','Lake Street',{optional:true}),field('review','Simulate confirmation',false,{type:'checkbox'})],
  render(v,h){
    const delivery=v.method==='Delivery',charge=delivery?v.fee:0,subtotal=v.pizza*320+v.tea*60;
    const warning=!subtotal?'Add an item to continue.':delivery&&!v.address.trim()?'Enter a delivery area.':'';
    return '<div class="rg-mobile">'+title(h,v.shop)+chips(h,'method',['Delivery','Pickup'],v.method)+
      h.rows([['Margherita × '+v.pizza,'₹'+v.pizza*320],['Iced tea × '+v.tea,'₹'+v.tea*60],[v.method,'₹'+charge]])+
      '<div class="rg-total">Total ₹'+fmt(subtotal+charge)+'</div>'+
      (warning?h.note(warning):card(h,v.review?'Simulated confirmation':'Order review',delivery?v.address:'Collect at '+v.shop,v.review)+h.button(v.review?'Edit order':'Confirm in prototype','review',!v.review,v.review))+'</div>'+
      h.note('Prototype only. Orders stay in this view.');
  },test:test('method','Pickup','Total ₹380')
 },
 '17': {
  title:'Call explorer',action:'Trace references',
  help:'Paste one JavaScript function per line. Inspect direct calls by name and compare with the source. The preview is a text scan.',
  fields:[memo('code','JavaScript source','function save(item) { store(item); refresh(); }\nfunction remove(id) { store(id); }\nfunction store(entry) { write(entry); }\nfunction refresh() { draw(); }',7),field('symbol','Function name','store')],
  validate:v=>lines(v.code).length>200?'Use up to 200 lines per view.':null,
  render(v,h){
    const symbols=v.code.split('\n').map((line,i)=>{
      const name=line.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([\w$]+)\s*\(/)?.[1];
      if(!name)return null;
      const calls=unique([...line.slice(line.indexOf('{')+1).matchAll(/([\w$]+)\s*\(/g)].map(m=>m[1]).filter(s=>!['if','for','switch','while','catch'].includes(s)));
      return {name,calls,line:i+1,text:line};
    }).filter(Boolean);
    const picked=symbols.find(s=>s.name===v.symbol),callers=symbols.filter(s=>s.calls.includes(v.symbol));
    return chips(h,'symbol',unique(symbols.map(s=>s.name)),v.symbol)+
      (picked?code(h,picked.line+'  '+picked.text):h.note('No matching declaration. Use a named function on one line.'))+
      h.rows([['Callers',callers.map(s=>s.name).join(', ')||'None found'],['Calls',picked?.calls.join(', ')||'None found']])+
      h.note('Comments, strings, duplicate names and dynamic calls can mislead this scan. Verify each edge against its owning file. No code runs here.');
  },test:test('symbol','save','store, refresh')
 },
 '18': {
  title:'Service dependency map',action:'Trace impact',
  help:'List each service and its required dependency. Select an outage to trace affected consumers through the graph.',
  fields:[memo('links','Consumer | dependency','Website | API\nMobile | API\nAPI | Storage\nAPI | Search\nSearch | Index\nReports | Storage'),field('down','Unavailable service','Storage')],
  validate:v=>check(v.links,2),
  render(v,h,practice){
    const data=records(v.links),all=unique(data.flat()),blocked=new Set([v.down]);
    let old=0;
    while(old!==blocked.size){
      old=blocked.size;
      for(const [consumer,dependency] of data)if(blocked.has(dependency))blocked.add(consumer);
    }
    const affected=all.filter(n=>n!==v.down&&blocked.has(n));
    if(practice){
      const points={Website:[44,31],Mobile:[44,105],Reports:[44,179],API:[155,81],Cache:[155,24],Storage:[265,164],Search:[265,57],Index:[370,57]};
      const paths=data.map(([a,b])=>{
        const [x,y]=points[a],[end,row]=points[b],mid=(x+end)/2;
        return '<path d="M'+(x+39)+' '+y+' C'+mid+' '+y+' '+mid+' '+row+' '+(end-42)+' '+row+'" stroke="'+(blocked.has(b)?'#c14406':'#696359')+'" fill="none" stroke-width="2" marker-end="url(#dep-tip)"/>';
      });
      const nodes=all.map(name=>{
        const [x,y]=points[name],down=name===v.down;
        return '<g transform="translate('+x+' '+y+')"><rect x="-38" y="-17" width="76" height="34" rx="7" fill="'+(down?'#15130f':blocked.has(name)?'#ffc598':'#fffaf2')+'" stroke="#15130f"/><text text-anchor="middle" y="5" fill="'+(down?'white':'#15130f')+'">'+h.esc(name)+'</text></g>';
      });
      return h.metric('Affected consumers',affected.length)+
        '<svg viewBox="0 0 415 205" class="rg-graph" role="img" aria-label="Dependencies during the '+h.esc(v.down)+' outage"><defs><marker id="dep-tip" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#191713"/></marker></defs>'+paths.join('')+nodes.join('')+'</svg>'+
        h.rows([['Offline',v.down],['Affected',affected.join(' · ')||'None'],['Still available',all.filter(n=>!blocked.has(n)).join(' · ')||'None']])+h.note('Each arrow points to a required service. Orange marks the services that depend on the outage.');
    }
    return chips(h,'down',all,v.down)+(all.includes(v.down)?
      h.metric('Affected consumers',affected.length)+h.note(affected.length?affected.join(' · '):'No consumer depends on this service.')+stack(data.map(([a,b])=>card(h,a+' → '+b,blocked.has(b)?'Dependency unavailable':blocked.has(a)?'Consumer affected':'No impact found',blocked.has(b))).join(''))+
      h.note('Simulation assumes all links are required and there are no fallbacks. Confirm behavior with system owners.'):h.note('Choose a service in the map.'));
  },test:test('down','Index','Website · API · Mobile · Search')
 },
 '19': {
  title:'Issue replay',action:'Inspect failure',
  help:'Compare recorded results with expectations. Select a mismatch to inspect its evidence.',
  fields:[memo('events','Step | expected | observed','Add 2 seats | 2 | 2\nRemove 1 seat | 1 | 3\nClear basket | 0 | 0'),number('index','Step to inspect',2,1,100),memo('code','JavaScript for isolated runtime testing','function removeSeats(count, n) { return count + n; }',3),memo('tests','Assertions · one per line','removeSeats(2,1) === 1\nremoveSeats(3,0) === 3',3)],
  validate(v){
    const issue=check(v.events,3);if(issue)return issue;
    if(v.index>records(v.events).length)return 'Choose a recorded step.';
    if(!lines(v.tests).length||lines(v.tests).length>30)return 'Provide 1–30 assertions.';
  },
  inputs:v=>({code:v.code,assertions:lines(v.tests)}),
  render(v,h){
    const events=records(v.events),[name,expect,actual]=events[v.index-1],errors=events.filter(([,x,y])=>x!==y);
    return title(h,errors.length+' recorded mismatches')+'<div class="rg-chips">'+events.map(([step,x,y],i)=>h.button((x===y?'✓ ':'≠ ')+step,'index',i+1,i+1===v.index)).join('')+'</div>'+
      title(h,name)+'<div class="rg-pair">'+card(h,'Expected',expect)+card(h,'Observed',actual,actual!==expect)+'</div>'+
      title(h,'Runtime assertions')+code(h,v.tests)+h.note('No JavaScript runs in this preview. The comparison uses entered observations only.');
  },test:test('events','Start | 0 | 0\nFinish | 1 | 1','0 recorded mismatches')
 }
};
export default tools;
