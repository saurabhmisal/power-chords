// Local end-to-end checks. Use fictional examples, never a system clipboard or an outside service.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join,resolve,sep}=require('node:path');
(async()=>{
 const {catalog,revision,root}=await import('./gui-build.mjs');
 const origin='http://localhost:31836',dir=join(root,'site');
 const browser=await chromium.launch({executablePath:process.env.GUI_CHROMIUM||undefined});
 const failed=[],checked=[],tables=[];
 const report=(id,err)=>failed.push([id,err.message.split('\n')[0].slice(0,100)]);
 try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 page.setDefaultTimeout(4200);
 page.on('pageerror',err=>report('browser',err));
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}));
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url()),file=resolve(dir,'.'+decodeURIComponent(u.pathname));
  if(u.origin!==origin||!file.startsWith(dir+sep)||r.request().method()!=='GET')return r.abort();
  await r.fulfill({path:file}).catch(()=>r.abort());
 });
 await page.goto(origin+'/index.html');
 const nav=await page.locator('.everyday a').evaluateAll(links=>links.map(a=>a.hash.slice(1)));
 assert.equal(nav.length,4);
 for(const slug of nav)assert(catalog.some(c=>c.slug===slug),'Unregistered home link '+slug);
 await page.goto(origin+'/library.html');
 const groups=await page.locator('#goal-list button').all();
 assert.equal(groups.length,1+new Set(catalog.map(c=>c.lesson.group)).size);
 for(const button of groups.slice(1)){
  await button.click();
  const group=await button.innerText();
  if(await page.locator('[data-expand]').isVisible())await page.locator('[data-expand]').click();
  assert.equal(await page.locator('.capability-card:visible').count(),catalog.filter(c=>c.lesson.group===group).length,group);
 }
 await groups[0].click();await page.locator('[data-expand]').click();
 const links=await page.locator('.catalog-editor:visible').evaluateAll(els=>els.map(e=>e.href));
 assert.equal(new Set(links).size,55);
 for(const {key,lesson,slug} of catalog){
  try{
   const url=origin+'/editor.html#'+slug;
   assert(links.includes(url));
   await page.setViewportSize({width:390,height:820});
   await page.goto(url);
   await page.waitForFunction(title=>document.querySelector('#activity-title')?.textContent===title,lesson.title);
   const el=s=>page.locator(s);
   assert.equal(await el('#purpose').innerText(),lesson.story);
   assert.equal(await el('#activity-task').innerText(),lesson.tryIt);
   await el('#jump-result').click();await el('#back-controls').click();
   await el('#test-yourself summary').click();
   for(const [answer,expected] of [[lesson.no,'false'],[lesson.yes,'true']]){
    await el('#answer-choices').getByRole('button',{name:answer,exact:true}).click();
    assert.equal(await el('#explain').getAttribute('data-correct'),expected);
    assert((await el('#explain').innerText()).includes(lesson.why));
   }
   const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
   assert(await fits(),'Question overflows');
   await el('#keep-result').click();
   assert(await page.evaluate(()=>!!window.copied&&!window.copied.includes('Do not take external actions.')),'Copy missing or includes agent prompt');
   if(key==='39'){
    const note=el('#practice-field-notes');
    await note.fill('Maya will order lunch by Friday.');
    assert(!(await el('#insight').innerText()).includes('00:04'));
    await note.fill('Maya will book the hall by Friday.');
    assert((await el('#insight').innerText()).includes('00:04'));
   }
   await el('#restart').click();
   assert.equal(await el('#test-yourself').getAttribute('open'),null);
   await el('#carry').click();
   if(key==='09'){
    await el('#f-corpus').fill('Collect books by 5 pm.\nUse the west door.');
    await el('#f-query').fill('pickup');
    assert.equal(await el('[data-passage]').count(),0);
    await el('#f-query').fill('collect');
    await el('[data-copy-line]').click();
    assert.equal(await page.evaluate(()=>window.copied),'Collect books by 5 pm.');
    await el('#f-corpus').fill('Collect <img src=x> & books');
    assert.equal(await el('[data-passage] img').count(),0);
   }
   if(await el('.entry-list').count()){
    tables.push(key);
    const field=el('.entry-list input').first(),initial=await field.inputValue();
    const count=await el('.entry-list fieldset').count();
    await field.fill('Workshop');
    assert((await el('.entry-list + details textarea').first().inputValue()).startsWith('Workshop'));
    await field.fill(initial);
    await el('.entry-list > button').first().click();
    assert.equal(await el('.entry-list fieldset').count(),count+1);
    await el('.entry-list fieldset button').last().click();
    assert.equal(await el('.entry-list fieldset').count(),count);
   }
   assert(await fits(),'Own work overflows');
   await el('#practice').click();
   assert(await el('#return-draft').isVisible());
   await el('#return-draft').click();
   assert(await el('#fields').isVisible());
   checked.push(key);
  }catch(e){report(key,e)}
 }
 }finally{await browser.close()}
 console.log(JSON.stringify({revision,checked,tables,failed}));
 if(failed.length||checked.length!==55||tables.length!==25)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1});
