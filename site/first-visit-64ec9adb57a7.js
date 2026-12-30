(()=>{
  const root=document.getElementById('pc-site');
  const result=root?.querySelector('[data-starter-result]');
  if(!result)return;
  const suggestions={
    feedback:{title:'Start with customer feedback',description:'Find recurring problems in comments and keep the evidence behind each theme.',input:'Anonymous customer comments, reviews or interview notes.',slug:'customer-problem-discovery'},
    research:{title:'Start by sizing an idea',description:'Work through who might buy, who you can reach and which assumptions you need to check.',input:'Your idea, possible customers and any numbers or sources you already have.',slug:'market-landscape-analysis'},
    planning:{title:'Start with a clear product brief',description:'Turn an idea into a description of what to build and how you would check it.',input:'The problem, who it affects and what you want the product to do.',slug:'prd-and-specification-writing'},
    building:{title:'Start with a small prototype',description:'Describe a simple version of your idea that you can try and improve.',input:'The main task, the people using it and what a first version needs to do.',slug:'rapid-application-prototyping'}
  };
  const buttons=[...root.querySelectorAll('[data-starter]')];
  for(const button of buttons)button.addEventListener('click',()=>{
    const item=suggestions[button.dataset.starter];
    if(!item)return;
    for(const choice of buttons)choice.setAttribute('aria-pressed',String(choice===button));
    result.querySelector('[data-starter-title]').textContent=item.title;
    result.querySelector('[data-starter-description]').textContent=item.description;
    result.querySelector('[data-starter-input]').textContent=item.input;
    const example=result.querySelector('[data-starter-example]');
    example.href='editor.html#'+item.slug;
    result.querySelector('[data-starter-example-label]').textContent={feedback:'Try a gym-feedback example',research:'Try a lunch-planning example',planning:'Try an app-planning example',building:'Try a checkout example'}[button.dataset.starter];
    result.querySelector('[data-starter-guide]').href='capabilities/'+item.slug+'/index.html#use-it';
    result.hidden=false;
    result.scrollIntoView?.({block:'nearest'});
  });
})();
