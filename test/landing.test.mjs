import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {plainLabel} from '../scripts/capability-pages.mjs';
import {skillCatalog} from '../scripts/skill-catalog.mjs';
import {buildLanding} from '../scripts/landing.mjs';
import {starterExample,startHereMarkdown} from '../scripts/start-here.mjs';

const root=resolve(import.meta.dirname,'..');
function isLocalAsset(match){
  const url=match[1];
  if(url.startsWith('https://'))return false;
  if(!url.startsWith('mailto:'))return true;
  assert(match[0].startsWith('href='),'Email must be a link');
  assert(process.env.LAZO_SUPPORT_EMAIL);
  assert.equal(url,'mailto:'+process.env.LAZO_SUPPORT_EMAIL);
  return false;
}
const {capabilities,skills,workflows}=await skillCatalog(root);
test('landing builds include complete standalone instructions and valid capability pages and assets',async()=>{
  const destination=await mkdtemp(join(tmpdir(),'power-chords-landing-'));
  try{
    await buildLanding(destination);
    const html=await readFile(join(destination,'index.html'),'utf8');
    assert(!html.includes('{{'));
    assert.equal(html.match(/data-get-all/g)?.length,1);
    assert(html.includes('Download all '+skills.length+' skills (ZIP)'));
    assert.match(html,/<span data-selected-skill-name>PRD Blueprint<\/span>/);
    assert(html.indexOf('data-start-here')<html.indexOf('data-get-one'));
    assert(html.includes(starterExample));
    const requestGuide=await readFile(join(destination,'downloads/power-chords-one-request.md'),'utf8');
    assert(requestGuide.includes(startHereMarkdown()));
    assert.equal((requestGuide.match(/^ID: /gm)||[]).length,skills.length);
    for(const attr of ['format=all','data-get-one','data-plugin-file','data-get-copy','data-scope'])assert(html.includes(attr));
    const bulkDownload=/data-get-all|data-plugin-file|data-scope|format=all|All bundled skills/i;
    assert(!html.includes('pc-source-card'));
    assert(!/Pause motion|Resume motion|Pause cover motion|pc-pause/.test(html));
    assert.doesNotMatch(html,/data-cover-motion|cover-motion-|power-chords-cover-clean/);
    assert.match(html,/power-chords-loop-pc-icon/);
    assert.match(html,/data-value-demo/,'Homepage must demonstrate the path from information to a result');
    for(const label of ['Bring your information','Use the skill','Review the result','Read the walkthrough'])assert(html.includes(label));
    for(const size of ['desktop','mobile'])await stat(join(destination,'assets/demos/skill-'+size+'.gif'));
    assert.doesNotMatch(html,/Prepared GIF|Fictional shop|Illustrative GIF|No AI runs here/);
    assert.doesNotMatch(html,/<video|\.mp4/);
    assert.match(html,/value-demo-animation/);
    for (const name of ['work-sans-latin.woff2','work-sans-latin-ext.woff2','work-sans-OFL.txt','oswald-latin.woff2','jetbrains-mono-latin.woff2']) await stat(join(destination,'assets/fonts',name));
    assert(!/pinned upstream/i.test(html));
    assert.match(html,/src="landing-[a-f0-9]{12}\.js"/);
    assert.equal((html.match(/class="capability-card"/g)||[]).length,6);
    const library=await readFile(join(destination,'library.html'),'utf8');
    assert.doesNotMatch(library,bulkDownload);
    assert(!library.includes('class="pc-home pc-wrap"'));
    assert.equal((library.match(/class="capability-card"/g)||[]).length,skills.length);
    assert(!/href="workspace\.html/.test(html));
    assert(!/href="workspace\.html/.test(library));
    assert(!html.includes('class="setup-gif"'),'The introduction must not require decorative animation');
    const how=html.match(/id="pc-how"[\s\S]*?<ol>([\s\S]*?)<\/ol>/)?.[1];
    assert.equal((how?.match(/<li>/g)||[]).length,3);
    assert.doesNotMatch(html+library+await readFile(join(destination,"third-party-notices.html"),"utf8"), /github\.com/i);
    for(const scene of ['pick','download','chat','project','notes','review']){
      const path=join(destination,'assets/setup',scene);
      const gif=await readFile(path+'.gif');
      assert.equal(gif.toString('ascii',0,6),'GIF89a');
      assert(gif.includes('NETSCAPE2.0')&&gif.length<128*1024,scene);
      assert((await stat(path+'.png')).size>500);
    }
    const covers=new Set(),journeys=new Set();
    assert.equal((html.match(/class="skill-art"/g)||[]).length,6);
    assert.match(library,/id="pc-library-search"/);
    assert(!/Additional workflows|data-extra|skill-extras/.test(library));
    assert(html.includes('Browse '+skills.length+' skills'));
    const featuredHeading=html.match(/<div class="catalog-heading">([\s\S]*?)<\/div>/)?.[1];
    assert(featuredHeading);
    assert.doesNotMatch(featuredHeading,/<(?:a|button)\b/);
    assert(library.includes('role="status">'+skills.length+' skills'));
    const cards=library.match(/<article class="capability-card"[^>]*>[\s\S]*?<\/article>/g);
    const featuredCards=html.match(/<article class="capability-card"[^>]*>[\s\S]*?<\/article>/g);
    assert.equal(cards.length,skills.length);
    const copy=JSON.parse(await readFile(join(root,'data/skill-library-copy.json'),'utf8'));
    for(const skill of skills){
      const path=(skill.id?'capabilities/':'workflows/')+skill.slug+'/index.html';
      const card=cards.find(card=>card.includes('href="'+path+'#story-title"'));
      assert.ok(card,skill.slug+' needs a direct link to its example');
      assert.equal((card.match(/<(?:a|button)\b/g)||[]).length,1,skill.slug);
      assert.match(card,/>See how it works<\/span>/);
      assert.match(card,/<a class="library-card-link"[^>]+><span[^>]+>See how it works<\/span><\/a>/);
      const name=skill.name.replaceAll('&','&amp;');
      const category=copy.categories[skill.family];
      assert.ok(card.includes('>'+name+'</h3>'),skill.slug);
      assert.ok(card.indexOf(name)<card.indexOf('>'+category+'</p>'),skill.slug);
      assert.ok(card.indexOf('>'+category+'</p>')<card.indexOf('<strong>Example</strong> '+copy.examples[skill.slug]),skill.slug);
      const featured=featuredCards.find(card=>card.includes('href="'+path+'#story-title"'));
      if(featured){
        assert.match(featured,/<article\b[^>]*>\s*<h3\b/);
        assert.ok(featured.includes('>'+name+'</h3>'),skill.slug);
        assert.equal((featured.match(/<(?:a|button)\b/g)||[]).length,1,skill.slug);
        assert.match(featured,/>See how it works<\/span>/);
        assert.match(featured,/<a class="library-card-link"[^>]+><span[^>]+>See how it works<\/span><\/a>/);
        assert(featured.indexOf('>'+category+'</p>')<featured.indexOf('<strong>Example</strong> '+copy.examples[skill.slug]),skill.slug);
      }
      assert.ok(library.includes('>'+category+'</option>'),skill.family);
      assert((await readFile(join(destination,path),'utf8')).includes(`<h2 id="story-title" tabindex="-1">${name}</h2>`),skill.slug+' example should open on the skill name');
    }
    for(const item of workflows){
      const link='workflows/'+item.slug+'/index.html';
      const matching=cards.filter(card=>card.includes('href="'+link+'#story-title"'));
      assert.equal(matching.length,1);
      assert(matching[0].includes('data-family="'+item.family.replaceAll('&','&amp;')+'"'));
      assert(html.includes('data-setup="'+link+'#use-it"'));
      const guide=await readFile(join(destination,link),'utf8');
      assert(guide.indexOf('data-start-here')>=0&&guide.indexOf('data-start-here')<guide.indexOf('data-get-one'),item.slug);
      assert.doesNotMatch(guide,bulkDownload);
      assert(guide.includes(`https://accounts.lazo.tools/signup?product=power-chords&amp;workflow=${item.slug}`));
      assert(guide.includes('id="use-it"')&&guide.includes('id="dots-'+item.slug+'"'));
    }
    assert.match(html,/href="library.html"/);
    const nav=html.match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav,'Main navigation must exist');
    assert.deepEqual([...nav.matchAll(/<a\b[^>]*>([^<]+)<\/a>/g)].map(match=>match[1]),['Skills','How it works']);
    assert.match(html,/href="#pc-setup" data-open-setup>Use a skill/);
    assert(!nav.includes('ReverseReel'),'Individual capability names must never appear in site navigation');
    for(const item of capabilities)assert(!nav.includes(item.name),`Capability ${item.name} must not appear in navigation`);
    assert.match(html,/href="capabilities\/customer-problem-discovery\/index.html#story-title"/);
    assert(html.indexOf('id="pc-how"')<html.indexOf('id="pc-capabilities"'));
    for(const page of [html,library]){
      assert.match(page,/href="catalog-[a-f0-9]{12}\.css"/);
      assert.match(page,/href="first-visit-[a-f0-9]{12}\.css"/);
      assert(!page.includes('{{'));
    }
    assert(library.includes('data-more')&&library.includes('data-expand'));
    assert(!/<h[1-6][^>]*>ReverseReel<\/h[1-6]>/i.test(html),'Capability-specific names belong in catalog content, not page headings');
    assert(!/52 capabilities|52 repos/i.test(html));
    assert(!html.includes('href="workroom.html"'));
    for(const item of capabilities){
      const page=await readFile(join(destination,'capabilities',item.slug,'index.html'),'utf8');
      assert(page.includes(`https://accounts.lazo.tools/signup?product=power-chords&amp;workflow=${item.slug}`));
      assert(!page.includes('href="../../workspace.html'));
      assert(page.includes('href="../../library.html">Skills'));
      assert(page.includes('href="../../library.html">All skills'));
      assert(page.includes('data-brand="power-chords"'));
      assert(page.includes('name="color-scheme" content="light"'));
      assert(page.includes(item.name.replaceAll('&','&amp;')));
      assert(page.includes('id="workflow"'));
      const hasTemplate = ['customer-problem-discovery','interactive-prototype-construction',
        'rapid-application-prototyping','hypothesis-and-experiment-design'].includes(item.slug);
      for (const marker of ['href="#template"', 'id="template"', 'data-copy-template', 'data-download-template', 'workflow-template-']) {
        assert.equal(page.includes(marker), hasTemplate, item.slug + ' ' + marker);
      }
      assert(page.includes('href="#demo"')&&page.includes('data-app="'+item.id+'"'));
      const order=['class="wf-hero"','id="demo"','id="use-cases"','id="story-title"','id="comparison"','id="use-it"','id="example"','id="commands"','id="checks"'];
      assert(order.every((part,i)=>page.includes(part)&&(!i||page.indexOf(part)>page.indexOf(order[i-1]))));
      assert.equal((page.match(/class="guide-step"/g)||[]).length,3);
      assert.equal((page.match(/<svg class="guide-art"/g)||[]).length,2);
      assert.doesNotMatch(page,/skill-live|live-eval|data-run-start|passing live result|live evaluation|live run|live case passed|full-run check/i);
      assert.equal((page.match(/class="output-art"/g)||[]).length,item.outputs.length);
      assert.equal((page.match(/type="checkbox" autocomplete="off"/g)||[]).length,3);
      assert.match(page, /<details class="guide-more"><summary>Templates, commands and review checks<\/summary>/);
      assert.match(page, /class="value-proof"/);
      assert.match(page,/<pre class="wf-starter" id="pc-example-prompt">[^<]+<\/pre>/);
      assert.equal(page.match(/data-copy-prompt/g)?.length,1);
      assert.equal(page.match(/<dd>/g)?.length,item.inputs.length);
      assert.match(page,/<section class="wf-method" id="workflow"/);
      assert(page.indexOf('id="pc-example-prompt"')<page.indexOf('id="workflow"'));
      assert(page.includes('data-command-filter')&&page.includes('data-review-count'));
      assert.match(page,/app-demo-[a-f0-9]{12}\.css/);
      assert.equal((page.match(/data-sample hidden/g)||[]).length,1);
      assert(page.includes('data-restart') && page.includes('data-toggle'));
      assert(page.includes('Illustrated workflow'));
      assert(!page.includes('data-demo-toggle'));
      assert(!page.includes('Download GIF'));
      assert(!page.includes('Play workflow GIF'));
      assert(page.includes(`src="../../assets/capability-demos/${item.slug}.png?v=`));
      assert(page.includes('data-reduced-poster'));
      assert.match(page, /src="\.\.\/\.\.\/analytics-[a-f0-9]{12}\.js"/);
      assert.match(page, /href="\.\.\/\.\.\/brand-theme-[a-f0-9]{12}\.css"/);
      assert(!/pinned upstream|Your fork/.test(page));
      const svg=page.match(/<svg class="skill-art"[^>]*>[\s\S]*?<\/svg>/)?.[0];
      assert(svg,item.slug+' needs a guide illustration');
      if(html.includes('href="capabilities/'+item.slug+'/index.html#story-title"'))assert(html.includes(svg),'Featured card illustration must match the guide');
      assert(svg.includes('id="dots-'+item.id+'"'));
      assert.equal(new Set([...page.matchAll(/<pattern id="([^"]+)"/g)].map(m=>m[1])).size,(page.match(/class="skill-art"/g)||[]).length);
      assert.match(svg,/viewBox="0 0 320 136"/);
      assert.doesNotMatch(svg,/<script|<foreignObject|href=|undefined|NaN/);
      const drawing=svg.replaceAll('dots-'+item.id,'dots');
      assert(!covers.has(drawing),'Each workflow needs a distinct illustration');
      covers.add(drawing);
      const journey=page.match(/<ol class="wf-journey"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
      assert(journey,item.slug);
      for(const label of (item.id==="45"?["Your offer","Campaign outline"]:[item.inputs[0],item.outputs[0]].map(plainLabel)))assert(journey.includes('<strong>'+label.replaceAll('&','&amp;')+'</strong>'));
      const art=[...journey.matchAll(/<svg class="wf-spot"[\s\S]*?<\/svg>/g)].map(m=>m[0]);
      assert.equal(new Set(art).size,3,item.slug);
      assert(!journeys.has(art.join('')),'Each guide needs its own visual sequence');
      journeys.add(art.join(''));
      for(const id of ['inputs-heading','workflow','outputs-heading']){
        assert(journey.includes('href="#'+id+'"')&&page.includes('id="'+id+'"'));
      }
      assert.equal((page.match(/class="wf-spot"/g)||[]).length,3);
      assert.equal((page.match(/class="setup-gif"/g)||[]).length,2);
      for(const scene of ['download','chat'])assert(page.includes('data-scene="../../assets/setup/'+scene+'"'));
      assert.doesNotMatch(page,/github\.com|assets\/setup\/[^"]+\.gif/i);
      assert.equal((page.match(/data-app-name=/g)||[]).length,4);
      assert(page.includes('data-get-one'));
      assert.doesNotMatch(page,bulkDownload);
      assert(page.includes('../../index.html?capability='+item.slug+'#pc-setup'));
      assert.doesNotMatch(journey,/<script|<foreignObject|undefined|NaN/);
      assert(page.includes('data-workflow-agent'));
      assert(page.includes('What to bring'));
      assert(page.includes('What you’ll get'));
      const masks=await readFile(join(root,'landing/workflow-icons.css'),'utf8');
      for(const match of page.matchAll(/wf-icon-([a-z0-9-]+)/g)){assert(masks.includes('.wf-icon-'+match[1]+'{mask-image:'),`Missing icon ${match[1]}`);await stat(join(destination,'assets/workflow-icons',match[1]+'.svg'));}
      for(const suffix of ['.png','-mobile.png']){
        assert(page.includes(item.slug+suffix),item.slug+suffix);
        assert((await stat(join(destination,'assets/capability-demos',item.slug+suffix))).size>1000);
      }
      const gif=await readFile(join(destination,'assets/capability-demos',item.slug+'.gif'));
      assert.equal(gif.toString('ascii',0,6),'GIF89a');
      assert(!gif.includes(Buffer.from('NETSCAPE2.0')),'Skill GIFs must finish after one pass');
      for(const match of page.matchAll(/(?:href|src|data-gif|data-poster)="([^"#]+)"/g)){
        if(isLocalAsset(match))await stat(resolve(destination,'capabilities',item.slug,match[1].split(/[?#]/)[0]));
      }
      await assert.rejects(stat(join(destination,'downloads',item.slug+'.md')),error=>error.code==='ENOENT','Workflow files must be served by the verified account service.');
    }
    for(const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
      if(isLocalAsset(match))await stat(join(destination,match[1].split(/[?#]/)[0]));
    }
    await buildLanding(destination,{hosted:true});
    await assert.rejects(stat(join(destination,'verification.html')),{code:'ENOENT'});
    assert.doesNotMatch(await readFile(join(destination,'workspace.html'),'utf8'),/verification\.html/);
    assert(!(await readFile(join(destination,'index.html'),'utf8')).includes('href="workspace.html'));
  }finally{await rm(destination,{recursive:true,force:true});}
});
test('the same portable capability installs into each advertised agent and a custom destination',async()=>{
  const directory=await mkdtemp(join(tmpdir(),'power-chords-platforms-'));
  const destinations={claude:'.claude/skills',codex:'.agents/skills',cursor:'.cursor/skills',gemini:'.gemini/skills'};
  try{
    for(const [agent,folder] of Object.entries(destinations)){
      const result=spawnSync(process.execPath,['scripts/capabilities-cli.mjs','install','prd-and-specification-writing','--agent',agent,'--project',directory],{cwd:root,encoding:'utf8'});
      assert.equal(result.status,0,result.stderr);
      await stat(join(directory,folder,'power-chords-prd-and-specification-writing/SKILL.md'));
    }
    const result=spawnSync(process.execPath,['scripts/capabilities-cli.mjs','install','prd-and-specification-writing','--dest',join(directory,'custom')],{cwd:root,encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    await stat(join(directory,'custom/power-chords-prd-and-specification-writing/SKILL.md'));
  }finally{await rm(directory,{recursive:true,force:true});}
});
