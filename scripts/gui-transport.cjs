// Local server and simulated job responses. Never submits a real run.
const {chromium}=require('playwright');
const {writeFile}=require('node:fs/promises');
const {join}=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const {catalog,gui,root,revision}=await import('./gui-build.mjs');
 const {dispatch}=await import('./gui-mcp.mjs');
 const base='http://127.0.0.1:'+(process.env.POWER_CHORDS_RUNTIME_PORT||4385);
 const browser=await chromium.launch({executablePath:process.env.GUI_CHROMIUM||undefined});
 const passed=[],errors=[];
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(6000);page.on('pageerror',e=>errors.push(e.name));
  const anonymous=await page.request.get(base+'/api/runtime/catalog');assert.equal(anonymous.status(),401);
  await page.route('**/*',route=>{
   const req=route.request();
   return req.url().startsWith(base+'/')&&req.method()==='GET'?route.continue():route.abort();
  });
  for(const c of catalog){
   const path='/'+(c.id?'capabilities':'workflows')+'/'+c.slug+'/index.html';
   const res=await page.request.get(base+path);assert.equal(res.status(),200);
   assert((await res.text()).includes('href="../../workspaces.html#'+c.key+'"'));
  }
  passed.push('55 private site links and anonymous session denial');
  await page.goto(base+'/workspaces.html#01');
  await page.waitForSelector('#task-title');
  assert.equal(await page.locator('#version').textContent(),revision);
  assert.equal(await page.locator('#task-title').textContent(),gui['01'].title);
  await page.click('[data-tab=run]');
  await page.waitForFunction(()=>/Connected|Setup needed/.test(document.querySelector('#connection').textContent),null,{timeout:25000});
  passed.push('Actual private server, local session, catalog and content policy');
  let state='offline',sent=0,cancelled=0;
  const job={id:'a1',capabilityId:'01',created_at:'2026-12-20T01:00:00',status:'queued'};
  const capabilities=catalog.filter(c=>c.id).map(c=>({id:c.id,engine:'synthetic',available:true}));
  await page.route(base+'/api/runtime/**',async route=>{
   const req=route.request(),url=new URL(req.url()),send=json=>route.fulfill({json});
   if(state==='offline')return route.fulfill({status:503,contentType:'text/html',body:'Unavailable'});
   if(url.pathname==='/api/runtime/catalog')return send({connection:{connected:true},capabilities,runs:[{...job,id:'ba',status:'completed'},{...job,id:'bb',capabilityId:'02',status:'completed'}]});
   if(url.pathname==='/api/runtime/jobs'&&req.method()==='POST'){
    const input=req.postDataJSON();sent++;
    if(input.capabilityId!=='01'||input.research!==false||!input.context.includes(catalog[0].invocation))errors.push('unexpected handoff');
    return send(job);
   }
   if(url.pathname.endsWith('/a1/cancel')){cancelled++;return send({...job,status:'cancelled'})}
   if(url.pathname.endsWith('/ba')){
    if(state==='lost')return route.abort();
    return send({...job,id:'ba',status:'completed',content:'<img src=x onerror=bad()>',files:[{name:'out.md',url:'/api/runtime/jobs/ba/files/out.md'},{name:'bad.md',url:'https://example.invalid'}]});
   }
   errors.push('unhandled job request');return route.abort();
  });
  const tab=label=>page.click('[data-tab='+label+']');
  await tab('edit');await tab('run');await page.getByText(/Local service unavailable/).waitFor();
  assert((await page.inputValue('#prompt')).includes(catalog[0].invocation));
  passed.push('Offline fallback preserves the brief');
  state='online';await tab('edit');await tab('run');await page.waitForSelector('#submit');
  assert.equal(await page.locator('#past option').count(),2);assert.equal(sent,0);
  await page.click('#submit');await page.click('#cancel');await page.locator('#job h3').getByText('cancelled').waitFor();
  assert.equal(sent,1);assert.equal(cancelled,1);
  state='lost';await page.selectOption('#past','ba');await page.waitForSelector('#retry');
  state='online';await page.click('#retry');await page.waitForSelector('#job a');
  assert.equal(await page.locator('#job img').count(),0);assert.equal(await page.locator('#job a').count(),1);
  assert.equal(await page.locator('#job a').getAttribute('href'),'/api/runtime/jobs/ba/files/out.md?download=1');
  passed.push('Simulated submission, cancellation, isolation, retry, safe output and file filtering');
  await page.goto(base+'/workspaces.html#41');await tab('run');await page.click('#submit');assert.equal(sent,1);
  await tab('edit');await page.locator('[data-play]').click();
  await page.waitForFunction(()=>document.querySelector('[data-play]').textContent==='Pause');await tab('checks');
  assert.equal(await page.locator('[data-play]').textContent(),'Play');
  passed.push('Missing file blocks submission and switching tabs pauses audio');
  const embed=await browser.newPage();embed.setDefaultTimeout(4500);
  const uri=dispatch('resources/list').resources[0].uri;
  const html=dispatch('resources/read',{uri}).contents[0].text;
  await embed.setContent('<iframe sandbox="allow-scripts"></iframe>');
  await embed.evaluate(html=>{
   window.messages=[];window.addEventListener('message',event=>{
    const m=event.data;messages.push(m.method||m.id);
    if(m.method==='ui/initialize')event.source.postMessage({jsonrpc:'2.0',id:m.id,result:{protocolVersion:m.params.protocolVersion}},'*');
   });document.querySelector('iframe').srcdoc=html;
  },html);
  await embed.waitForFunction(()=>window.messages.includes('ui/notifications/size-changed'),null,{timeout:3500});
  const frame=embed.frameLocator('iframe');
  assert.equal(await frame.locator('#task-title').textContent(),gui['01'].title);
  await frame.locator('[data-tab=run]').click();assert.equal(await frame.locator('#submit').count(),0);
  await embed.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({jsonrpc:'2.0',id:'bye',method:'ui/resource-teardown'},'*'));
  await embed.waitForFunction(()=>window.messages.includes('bye'),null,{timeout:3000});
  passed.push('Simulated MCP Apps sandbox launch, resize, read-only handoff and teardown');
  assert.deepEqual(errors,[]);
  await writeFile(join(root,'.local/gui-transport.json'),JSON.stringify({revision,passed},null,2));
  console.log(revision,passed.length,'integration groups passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,200),e.stack.split('\n').filter(x=>x.includes('gui-transport.cjs')).at(-1));process.exitCode=1});
