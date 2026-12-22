// Requires Playwright and Chromium. All files, prompts and runs here are synthetic.
const {chromium}=require('playwright');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {writeFile,readFile}=require('node:fs/promises');
const assert=require('node:assert/strict');
(async()=>{
 const {catalog,gui,root,revision}=await import('./gui-build.mjs');
 const preview=process.argv.includes('--preview');
 const {respond}=await import('./gui-mcp.mjs');
 if(preview)process.env.POWER_CHORDS_EDITOR_LINKS='1';
 const browser=await chromium.launch({executablePath:process.env.GUI_CHROMIUM||undefined});
 const failures=[],external=[],records=[];
 try{
  const page=await browser.newPage({viewport:{width:1360,height:900},reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>failures.push(['browser',e.message.slice(0,160)]));
  let allowed=new Set();
  await page.route(/^https?:/,r=>{
   if(allowed.has(r.request().url().split('#')[0])&&r.request().method()==='GET')return r.continue();
   external.push('unexpected outbound request');return r.abort();
  });
  const base=pathToFileURL(join(root,'.local/gui/Power Chords.html')).href;
  await page.goto(base);
  for(const c of catalog){
   const checks=[],t=gui[c.key];
   try{
    if(preview){
     const {structuredContent:result}=await respond('tools/call',{name:'open_'+c.slug.replaceAll('-','_'),arguments:{}});
     const url=new URL(result.preview);
     assert.equal(url.hostname,'127.0.0.1');
     assert.equal(url.href,url.origin+'/power-chords/'+revision+'/workspaces.html#'+c.key);
     allowed=new Set(['workspaces.html','gui.js','gui.css'].map(file=>new URL(file,url).href));
     await page.goto(url.href);
     await page.getByRole('heading',{name:c.name,exact:true}).waitFor({state:'visible'});
     checks.push('MCP preview in a fresh document');
    }else await page.goto(base+'#'+c.key);
    await page.waitForFunction(name=>document.title.startsWith(name+' ·'),c.name);
    assert.equal(await page.locator('#task-title').textContent(),t.title);
    assert(await page.locator('#activity-title').isVisible(),'First launch should show the activity');
    assert(await page.locator('#activity-controls').isVisible());
    await page.locator('#carry').click();
    await page.locator('#reset').click();
    checks.push('automatic activity and editor handoff');
    const out=page.locator('#output');
    assert.equal(await out.locator('[role=alert]').count(),0);
    const start=await out.innerText();
    const input=page.locator('#f-'+t.test.key);
    await input.evaluate((el,val)=>{
     if(el.type==='checkbox')el.checked=val;else el.value=val;
     el.dispatchEvent(new Event('input',{bubbles:true}));
    },t.test.value);
    if(c.key==='41')await out.locator('[data-mix]').waitFor({state:'visible'});
    const changed=await out.innerText();
    assert(changed!==start&&changed.includes(String(t.test.includes)),'Edited preview mismatch '+c.key);
    checks.push('edited result');
    // Keep the activity presentable after a task without losing the user's edits.
    await page.locator('#practice').press('Enter');
    for(const selector of ['#activity-title','#activity-controls','#output','#return-draft']){
     assert(await page.locator(selector).isVisible(),c.key+' missing '+selector);
    }
    await page.locator('#restart').press('Enter');
    await page.locator('#return-draft').press('Enter');
    if(c.key==='41')await out.locator('[data-mix]').waitFor({state:'visible'});
    assert.equal(await out.innerText(),changed,'Activity reset altered the editor draft '+c.key);
    checks.push('return to activity and recover edited draft');
    await page.locator('#save').focus();
    const [download]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('Enter')]);
    const file=await download.path(),saved=JSON.parse(await readFile(file,'utf8'));
    assert.equal(saved.slug,c.slug);assert.equal(saved.fields[t.test.key],t.test.value);
    await page.locator('#reset').press('Enter');
    assert.equal(await page.locator('#dirty').innerText().then(x=>x.toLowerCase()),'example');
    await page.locator('#import').setInputFiles(file);
    await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Draft opened'));
    assert((await out.innerText()).includes(String(t.test.includes)));
    const [exported]=await Promise.all([page.waitForEvent('download'),page.locator('#export').press('Enter')]);
    assert((await readFile(await exported.path(),'utf8')).includes(c.invocation));checks.push('save, restore, export');
    await page.locator('[data-tab=run]').press('Enter');
    assert((await page.locator('#prompt').inputValue()).includes(c.invocation));assert.equal(await page.locator('#submit').count(),0);
    await page.locator('[data-tab=checks]').press('Enter');assert((await page.locator('#checks').innerText()).includes('7 / 7'));
    const panel=page.locator('.review fieldset').first();
    assert.equal(await page.locator('.review fieldset').count(),2);
    for(const check of await panel.locator('input').all())await check.press('Space');
    assert.equal(await panel.locator('strong').textContent(),'No evidence');
    await panel.locator('textarea').fill('Synthetic result recorded for '+c.slug);
    assert.equal(await panel.locator('strong').textContent(),'Reviewer confirmed');
    const [review]=await Promise.all([page.waitForEvent('download'),page.locator('#save-review').press('Enter')]);
    const result=JSON.parse(await readFile(await review.path(),'utf8'));
    assert.equal(result.skill,c.slug);assert.equal(result.revision,revision);assert.equal(result.results[1].status,'No evidence');
    checks.push('manual review controls and export');
    await page.locator('[data-tab=updates]').press('Enter');assert((await page.locator('#updates').innerText()).includes(revision));checks.push('handoff, checks, version');
    await page.locator('[data-tab=edit]').press('Enter');
    for(const width of [320,390,768,1280,1920]){
     await page.setViewportSize({width,height:900});
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width);
    }
    checks.push('five widths');
    const portable=pathToFileURL(join(root,'.local/gui-packs',c.invocation,'Workspace.html')).href;
    await page.goto(portable);assert.equal(await page.locator('#task-title').textContent(),t.title);assert.equal(await page.locator('#library a').count(),1);
    assert(await page.locator('#activity-title').isVisible());
    checks.push('standalone launch');
   }catch(err){failures.push([c.key,err.message.slice(0,145)])}
   records.push({skill:c.slug,checks});
  }
  await page.goto(base+'#41');await page.locator('[data-solo]').first().click();
  assert.equal(await page.locator('.mx-muted').count(),2);
  await page.locator('[data-play]').click();await page.waitForFunction(()=>document.querySelector('[data-play]').textContent==='Pause');
  await page.locator('[data-play]').click();
  await page.goto(base+'#prism');await page.waitForSelector('#workbook');
  const [book]=await Promise.all([page.waitForEvent('download'),page.locator('#workbook').click()]);
  assert.equal(await readFile(await book.path(),'utf8'),await readFile(join(root,'skills/prism/Prism.html'),'utf8'));
  if(external.length)failures.push(['network',external.length]);
  console.log(JSON.stringify({revision,workflows:records.length,failures}));
  await writeFile(join(root,preview?'.local/gui-preview-browser.json':'.local/gui-browser.json'),JSON.stringify({revision,records,failures},null,2));
  if(failures.length)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
