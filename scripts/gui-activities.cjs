// Browser smoke test for all published guides. Serve only built assets from disk.
const {chromium}=require('playwright');
const {join,resolve,sep}=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const {root,revision,catalog}=await import('./gui-build.mjs');
 const site=join(root,'site'),origin='http://localhost:30127';
 const browser=await chromium.launch({executablePath:process.env.GUI_CHROMIUM||undefined});
 const failures=[];
 let checked=0,interactions=0;
 try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>failures.push(['script',e.message.slice(0,100)]));
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==origin||route.request().method()!=='GET')return route.abort();
   const path=resolve(site,'.'+decodeURIComponent(url.pathname));
   if(!path.startsWith(site+sep))return route.abort();
   await route.fulfill({path}).catch(()=>route.abort());
  });
  for(const width of [1360,390]){
   await page.setViewportSize({width,height:900});
   for(const {id,key,slug,invocation} of catalog){
    try{
     await page.goto(origin+'/'+(id?'capabilities':'workflows')+'/'+slug+'/index.html#demo');
     const iframe=page.locator('#demo iframe');
     await iframe.scrollIntoViewIfNeeded();
     const frame=await (await iframe.elementHandle()).contentFrame();
     await frame.locator('#activity-title').waitFor();
     assert.equal(new URL(frame.url()).hash,'#'+slug);
     const snapshot=()=>frame.evaluate(()=>['#output','#insight'].map(s=>document.querySelector(s).innerHTML).join(' '));
     // The full editor adds navigation buttons. Compare only saved field values.
     const values=()=>frame.locator('#fields').evaluate(form=>[...form.elements]
      .filter(el=>el.id.startsWith('f-')).map(el=>[el.id,el.type==='checkbox'?el.checked:el.value]));
     const start=await values();
     const groups=await frame.locator('#activity-controls fieldset').all();
     assert(groups.length>=2);
     for(const group of groups){
      const before=await values(),result=await snapshot();
      const slider=group.locator('input[type=range]');
      if(await slider.count())await slider.press(await slider.inputValue()===await slider.getAttribute('max')?'Home':'End');
      else await group.locator('button[aria-pressed=false]').first().click();
      assert.notDeepEqual(await values(),before,'Input did not change');
      assert.notEqual(await snapshot(),result,'Result unchanged');
      assert.equal(await frame.locator('#output [role=alert]').count(),0);
      interactions++;
     }
     if(key==='33'){
      await frame.getByRole('button',{name:'All cases',exact:true}).click();
      await frame.locator('#reply-1').fill('7');
      assert.match(await frame.locator('#output').innerText(),/2 \/ 3 passed/);
      await frame.locator('#reply-1').fill('4');
      assert.match(await frame.locator('#output').innerText(),/3 \/ 3 passed/);
     }
     if(key==='41'){
      await frame.locator('[data-solo]').nth(1).click();
      assert.equal(await frame.locator('.mx-muted').count(),2);
      await frame.locator('[data-play]').click();
      await frame.getByRole('button',{name:'Pause',exact:true}).click();
     }
     if(key==='22'){
      await frame.getByRole('button',{name:'Review slot'}).click();
      await frame.getByRole('button',{name:'Simulate booking'}).click();
      assert.match(await frame.locator('#output').innerText(),/Already reserved/);
     }
     assert(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal scroll');
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Guide overflow');
     await frame.locator('#restart').click();
     assert.deepEqual(await values(),start);
     const slider=groups[0].locator('input');
     if(await slider.count())await slider.press('End');
     else await groups[0].locator('button[aria-pressed=false]').first().press('Enter');
     const selected=await values();
     assert.notDeepEqual(selected,start);
     await frame.locator('#carry').click();
     assert(await frame.locator('#fields').isVisible());
     assert.deepEqual(await values(),selected);
     await frame.locator('[data-tab=run]').click();
     const installed=frame.locator('#installed'),message=frame.locator('#prompt');
     assert.equal(await installed.isChecked(),false);
     assert.match(await message.inputValue(),/^Help me with this example/);
     await installed.check();
     assert((await message.inputValue()).endsWith('Skill name in my app\n'+invocation));
     await frame.locator('[data-tab=edit]').click();
     await frame.locator('#practice').click();
     await frame.locator('#restart').click();
     await frame.locator('#return-draft').click();
     assert.deepEqual(await values(),selected,'Practice changed my draft');
     checked++;
    }catch(e){failures.push([key,width,e.message.slice(0,135)]);}
   }
  }
 }finally{await browser.close()}
 console.log(JSON.stringify({revision,checked,interactions,failures}));
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
