import {liveChecks} from '../scripts/live-checks.mjs';
import {stages} from '../scripts/live-results.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {skillCatalog} from '../scripts/skill-catalog.mjs';
import {skillReviews,validateReview} from '../scripts/skill-reviews.mjs';
import {commandList,escape,reviewSection} from '../scripts/skill-sections.mjs';
import {plainLabel} from '../scripts/capability-pages.mjs';
import {coverageFor} from '../scripts/skill-coverage.mjs';

const root=resolve(import.meta.dirname,'..');
const read=path=>readFile(join(root,path),'utf8');
const catalog=await skillCatalog(root);
const {capabilities,skills}=catalog;
const {bySlug}=await skillReviews(root,catalog);

test('every installed skill has an individual page, exact commands and two distinct review cases',async()=>{
  const library=await read('site/library.html');
  const inputs=new Set(), expected=new Set();
  for (const c of skills) {
    const path=`${c.id?'capabilities':'workflows'}/${c.slug}`;
    const page=await read('site/'+path+'/index.html');
    const review=bySlug.get(c.slug);
    const skill=(await read(c.slug==='prism'?'skills/prism/SKILL.md':path+'/SKILL.md')).match(/^name: (.+)$/m)[1];
    assert(library.includes('href="'+path+'/"'),c.slug);
    for(const section of ['workflow','commands','checks','evals']){
      assert.equal(page.split(` id="${section}"`).length,2,c.slug+' '+section);
    }
    for(const anchor of ['commands','checks'])assert(page.includes(`href="#${anchor}"`));
    assert.doesNotMatch(page,/<(?:details|summary)\b/i,c.slug);
    assert(page.includes(commandList(c,review)),c.slug+' commands stale');
    assert(page.includes(reviewSection(c,review)),c.slug+' checks stale');
    assert.doesNotMatch(page,/Test coverage and source files|class="skill-files"/i);
    for(const step of c.steps)assert(page.includes(escape(plainLabel(step))),c.slug+' step');
    const commands=page.match(/<section [^>]+id="commands"[\s\S]*?<\/section>/)[0];
    for(const host of ['Claude Code','Cursor','Antigravity','Codex CLI / IDE','Gemini CLI'])assert(commands.includes(host));
    assert.equal(commands.split(`<code>/${skill}</code>`).length-1,4,c.slug);
    assert(commands.includes(`<code>$${skill}</code>`) && commands.includes('<code>/skills</code>'));
    assert(commands.includes(`.gemini/commands/${skill}.toml`) && commands.includes('/commands reload'));
    assert(commands.includes(`<code>/power-chords:${skill}</code>`)===Boolean(c.id));
    assert(commands.includes(`<code>@${skill}</code>`)===Boolean(c.id));
    assert(!commands.includes('undefined'));
    assert.equal((page.match(/data-case-copy/g)||[]).length,2);
    for(const item of review.cases) {
      assert(!inputs.has(item.input) && !expected.has(item.expected),c.slug+' has a duplicate case');
      inputs.add(item.input);expected.add(item.expected);
      assert(page.includes(escape(item.input)) && page.includes(escape(item.expected)));
    }
  }
  assert.equal(bySlug.size,skills.length);
  assert.equal(inputs.size,skills.length*2);
});

test('every live panel identifies the same full run and excludes any older follow-up',async()=>{
  const full=JSON.parse(await read('data/skill-live-results.json'));
  const passed=full.results.filter(r=>r.stage==='complete').length;
  for(const row of full.results){
    const page=await read('site/capabilities/'+row.slug+'/index.html');
    assert.equal(page.split('data-run-start="'+full.started+'"').length,2,row.id);
    assert(page.includes('data-run-end="'+full.finished+'"'));
    assert(page.includes(passed+'/'+full.results.length+' passed in the full run'));
    if(row.stage==='complete'){
      assert(page.includes('datetime="'+row.completed+'"'));
      assert(!page.includes('Live follow-up')&&!page.includes('Earlier full run'));
    }
  }
});

test('incomplete, repeated and misassigned cases fail the build',()=>{
  const c=capabilities[0],review=bySlug.get(c.slug);
  for(const change of [{slug:'wrong'},{cases:[]},{cases:[review.cases[0],review.cases[0]]},
      {checks:['','']},{coverage:{...review.coverage,limit:''}},{cases:[{},{}]}]){
    assert.throws(()=>validateReview(c,{...review,...change}),/Incomplete skill review/);
  }
});

test('each catalog page uses the same live criterion as its verifier and displays its own result',async()=>{
  assert.deepEqual([...liveChecks.keys()].sort(),capabilities.map(c=>c.id));
  assert.equal(new Set([...liveChecks.values()].map(check=>check.description)).size,52);
  assert.equal(capabilities.filter(c=>coverageFor(c.id).rejectionOnly).length,7);
  for(const c of skills){
    const review=bySlug.get(c.slug);
    const html=reviewSection(c,review);
    assert.doesNotMatch(html,/<(details|summary)\b/);
    assert.equal((html.match(/href="#evals"/g)||[]).length,1);
    assert.equal(html.includes('id="live-eval"'),Boolean(c.id));
    if(!c.id)continue;
    const {live,coverage}=review;
    assert.equal(live.id,c.id);
    assert.equal(coverage.liveCheck,liveChecks.get(c.id).description);
    const visible=html.split('<section id="evals"')[0];
    assert(visible.includes(escape(coverage.liveCheck)));
    assert(visible.includes(escape(coverage.limit)));
    assert(!visible.includes('files verified'));
    assert(html.includes(' · '+live.completed.slice(11,16)+' UTC'));
    assert(html.includes('datetime="'+live.completed+'"'));
    assert(html.includes('data-outcome="'+stages[live.stage][0].toLowerCase()+'"'));
    assert.equal(html.includes('Live follow-up'),Boolean(live.original));
    if(live.original)assert(html.includes('Earlier full run · '+stages[live.original.stage][0]));
    assert(!html.includes('no additional assertion'));
  }
});

test('the review template escapes user-visible examples and manual expectations',()=>{
  const c=capabilities[0],review=structuredClone(bySlug.get(c.slug));
  review.cases[0]={input:'<script>example</script>',expected:'A & B'};
  const html=reviewSection(c,review);
  assert(!html.includes('<script>'));
  assert(html.includes('&lt;script&gt;example&lt;/script&gt;')&&html.includes('A &amp; B'));
});
