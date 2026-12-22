// Local editors for the design, orchestration, analysis and operations skills.
// No calls are made when editing. inputs() translates reviewed drafts into native requests.
const field=(key,label,value,type='text',props={})=>({key,label,value,type,...props});
const area=(key,label,value,rows=4)=>field(key,label,value,'textarea',{rows});
const pick=(key,label,options,value=options[0])=>field(key,label,value,'select',{options});
const num=(key,label,value,min=0,max=1000000,step=1)=>field(key,label,value,'number',{min,max,step});
const flag=(key,label,value=false)=>field(key,label,value,'checkbox');
const check=(key,value,includes)=>({key,value,includes});
const lines=s=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const cells=s=>lines(s).map(line=>line.split('|').map(x=>x.trim()));
const shape=(s,n,min=1,max=100)=>{
 const data=cells(s);
 if(data.length<min||data.length>max)return 'Enter '+min+' to '+max+' rows.';
 const i=data.findIndex(r=>r.length!==n||r.some(x=>!x));
 if(i>=0)return 'Row '+(i+1)+' needs '+n+' nonempty columns'+(n>1?' separated by |.':'.');
};
const decimal=x=>/^\d+(?:\.\d+)?$/.test(x)&&Number(x)<=1e9;
const total=a=>a.reduce((s,t)=>s+t,0);
const fmt=x=>String(Number(x.toFixed(2)));
const pct=(n,d)=>d?fmt(100*n/d)+'%':'No base';
const controls=(h,v,k,options)=>'<div class="pcT-options">'+options.map(x=>h.button(x,k,x,v[k]===x)).join('')+'</div>';
const svg=(label,content,height=220)=>'<svg class="pcT-svg" role="img" aria-label="'+label+'" viewBox="0 0 360 '+height+'">'+content+'</svg>';
const stroke=(x,y,x2,y2,style='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="currentColor" '+style+'/>';
const caption=(x,y,text)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'">'+text+'</text>';
const schedule=['Customer discovery','PRD','Roadmap','Experiment plan'];
const routing={'Customer discovery':'01','PRD':'10','Roadmap':'12','Experiment plan':'14','Research brief':'02','Evidence map':'05','Priorities':'13'};
const instruction=title=>'Prepare a '+title+' using only supplied evidence. Label assumptions and gaps.';
const verdicts=['Passed','Pending','Failed'];
const releaseChecks=['Acceptance tests','Rollback rehearsal','Owner review'];
const layout=['One column','Two columns'];
const states=['Start','Review','Confirmed','Conflict'];
const events=['Open page','Read list','Select item','Save file'];
const requiredBefore=[null,...events.slice(0,3)];
const chainKeys=['first','second','third','fourth'];
const chainOptions=Object.keys(routing);
const sequence=v=>chainKeys.map(k=>v[k]).filter(x=>x!=='End');
const actions=['Read','Edit','Publish'];
const aggregate=['Sum','Mean','Count','Highest'];
const sqlName={'Sum':'SUM','Mean':'AVG','Count':'COUNT','Highest':'MAX'};
const sql=v=>'SELECT category, '+sqlName[v.operation]+'(units) AS result FROM data WHERE units >= '+v.minimum+' GROUP BY category ORDER BY category';
const dataRows=v=>cells(v.rows).map(([category,units])=>({category,units:Number(units)}));
const numbersValid=(s,min=1,max=50)=>shape(s,2,min,max)||(cells(s).some(r=>!decimal(r[1]))?'Use nonnegative numbers up to one billion.':null);
const periods=['All periods','Last 3','Last 6'];
const dashboard=v=>cells(v.rows).map(([label,value])=>({label,value:Number(value)})).slice(v.window==='All periods'?0:v.window==='Last 3'?-3:-6);
const stages=v=>cells(v.funnel).map(([stage,count])=>({stage,count:Number(count)}));
const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
const observed=v=>cells(v.replies).map(([id,expectedEquals,answer])=>({id,answer,expectedEquals}));
const series=v=>v.values.trim().split(/[\s,]+/);
const draftInvoice=v=>({customer:'Fictional Example Co.',currency:'USD',number:'DEMO-001',tax_rate:v.rate/100,
 items:[{description:'Printed programs',quantity:v.programs,unit_price:4},{description:'Posters',quantity:v.posters,unit_price:12}],events:[]});
const tickets=v=>cells(v.queue).map(([incident,owner,age],i)=>({incident,owner:i+1===v.index?v.assignee:owner,age_hours:Number(age),status:Number(age)>=v.limit?'Overdue':'Open'}));
const staffing=v=>cells(v.plan).map(([team,available,planned])=>({team,available:Number(available),planned:Number(planned)}));
// Geometry stays local. Export paths are object URLs and expire on the next edit.
function offerDownload(root,name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}));
 const link=document.createElement('a');link.href=url;link.download=name;
 link.textContent='Download '+name+' ↓';link.className='pcT-download';
 root.append(link);
 return ()=>URL.revokeObjectURL(url);
}
function solidSTL(v){
 const vertices=Array.from({length:8},(_,i)=>[i&1?v.width:0,i&2?v.height:0,i&4?v.depth:0]);
 // Each face is ordered counterclockwise when looking from outside the box.
 const faces=[['0 0 -1',0,2,3,1],['0 0 1',4,5,7,6],['-1 0 0',0,4,6,2],
  ['1 0 0',1,3,7,5],['0 -1 0',0,1,5,4],['0 1 0',2,6,7,3]];
 const out=['solid rectangular_part_mm'];
 for(const [normal,a,b,c,d] of faces){
  for(const triangle of [[a,b,c],[a,c,d]]){
   out.push('facet normal '+normal,'outer loop',...triangle.map(j=>'vertex '+vertices[j].join(' ')),'endloop','endfacet');
  }
 }
 return out.concat('endsolid rectangular_part_mm').join('\n');
}
const tools={
 '20':{
  title:'Release gate',action:'Review release',help:'Record the checks for a release candidate and keep a fallback ready.',
  fields:[field('version','Candidate','Scanner 2.4'),field('rollback','Fallback','Restore 2.3 and run a scan'),...releaseChecks.map((name,i)=>pick('gate'+i,name,verdicts,i===2?'Pending':'Passed'))],
  render(v,h){
   const rows=releaseChecks.map((x,i)=>[x,v['gate'+i]]),open=rows.filter(r=>r[1]!=='Passed');
   return h.metric(v.version,open.length?'Hold release':'Ready for review')+
   '<div class="pcT-gates">'+rows.map(([title,state],i)=>'<div class="'+(state==='Passed'?'done':'waiting')+'"><b>'+title+'</b><span>'+state+'</span>'+h.button(state==='Passed'?'Reopen':'Mark passed','gate'+i,state==='Passed'?'Pending':'Passed',false)+'</div>').join('')+'</div>'+
   h.rows([['Next',open.length?'Resolve '+open[0][0]:'Confirm scope with the release owner'],['Rollback',v.rollback]])+
   h.note('Based on recorded statuses. This does not run tests or deploy software.');
  },test:check('gate2','Passed','Ready for review')
 },
 '21':{
  title:'Form wireframe',action:'Review layout',help:'Sketch a form. Switch to a phone view to check field order.',
  fields:[field('headline','Screen title','Schedule a pickup'),area('labels','Field labels · one per line','Full name\nPhone\nPickup address\nCollection date'),pick('layout','Desktop layout',layout,layout[1]),pick('device','Preview',['Desktop','Phone']),field('submit','Action label','Book pickup')],
  validate:v=>shape(v.labels,1,1,12),
  render(v,h){
   const two=v.device==='Desktop'&&v.layout===layout[1], labels=lines(v.labels);
   return controls(h,v,'device',['Desktop','Phone'])+'<div class="pcT-frame '+(v.device==='Phone'?'phone':'')+'"><b>'+h.esc(v.headline)+'</b><div class="pcT-fields '+(two?'two':'')+'">'+labels.map((s,i)=>'<div><small>'+(i+1)+'</small> '+h.esc(s)+'<span></span></div>').join('')+'</div><strong>'+h.esc(v.submit)+'</strong></div>'+
   h.note((two?'Two columns':'Single column')+' · Concept only. Numbers show reading order.');
  },test:check('device','Phone','Single column')
 },
 '22':{
  title:'Booking prototype',action:'Inspect flow',help:'Walk through a reservation and reproduce a conflict before confirmation.',
  fields:[field('subject','Resource','Indoor court 2'),field('slot','Time','Friday at 6 pm'),flag('occupied','Another booking exists'),pick('state','Inspect screen',states)],
  render(v,h){
   const state=v.occupied&&v.state==='Confirmed'?'Conflict':v.state;
   const [title,next,label]={Start:['Choose a time','Review','Review slot'],Review:['Confirm this slot',v.occupied?'Conflict':'Confirmed','Simulate booking'],Conflict:['Already reserved','Start','Choose another time'],Confirmed:['Reservation confirmed','Start','Start over']}[state];
   return '<div class="pcT-frame phone"><small>SCREEN 0'+(states.indexOf(state)+1)+'</small><h3>'+title+'</h3><p>'+h.esc(v.subject)+'</p><p>'+h.esc(v.slot)+'</p>'+h.button(label,'state',next,false)+'</div>'+h.flow(['Start','Review',v.occupied?'Conflict':'Confirmed'])+h.note('Interactive prototype. No booking is sent.');
  },test:check('state','Review','Confirm this slot')
 },
 '23':{
  title:'Sequence diagram',action:'Trace messages',help:'Describe calls as sender | recipient | message. Repeat the last request to model a retry.',
  fields:[area('messages','Messages','App | API | Request access\nAPI | Gate | Check permit\nGate | API | Approved\nAPI | App | Admit guest',5),flag('retry','Repeat the last message')],
  validate(v){
   const data=cells(v.messages);
   return shape(v.messages,3,1,10)||(data.some(([a,b])=>a===b)?'Use different senders and recipients.':new Set(data.flatMap(r=>r.slice(0,2))).size>5?'Use at most five actors.':null);
  },
  render(v,h){
   const rows=cells(v.messages),actors=[...new Set(rows.flatMap(r=>r.slice(0,2)))];
   if(v.retry){const [a,b,c]=rows.at(-1);rows.push([a,b,c+' (retry)']);}
   const x=a=>38+284*actors.indexOf(a)/(actors.length-1),height=48+rows.length*36;
   const lanes=actors.map(a=>caption(x(a),21,h.esc(a.length>7?a.slice(0,6)+'…':a))+stroke(x(a),29,x(a),height-8,'stroke-dasharray="4 4"')).join('');
   const arrows=rows.map(([a,b],i)=>{const y=51+i*36,s=x(a),t=x(b),u=t-Math.sign(t-s)*8;
    return stroke(s,y,t,y,'stroke-width="2"')+stroke(u,y-5,t,y)+stroke(u,y+5,t,y)+caption((s+t)/2,y-5,i+1);
   }).join('');
   return svg('Proposed sequence. Message key below.',lanes+arrows,height)+h.table(['#','Direction','Message'],rows.map(([a,b,c],i)=>[i+1,a+' → '+b,c]))+h.note('Proposed message flow. Verify it against traces.');
  },
  mount(root){
   const figure=root.querySelector('.pcT-svg').cloneNode(true);
   figure.setAttribute('xmlns','http://www.w3.org/2000/svg');
   figure.setAttribute('font-family','monospace');
   figure.setAttribute('font-size','13');
   let y=figure.viewBox.baseVal.height;
   for(const row of root.querySelectorAll('tbody tr')){
    const label=Array.from(row.cells,c=>c.textContent).join(' · ');
    for(const part of label.match(/.{1,39}/gu)||[]){
     const text=document.createElementNS(figure.namespaceURI,'text');
     text.setAttribute('x','8');text.setAttribute('y',y+=19);text.textContent=part;figure.append(text);
    }
    y+=6;
   }
   figure.setAttribute('viewBox','0 0 360 '+(y+10));
   return offerDownload(root,'sequence.svg',new XMLSerializer().serializeToString(figure),'image/svg+xml');
  },test:check('retry',true,'(retry)')
 },
 '24':{
  title:'Solid inspector',action:'Build a rectangular box STL',help:'Inspect a box and download the STL. Import at millimeter scale in your CAD tool.',
  fields:[num('width','Width (mm)',840,1,10000),num('height','Height (mm)',42,1,10000),num('depth','Depth (mm)',320,1,10000),num('opening','Available width (mm)',900,1,10000),pick('view','View',['Perspective','Front'])],
  mount:(root,v)=>offerDownload(root,'box-mm.stl',solidSTL(v),'model/stl'),
  inputs:({width,height,depth})=>({width,height,depth}),
  render(v,h){
   const d=v.view==='Front'?0:v.depth*.42,scale=Math.min(284/(Math.max(v.width,v.opening)+d),146/(v.height+d)),
    w=v.width*scale,y=v.height*scale,z=d*scale,left=(360-Math.max(w,v.opening*scale)-z)/2,top=(206-y+z)/2,
    gap=v.opening-v.width;
   const body='<g transform="translate('+left+' '+top+')" stroke="currentColor" stroke-linejoin="round">'+
    '<path fill="#ffb688" d="M0 0h'+w+'v'+y+'H0Z"/>'+
    '<path fill="#ffe8d6" d="M0 0l'+z+' '+(-z)+'h'+w+'l'+(-z)+' '+z+'Z"/>'+
    '<path fill="var(--accent)" d="M'+w+' 0l'+z+' '+(-z)+'v'+y+'l'+(-z)+' '+z+'Z"/></g>';
   const edge=left+v.opening*scale;
   const guides=stroke(left,21,edge,21)+stroke(left,17,left,181,'stroke-dasharray="3 4"')+stroke(edge,17,edge,181,'stroke-dasharray="3 4"')+caption(180,14,'Opening · '+v.opening+' mm');
   return controls(h,v,'view',['Perspective','Front'])+svg('Scaled box projection',body+guides+caption(180,203,v.width+' × '+v.height+' × '+v.depth+' mm'))+
    h.metric('Horizontal fit',gap===0?'Exact fit':Math.abs(gap)+' mm '+(gap>0?'clearance':'too wide'))+
    h.rows([['Volume',fmt(v.width*v.height*v.depth/1000)+' cm³'],['Opening',v.opening+' mm']])+h.note('Nominal dimensions only. Check tolerances before fabrication.');
  },test:check('width',940,'40 mm too wide')
 },
 '25':{
  title:'Agent handoffs',action:'Plan dependencies',help:'Assign a role per step. Enter task | owner | prerequisite number, using 0 for a starting task.',
  fields:[field('goal','Deliverable','Event brief'),area('tasks','Dependency list','Gather RSVPs | Research | 0\nCheck capacity | Planner | 1\nCompare venues | Planner | 1\nReview shortlist | Reviewer | 3',6),num('focus','Inspect task number',2,1,15)],
  validate(v){
   const rows=cells(v.tasks);
   return shape(v.tasks,3,1,15)||(rows.some((r,i)=>!/^\d+$/.test(r[2])||Number(r[2])>i)?'Dependencies must refer to an earlier step or 0.':v.focus>rows.length?'Select an existing task number.':null);
  },
  render(v,h){
   const rows=cells(v.tasks),[task,owner,dependency]=rows[v.focus-1],route=[];
   for(let n=v.focus;n>0;n=Number(rows[n-1][2]))route.unshift(rows[n-1][0]);
   return h.metric('Deliverable',v.goal)+h.table(['Task','Owner','After'],rows.map(([t,o,p],i)=>[(i+1)+'. '+t,o,Number(p)||'Start']))+
   '<div class="pcT-options">'+rows.map((r,i)=>h.button('Task '+(i+1),'focus',i+1,i+1===v.focus)).join('')+'</div>'+h.flow(route)+h.rows([['Brief for '+owner,task],['Input',Number(dependency)?rows[Number(dependency)-1][0]:'Initial context'],['Handoff',rows.filter(r=>Number(r[2])===v.focus).map(r=>r[1]).join(', ')||'Final review']])+h.note('Plan only. No tools or delegated permissions are granted.');
  },test:check('focus',4,'Brief for Reviewer')
 },
 '26':{
  title:'Routine planner',action:'Draft routine',help:'Preview the next three runs relative to activation. A separate review is required before scheduling.',
  fields:[field('owner','Owner','Product lead'),pick('target','Target skill',schedule),area('task','Task','Review new customer complaints and prioritize the recurring problems.'),area('evidence','Evidence for each run','P1 stopped because weights were required. P2 could not switch to a bodyweight routine.',3),num('hours','Repeat every (hours)',24,1,336)],
  validate:v=>v.task.trim().length<8?'Describe the task in at least eight characters.':null,
  inputs:v=>({routine:{capabilityId:routing[v.target],interval_seconds:v.hours*3600,task:v.task,context:v.evidence}}),
  render(v,h){
   return h.metric('Draft · '+v.target,'Every '+v.hours+' h')+h.flow([1,2,3].map(i=>'+'+(i*v.hours)+' h'))+
    h.rows([['Owner',v.owner],['Task',v.task],['Runtime cap','10 runs while the local service stays online']])+h.note('No schedule has been activated.');
  },test:check('hours',8,'+16 h')
 },
 '27':{
  title:'Browser step planner',action:'Validate steps',help:'Arrange a read-only retrieval plan. Enter one supported step per line.',
  fields:[field('scope','Authorized area','Public documentation'),area('steps','Open page / Read list / Select item / Save file',events.join('\n'),5),field('expected','Expected artifact','Release notes PDF')],
  validate:v=>shape(v.steps,1,1,12),
  render(v,h){
   const seen=new Set();
   const plan=lines(v.steps).map((step,i)=>{
    const n=events.indexOf(step),req=requiredBefore[n];
    const issue=n<0?'Review unsupported step':req&&!seen.has(req)?'Missing '+req:'Ready';
    if(n>=0)for(const later of events.slice(n+1))seen.delete(later);
    if(issue==='Ready')seen.add(step);
    return [i+1,step,issue];
   });
   const blocks=plan.filter(r=>r[2]!=='Ready').length;
   return h.metric(v.scope,blocks?'Fix '+blocks+(blocks===1?' step':' steps'):seen.has('Save file')?'Plan complete':'Add a save step')+
    h.table(['#','Step','Prerequisite'],plan)+
    '<div class="pcT-options">'+lines(v.steps).slice(1).map((s,i)=>{
     const next=lines(v.steps);[next[i],next[i+1]]=[next[i+1],next[i]];
     return h.button('Move '+(i+2)+' up','steps',next.join('\n'),false);
    }).join('')+'</div>'+h.rows([['Expected',v.expected]])+h.note('Planning only. No network access, browser session or file download.');
  },test:check('steps','Open page\nSave file','Missing Select item')
 },
 '28':{
  title:'Workflow chain',action:'Review handoffs',help:'Connect two to four read-only briefs. The next step receives evidence from the previous one.',
  fields:[area('brief','Source context','Three interviewees lost their place switching devices. Two asked to save progress.'),...chainKeys.map((k,i)=>pick(k,'Step '+(i+1),i<2?chainOptions:['End',...chainOptions],['Customer discovery','PRD','Roadmap','End'][i]))],
  validate:v=>v.third==='End'&&v.fourth!=='End'?'Finish the third step before adding a fourth.':new Set(sequence(v)).size!==sequence(v).length?'Choose a different skill for each step.':null,
  inputs:v=>({chain:sequence(v).map((title,i)=>({capabilityId:routing[title],task:instruction(title),context:i===0?v.brief:''}))}),
  render(v,h){
   const chain=sequence(v);
   return h.metric('Read-only chain',chain.length+' steps')+h.flow(chain)+
   h.table(['Skill','Needs','Produces'],chain.map((title,i)=>[routing[title],chain[i-1]||'Source context',title]))+
   h.note('Each result must complete with evidence. An incomplete handoff stops the chain.');
  },test:check('third','End','2 steps')
 },
 '29':{
  title:'Permission matrix',action:'Inspect scope',help:'Model least privilege. Reviewers can propose edits. Publishing always requires separate approval.',
  fields:[field('resource','Resource','Team calendar'),pick('role','Role',['Viewer','Reviewer','Owner']),flag('restricted','Restricted material'),pick('action','Inspect action',actions)],
  inputs:v=>({actions:actions.map((name,i)=>({resource:v.resource,role:v.role,restricted:v.restricted,...[ {method:'GET'},{method:'PATCH'},{type:'publish'} ][i]}))}),
  render(v,h){
   const deny=v.restricted&&v.role!=='Owner';
   const results=[deny?'Blocked':'In scope',deny||v.role==='Viewer'?'Blocked':'Review required',v.role==='Owner'?'Release approval':'Blocked'];
   return h.metric(v.role+' · '+v.resource,v.action+' · '+results[actions.indexOf(v.action)])+
   controls(h,v,'action',actions)+h.table(['Action','Draft rule'],actions.map((a,i)=>[a,results[i]]))+
   h.note('Policy sketch only. The runtime checks action type separately. Server-side rules must enforce roles.');
  },test:check('restricted',true,'Read · Blocked')
 },
 '30':{
  title:'Query builder',action:'Group rows',help:'Build a read-only query for two columns. The preview computes the grouping locally.',
  fields:[area('rows','Category | units','Kitchen | 4\nHome | 9\nKitchen | 7\nOffice | 3\nHome | 2',6),pick('operation','Aggregate',aggregate),num('minimum','Minimum units per row',0,0,1e9,.01)],
  validate:v=>numbersValid(v.rows,1,100),
  inputs:v=>({rows:dataRows(v),query:sql(v)}),
  render(v,h){
   const groups=new Map();
   for(const {category,units} of dataRows(v)){
    if(units<v.minimum)continue;
    if(!groups.has(category))groups.set(category,[]);
    groups.get(category).push(units);
   }
   const result=[...groups.keys()].sort().map(category=>{
    const a=groups.get(category);
    return [category,fmt({Sum:total(a),Mean:total(a)/a.length,Count:a.length,Highest:Math.max(...a)}[v.operation])];
   });
   return '<pre class="pcT-code">'+h.esc(sql(v))+'</pre>'+h.metric('After filtering',result.length+(result.length===1?' group':' groups'))+
    (result.length?h.table(['Category',v.operation],result):h.note('No rows match the minimum. Lower the threshold.'))+
    h.note('Local calculation. The preview rounds to two decimals.');
  },test:check('minimum',7,'2 groups')
 },
 '31':{
  title:'Trend dashboard',action:'Compare periods',help:'Use one measure per line in chronological order. Filter the chart and inspect the change.',
  fields:[field('metric','Metric','Active learners'),area('rows','Period | value','Mon | 42\nTue | 31\nWed | 48\nThu | 64\nFri | 55\nSat | 80\nSun | 72',7),pick('window','Date range',periods)],
  validate:v=>numbersValid(v.rows,2,52),
  inputs:v=>({rows:dashboard(v),value_column:'value'}),
  render(v,h){
   const data=dashboard(v),values=data.map(r=>r.value),last=values.at(-1),prev=values.at(-2),sum=total(values),max=Math.max(...values)||1;
   const coords=values.map((x,i)=>[22+316*i/(values.length-1),144-112*x/max]);
   const plot=[32,88,144].map(y=>stroke(20,y,340,y,'opacity=".2" stroke-dasharray="4 4"')).join('')+
    '<polyline fill="none" stroke="var(--accent)" stroke-width="3" points="'+coords.map(c=>c.join(',')).join(' ')+'"/>'+
    coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--ink)"><title>'+h.esc(data[i].label)+': '+values[i]+'</title></circle>').join('');
   return controls(h,v,'window',periods)+h.metric(v.metric+' · '+data.at(-1).label,fmt(last))+
    svg('Trend over selected periods',plot,160)+
    h.rows([['Previous',data.at(-2).label+' · '+fmt(prev)],['Change',prev?pct(last-prev,prev):'No previous base'],['Mean across '+values.length,fmt(sum/values.length)]])+
    h.table(['Period',v.metric],data.map(r=>[r.label,r.value]));
  },test:check('window','Last 3','Mean across 3')
 },
 '32':{
  title:'Funnel explorer',action:'Find drop-offs',help:'Use a single cohort. Enter stages in order and compare step conversion with overall retention.',
  fields:[field('cohort','Cohort','New learners · week 1'),area('funnel','Stage | people','Signed up | 1000\nStarted | 800\nReviewed | 400\nReturned | 320',6),pick('base','Compare with',['Previous stage','First stage'])],
  validate(v){
   const error=numbersValid(v.funnel,2,12);if(error)return error;
   const data=stages(v);
   if(!data[0].count)return 'The first stage needs a positive count.';
   if(data.some((d,i)=>!Number.isInteger(d.count)||(i&&d.count>data[i-1].count)))return 'Use whole counts that never increase as the cohort narrows.';
  },
  inputs:v=>({rows:stages(v),value_column:'count'}),
  render(v,h){
   const a=stages(v),base=a[0].count,losses=a.slice(1).map((s,i)=>a[i].count-s.count),largest=Math.max(...losses),i=losses.indexOf(largest);
   return h.metric(v.cohort,pct(a.at(-1).count,base)+' retained')+
    '<div class="pcT-funnel">'+a.map((s,j)=>'<div><b>'+h.esc(s.stage)+'</b><span>'+s.count+' · '+pct(s.count,v.base==='First stage'||!j?base:a[j-1].count)+'</span><i style="width:'+100*s.count/base+'%"></i></div>').join('')+'</div>'+
    h.note(largest?'Largest step loss · '+a[i].stage+' → '+a[i+1].stage+' · '+largest+' people.':'No loss across these stages.')+
    h.note('Counts alone cannot establish why people left.');
  },test:check('base','First stage','40%')
 },
 '33':{
  title:'Reply grader',action:'Grade replies',help:'Compare observed replies against reference answers. Enter case ID | expected | observed.',
  fields:[area('replies','One case per row','city | Pune | pune\ncount | 4 | 5\nstatus | ready | Ready',6),field('revision','Model or revision','Draft A'),flag('failures','Show mismatches only')],
  validate(v){
   const error=shape(v.replies,3,1,100);if(error)return error;
   const ids=observed(v).map(x=>x.id);
   if(new Set(ids).size!==ids.length)return 'Each example needs a unique ID.';
  },
  inputs:v=>({cases:observed(v)}),
  render(v,h,practice){
   const a=observed(v).map(c=>({...c,pass:normalize(c.answer)===normalize(c.expectedEquals)}));
   const count=a.filter(c=>c.pass).length,shown=a.filter(c=>!v.failures||!c.pass);
   if(practice)return '<div class="proof-line"><strong>Shop note</strong><p>“Pune · Four boxes are ready.”</p></div>'+h.metric(v.revision,count+' / '+a.length+' passed')+
    '<div class="case-list">'+a.map((item,i)=>`<div class="grade-case" ${v.failures&&item.pass?'hidden':''}>
     <label for="reply-${i}">${h.esc(item.id)} <small>Expected “${h.esc(item.expectedEquals)}”</small></label>
     <input id="reply-${i}" maxlength="64" data-reply="${i}" value="${h.esc(item.answer)}">
     <b class="${item.pass?'pass':'fail'}">${item.pass?'✓ Pass':'× Mismatch'}</b></div>`).join('')+'</div>'+
    (shown.length?h.note('Edit a reply to grade it against the expected answer. Only these three examples contribute to the score.'):h.note('No mismatches. Select All cases to edit a reply.'));
   return h.metric(v.revision,count+' / '+a.length+' passed')+
    (shown.length?h.table(['Case','Expected','Observed','Result'],shown.map(c=>[c.id,c.expectedEquals,c.answer,c.pass?'Pass':'Mismatch'])):h.note('No mismatches.'))+
    h.note('Exact text after Unicode, whitespace and case normalization. Scores cover only the supplied replies.');
  },test:check('replies','addition | 4 | 4','1 / 1 passed')
 },
 '34':{
  title:'Scenario forecast',action:'Model scenarios',help:'Enter three or more evenly spaced observations. Compare the fitted trend with optimistic and cautious assumptions.',
  fields:[area('values','Values · oldest first','120, 144, 135, 156, 168, 180',3),field('units','Measure','Weekly visits'),field('horizon','Future periods',3,'range',{min:1,max:8,step:1})],
  validate(v){
   if(!/^\s*\d+(?:\.\d+)?(?:(?:\s*,\s*|\s+)\d+(?:\.\d+)?)*\s*$/.test(v.values))return 'Separate nonnegative numbers with commas or spaces.';
   const a=series(v);
   if(a.length<3||a.length>60||a.some(x=>!decimal(x)))return 'Use 3 to 60 observations up to one billion each.';
  },
  inputs:v=>({rows:series(v).map((n,i)=>({period:i+1,value:Number(n)})),value_column:'value'}),
  render(v,h){
   const a=series(v).map(Number),n=a.length,m=(n-1)/2,avg=total(a)/n;
   const slope=total(a.map((y,i)=>(i-m)*(y-avg)))/total(a.map((_,i)=>(i-m)**2));
   const projection=Array.from({length:v.horizon},(_,i)=>avg+(n+i-m)*slope);
   const bounds=projection.map(x=>[x-Math.abs(x)*.15,x,x+Math.abs(x)*.15]);
   const lo=Math.min(...a,...bounds.flat(),0),hi=Math.max(...a,...bounds.flat(),1);
   const coord=(i,y)=>[16+328*i/(n+v.horizon-1),148-126*(y-lo)/(hi-lo)];
   const curve=(a,start)=>a.map((y,i)=>coord(i+start,y).join(',')).join(' ');
   const plot=stroke(16,148,344,148)+
    '<polygon fill="#ffd5bb" points="'+curve([a.at(-1),...bounds.map(b=>b[0])],n-1)+' '+bounds.map((b,i)=>coord(n+i,b[2]).join(',')).reverse().join(' ')+'"/>'+
    '<polyline fill="none" stroke="currentColor" stroke-width="3" points="'+curve(a,0)+'"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 4" points="'+curve([a.at(-1),...projection],n-1)+'"/>';
   return h.metric(v.units+' · next period',fmt(projection[0]))+svg('Observed series and dashed projected trend',plot,164)+
    h.table(['Period','Low','Base','High'],bounds.map((b,i)=>['T+'+(i+1),...b.map(fmt)]))+
    h.note('Linear trend · '+fmt(slope)+' per period. The shaded ±15% range is a scenario assumption, not a confidence interval.'+(projection.some(x=>x<0)?' Negative projections require review.':''));
  },test:check('horizon',6,'T+6')
 },
 '35':{
  title:'Fictional invoice',action:'Check line items',help:'Model a fictional print order. Only sample quantities and an illustrative tax rate are editable.',
  fields:[num('programs','Printed programs · $4 each',10,1,1000),num('posters','Posters · $12 each',3,1,1000),num('rate','Example tax (%)',5,0,100,.01)],
  inputs:draftInvoice,
  render(v,h){
   const invoice=draftInvoice(v),lines=invoice.items.map(r=>[r.description,r.quantity,'$'+r.unit_price,'$'+r.unit_price*r.quantity]);
   const base=total(invoice.items.map(r=>r.quantity*r.unit_price)),tax=Math.round(base*invoice.tax_rate*100)/100;
   return '<div class="pcT-invoice"><small>DEMO-001 · DRAFT</small><h3>Fictional Example Co.</h3>'+
    h.table(['Item','Qty','Rate','Line'],lines)+h.rows([['Subtotal','$'+base.toFixed(2)],['Sample tax','$'+tax.toFixed(2)]])+
    h.metric('Draft total · USD','$'+(base+tax).toFixed(2))+'</div>'+h.note('Illustration only. Nothing has been issued or sent.');
  },test:check('rate',10,'$83.60')
 },
 '36':{
  title:'Contribution model',action:'Compare margins',help:'Compare unit price with variable costs. Estimate the order count needed to cover fixed costs in one period.',
  fields:[num('price','Price per unit',500,0,1e6,.01),num('cost','Direct cost per unit',300,0,1e6,.01),num('delivery','Fulfillment per unit',50,0,1e6,.01),num('fixed','Fixed costs per period',15000,0,1e6,.01),num('quantity','Expected units',120,1)],
  inputs:v=>({rows:[{revenue:v.price,cost:v.cost+v.delivery}],value_column:'revenue'}),
  render(v,h){
   const cost=Math.round((v.cost+v.delivery)*100),contribution=Math.round(v.price*100)-cost,net=contribution*v.quantity-Math.round(v.fixed*100);
   const target=contribution>0?Math.ceil(Math.round(v.fixed*100)/contribution):'No positive contribution';
   return h.metric('Contribution per unit',(contribution/100).toFixed(2))+
    h.rows([['Margin',pct(contribution,100*v.price)],['Break-even units',target],['After fixed costs',(net/100).toFixed(2)]])+
    h.table(['Volume','Contribution','After fixed'],[.8,1,1.2].map(f=>{const q=Math.round(v.quantity*f);return [q,fmt(q*contribution/100),fmt(q*contribution/100-v.fixed)];}))+
    h.note('Assumes constant variable costs in one currency. Add any missing costs before relying on the estimate.');
  },test:check('delivery',125,'75.00')
 },
 '37':{
  title:'Incident desk',action:'Review assignments',help:'Reassign one ticket and review workload against a target resolution time.',
  fields:[area('queue','Incident | owner | age in hours','Leak | Dev | 9\nFan | Dev | 2\nLock | Tara | 4',5),num('index','Ticket number',1,1,50),field('assignee','New owner','Sam'),num('limit','Time limit (hours)',8,1,720)],
  validate(v){
   const issue=shape(v.queue,3,1,50);if(issue)return issue;
   const a=cells(v.queue);
   if(a.some(r=>!decimal(r[2])))return 'Enter a nonnegative age in hours.';
   if(v.index>a.length)return 'Select an existing ticket number.';
  },
  inputs:v=>({rows:tickets(v)}),
  render(v,h){
   const rows=tickets(v),owners=[...new Set(rows.map(r=>r.owner))];
   return h.metric('Proposed queue',rows.filter(r=>r.status==='Overdue').length+' overdue')+
    h.bars(owners.map(owner=>[owner,rows.filter(r=>r.owner===owner).length]))+
    h.table(['Ticket','Owner','Age','State'],rows.map((r,i)=>[(i+1)+'. '+r.incident,r.owner,r.age_hours+' h',r.status]))+
    h.note('Local reassignment preview. No incident system was changed.');
  },test:check('limit',3,'2 overdue')
 },
 '38':{
  title:'Capacity planner',action:'Check staffing',help:'Enter team | available hours | planned hours. Reserve capacity for interruptions before checking coverage.',
  fields:[area('plan','Hours per team','Engineering | 60 | 54\nDesign | 20 | 14\nSupport | 24 | 16',5),field('buffer','Reserve (%)',10,'range',{min:0,max:50,step:5})],
  validate(v){
   const issue=shape(v.plan,3,1,30);if(issue)return issue;
   const names=cells(v.plan).map(r=>normalize(r[0]));if(new Set(names).size!==names.length)return 'Combine each team into a single row.';
   if(cells(v.plan).some(([,a,p])=>!decimal(a)||!decimal(p)))return 'Use nonnegative available and planned hours.';
  },
  inputs:v=>({rows:staffing(v).map(r=>({...r,reserved:r.available*v.buffer/100}))}),
  render(v,h){
   const teams=staffing(v).map(r=>({...r,usable:r.available*(100-v.buffer)/100}));
   const scales=teams.map(r=>Math.max(r.planned,r.available,1)),over=teams.filter(r=>r.planned>r.usable);
   return h.metric('Teams over capacity',over.length+' of '+teams.length)+
    teams.map((r,i)=>'<div class="pcT-load"><b>'+h.esc(r.team)+'</b><span>'+fmt(Math.abs(r.usable-r.planned))+' h '+(r.usable<r.planned?'short':'free')+'</span><div><i style="width:'+100*r.planned/scales[i]+'%"></i><em style="left:'+100*r.usable/scales[i]+'%"></em></div></div>').join('')+
    h.table(['Team','Available','Usable','Planned'],teams.map(r=>[r.team,r.available,fmt(r.usable),r.planned]))+
    h.note('The line shows usable hours after the reserve. Estimates require confirmation from each team.');
  },test:check('buffer',25,'9 h short')
 }
};
export default tools;
