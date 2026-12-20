(()=>{
  'use strict';
  const get=id=>document.getElementById('prism-'+id);
  const app=get('app'),mode=get('mode'),query=get('question'),copy=get('copy');
  const output=get('results'),heading=get('result-heading'),code=get('command');
  const engine=window.PrismEvidence;
  const add=(parent,tag,value)=>{
    const node=document.createElement(tag);
    node.textContent=value;
    parent.append(node);
    return node;
  };
  function render(){
    const backlog=mode.value==='refresh';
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
  function lookup(){
    render();
    if(mode.value==='refresh'){
      clear('Plan the next review');
      add(output,'p','Run the command in your app to draft a research backlog. It does not fetch sources, change the pack or schedule work.');
      return;
    }
    if(!query.value.trim()){clear('Enter a question to look up sources.');return;}
    if(!engine){clear('Search could not load. Try refreshing the page or use the downloaded pack.');return;}
    const result=engine.prepareQuestion(query.value.trim());
    if(result.trace.status==='source_coverage_gap'){
      clear('Source missing from this pack');
      add(output,'p','There is no reviewed passage here for the requested work. Check the original before citing a chapter or making this claim.');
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
    for(const person of result.research_pointers){
      const line=add(output,'p','Research pointer only · ');
      const link=add(line,'a',person.name);
      link.href=person.source_url;
      link.rel='noopener noreferrer';
      link.target='_blank';
    }
  }
  let previousExample=mode.selectedOptions[0].dataset.example;
  app.addEventListener('change',render);
  mode.addEventListener('change',()=>{
    const example=mode.selectedOptions[0].dataset.example;
    if(example&&(!query.value.trim()||query.value===previousExample))query.value=example;
    if(example)previousExample=example;
    lookup();
  });
  query.addEventListener('input',()=>{
    render();
    clear('Check sources for the updated question');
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
