(()=>{
// One exercise per attempt, including the embedded example. Use only control
// identities. A choice, its index and any entered text stay in the editor.
function observePrismEditor(doc,emit,eligible) {
  let active=false;
  const exit=()=>{
    if(active)emit('prism_activity_exit','practice',1);
    active=false;
  };
  function interaction(e) {
    if (!eligible()) { active=false;return; }
    if (e.target.closest('#restart,#practice,#return-draft')) return exit();
    if (e.target.closest('#activity-controls button,#activity-controls input,#fields input,#fields textarea,#fields select')) {
      if (!active) emit('prism_exercise_start','practice',1);
      active=true;
    } else if (active && e.target.closest('#jump-result,#see-result,#carry,#to-chat')) {
      active=false;
      emit('prism_exercise_complete','practice',2);
    }
  }
  doc.addEventListener('click',interaction);
  doc.addEventListener('input',interaction);
  doc.defaultView.addEventListener('pagehide',exit);
  return exit;
}

(()=>{
  'use strict';
  const get=id=>document.getElementById('prism-'+id);
  const app=get('app'),mode=get('mode'),query=get('question'),copy=get('copy');
  const output=get('results'),heading=get('result-heading'),code=get('command');
  const engine=window.PrismEvidence;
  // This page already has a single page_view from the shared Lazo integration.
  // Reuse its consent and destination. The embedded editor stays part of this view.
  const eligible=()=>{
    const s=window.lazoAnalytics?.snapshot();
    return s?.configured && !s.excluded && !s.privacySignal && s.choice==='granted' &&
      s.gaChoice==='granted' && typeof window.gtag==='function';
  };
  function activityEvent(event,activity,step){
    if(!eligible())return;
    if(!['prism_exercise_start','prism_exercise_complete','prism_activity_exit','prism_framework_view'].includes(event))return;
    if(!/^(practice|S(?:0[1-9]|1\d|2[0-7])|D(?:0[1-9]|1[0-2]))$/.test(activity)||![0,1,2].includes(step))return;
    window.gtag('event',event,{prism_surface:'landing',prism_screen:'embedded',activity_id:activity,activity_step:step,
      page_location:'https://powerchords.lazo.tools/workflows/prism/',page_title:'Prism product sense agent | Power Chords',page_referrer:''});
  }
  const example=document.querySelector?.('#demo iframe');
  if(example){
    const seen=new WeakSet();
    const listen=()=>{
      const doc=example.contentDocument;
      if(!doc||seen.has(doc)||doc.location.hash!=='#prism')return;
      seen.add(doc);
      observePrismEditor(doc,activityEvent,()=>eligible()&&doc.location.hash==='#prism');
    };
    example.addEventListener('load',listen);listen();
  }
  const add=(parent,tag,value)=>{
    const node=document.createElement(tag);
    node.textContent=value;
    parent.append(node);
    return node;
  };
  function render(){
    const backlog=mode.value==='refresh';
    const study=mode.value==='study',build=mode.value==='build';
    get('label').textContent=study?'Title, author, drill or ID':build?'Idea or anonymous results':'Question or draft';
    get('action').textContent=study?'Open lesson':build?'Review test':'Check sources';
    get('kind').textContent=study?'27 READINGS · 12 DRILLS':build?'FIELDWORK · 10 USERS':'LOCAL EVIDENCE · '+(engine?.pack.cards.length||0)+' SUMMARIES';
    get('scope').hidden=study||build;
    get('field').hidden=backlog;
    get('example').hidden=backlog;
    get('search').hidden=backlog;
    const input=backlog?'':query.value.trim();
    code.textContent=(app.value==='codex'?'$':'/')+'prism '+mode.value+(input?' '+input:'');
    copy.disabled=!backlog&&!input;
    get('notice').textContent='';
  }
  function clear(message){
    heading.textContent=message;
    output.replaceChildren();
  }
  function showLesson(item){
    const article=add(output,'article','');
    const title=add(article,'h3','');
    if(item.url){
      const link=add(title,'a',item.title+' ↗');
      link.href=item.url;
      link.target='_blank';
      link.rel='noopener noreferrer';
    }else title.textContent=item.title;
    for(const line of engine.lab.lessonText(item).split('\n\n').slice(1)){
      if(line!==item.url)add(article,'p',line);
    }
  }
  function lookup(){
    render();
    if(mode.value==='refresh'){
      clear('Plan the next review');
      add(output,'p','Run the command in your app to draft a research backlog. It does not fetch sources, change the pack or schedule work.');
      return;
    }
    if(!query.value.trim()){clear('Enter a question to look up sources.');return;}
    if(!engine){clear('Search could not load. Try refreshing the page or use the downloaded pack.');return;}
    if(['study','build'].includes(mode.value)){
      const activity=engine.lab.run(mode.value,query.value);
      clear(activity.items?'Study material':activity.title);
      if(activity.items)activity.items.forEach(showLesson);
      else for(const line of activity.content.split(/\n+/))add(output,'p',line);
      return;
    }
    const result=engine.prepareQuestion(query.value.trim());
    const related=engine.lab.search(query.value).slice(0,3);
    if(result.trace.status==='source_coverage_gap'){
      clear('Source missing from this pack');
      add(output,'p','There is no reviewed passage here for the requested work. Check the original before citing a chapter or making this claim.');
      if(related.length)add(output,'p','For related study notes, choose Study a case or drill. These cannot verify a missing passage.');
      return;
    }
    const cards=result.cards;
    clear(cards.length?cards.length+' matching '+(cards.length===1?'summary':'summaries'):'No matching summary');
    if(!cards.length)add(output,'p','Try a specific topic such as AI evaluation. A missing match tells us only about this pack.');
    for(const card of cards){
      const article=add(output,'article','');
      const title=add(article,'h3','');
      const link=add(title,'a',card.title+' ↗');
      link.href=card.source_url;
      link.target='_blank';
      link.rel='noopener noreferrer';
      add(article,'small',card.author+' · '+card.id);
      add(article,'p',card.lesson);
      for(const [key,text] of [['Where to look',card.locator],['Reviewed',card.read_scope],['Limit',card.limits]]){
        const line=add(article,'p','');
        add(line,'strong',key+' · ');
        line.append(text);
      }
    }
    if(related.length){
      add(output,'h3','Related study material');
      related.forEach(showLesson);
    }
    for(const person of result.research_pointers){
      const line=add(output,'p','Research pointer only · ');
      const link=add(line,'a',person.name);
      link.href=person.source_url;
      link.rel='noopener noreferrer';
      link.target='_blank';
    }
  }
  let previousExample=mode.selectedOptions[0].dataset.example;
  function openActivity(operation,text){
    mode.value=operation;
    query.value=text;
    previousExample=text;
    lookup();
    query.focus({preventScroll:true});
    document.getElementById('composer').scrollIntoView({block:'start'});
  }
  get('open').addEventListener('click',()=>{
    const topic=get('topic');
    openActivity('study',topic.value);
    const lesson=topic.selectedOptions?.[0]?.dataset.study;
    if(lesson)activityEvent('prism_framework_view',lesson,0);
  });
  get('start').addEventListener('click',()=>openActivity('build', 'A weekly meal planner for shift workers'));
  app.addEventListener('change',render);
  mode.addEventListener('change',()=>{
    const example=mode.selectedOptions[0].dataset.example;
    if(example&&(!query.value.trim()||query.value===previousExample))query.value=example;
    if(example)previousExample=example;
    lookup();
  });
  query.addEventListener('input',()=>{
    render();
    clear('Run the updated question');
  });
  get('example').addEventListener('click',()=>{
    query.value=mode.selectedOptions[0].dataset.example;
    lookup();
  });
  get('search').addEventListener('click',lookup);
  copy.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(code.textContent);
      get('notice').textContent='Copied. Paste into your app with Prism installed.';
    }catch{
      const selection=window.getSelection();
      const range=document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      get('notice').textContent='Copy the selected command manually.';
    }
  });
  lookup();
})();

})();