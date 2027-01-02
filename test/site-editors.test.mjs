import practice from '../gui/practice.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {mkdtemp,rm,cp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
import {join} from 'node:path';
import {root,catalog} from '../scripts/gui-build.mjs';
import {defaults,helpers,validate,evaluate} from '../gui/helpers.js';

const read=path=>readFileSync(join(root,path),'utf8');
const page=path=>read('site/'+path);
const href=slug=>'editor.html#'+slug;

// Check the visible answer, not just that something changed in the DOM.
const answers=[
 '1 matching quote','160','Orchard Room','Champion Unassigned','Findings without support 1',
 'Pages in plan 52','North Gate Room 4A','2 links · Leela','Returns go to the help desk','1 of 1',
 'Shop Packed Flagged','Blocked by Sync position','1 option included','+5 percentage points','seat, requestId',
 'Pickup ₹0','Calls store, refresh','Affected consumers 4','0 recorded mismatches','Ready for review',
 'Single column','Confirm this slot','Admit guest (retry)','40 mm too wide','Review shortlist',
 '+16 h','Missing Select item','2 steps','Read · Blocked','2 groups',
 'Mean across 3 69','Returned 320 · 32%','1 / 1 passed','T+6','83.60',
 'Contribution per unit 75.00','2 overdue','9 h short','1 of 3 cues','00:08',
 'Bridge take','00:15','Missing','Ready for review','WhatsApp draft',
 'Projected change +0','Roles shown 1 of 3','01:00','No eligible site','3 highlighted',
 '1 of 3 highlighted','1 flagged'
];
const extraAnswers={'no-ai-slop':'18 stores',prism:'Evidence gap','reel-to-knowledge':'Finish with fresh herbs'};

test('every published skill has a working editor with a distinct interactive example',()=>{
 const html=page('editor.html');
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/id="skill-guide"/);
 const source=page(html.match(/<script defer src="(editor-[a-f0-9]+\.js)"/)[1]);
 new Script(source);
 assert.doesNotMatch(html+source,/Live evaluation|Run with agent|reviewPanel\(|api\/runtime\/actions|manual-review|data-tab="checks"/i);
 // Exercise the actual shipped registry without starting the DOM host.
 const boundary=source.indexOf(read('gui/app.js'));
 assert(boundary>0);
 const packed=new Script(source.slice(0,boundary)+'return {catalog,tools,resolveSkill,brief,activityFor};})();').runInNewContext({URL});
 assert.equal(packed.catalog.length,catalog.length);
 assert.equal(Object.keys(packed.tools).length,catalog.length);
 const tasks=new Set();
 for(const {slug,key} of catalog){
  const record=packed.resolveSkill(packed.catalog,slug);
  assert.equal(record.key,key,slug);
  assert(!('live' in record||'cases' in record||'history' in record));
  const tool=packed.tools[key];
  assert(tool.fields.length>0,slug);
  const sample=defaults(tool),activity=packed.activityFor(key,sample);
  const {start,controls,title,task,feedback}=activity;
  assert(title&&task&&!tasks.has(title),slug);
  tasks.add(title);
  assert(!validate(tool,start),slug);
  assert(controls.length>=2,slug);
  const observe=v=>tool.render(v,helpers())+' '+feedback(v);
  const initial=observe(start);
  let next;
  for(const control of controls){
   const field=control.key;
   assert(Object.hasOwn(sample,field),slug);
   const values=control.choices?.map(x=>x[1])||[control.min,control.max];
   let changed=false;
   for(const value of values){
    const state={...start,[field]:value};
    assert(!validate(tool,state),slug+' / '+field);
    assert(feedback(state).trim()&&!/NaN|undefined/.test(feedback(state)),slug);
    if(observe(state)!==initial){changed=true;next=state;}
   }
   assert(changed,slug+' / '+field+' must change the outcome or explanation');
  }
  const message=packed.brief(record,tool,next);
  assert(message.includes(record.invocation)&&message.includes('Do not take external actions.'),slug);
  for(const field of tool.fields)assert(message.includes(field.label+'\n> '),slug);
  assert(record.outputs.every(item=>message.includes(item)),slug);
  const [practiceField,change,action,lesson]=record.first;
  assert(action&&lesson);
  const example={...sample,[practiceField]:change};
  assert(!validate(tool,example),slug);
  const expected=answers[Number(key)-1]||extraAnswers[key];
  const result=tool.render(example,helpers()).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  assert(expected&&result.includes(expected),slug+' expected '+expected);
  if(key==='32')assert.match(lesson,/32 out of every 100/);
  const [scene,exercise,edit]=practice[key];
  assert.deepEqual([...record.practice],[scene,exercise]);
  const edited={...example,[practiceField]:edit};
  assert(!validate(tool,edited),slug+' follow-up must work');
  assert.notEqual(tool.render(edited,helpers()),tool.render(example,helpers()),slug+' follow-up result');
  const plain=packed.brief(record,tool,edited,false);
  assert(plain.includes(record.name)&&!plain.includes(record.invocation),slug+' without an installation');
  assert(plain.includes('Do not take external actions.'),slug);
  for(const f of tool.fields)assert(plain.includes(f.label+'\n> '),slug);
  if(key==='02'){
   assert.match(tool.render(start,helpers()),/120/);
   assert.match(tool.render({...start,rate:20},helpers()),/160/);
   assert.match(feedback({...start,rate:20}),/10 orders over/);
   assert.match(feedback({...start,reach:1000}),/Exactly 150/);
  }
  for(const check of evaluate(record,tool,packed.catalog))assert(check.pass,slug+' / '+check.name);
 }
});

test('featured and library cards lead to their examples, and guide controls lead to their editors',()=>{
 const home=page('index.html'),library=page('library.html'),notes=page('third-party-notices.html');
 const cardsFrom=html=>[...html.matchAll(/<article class="capability-card"[\s\S]*?<\/article>/g)].map(([card])=>card);
 const featured=cardsFrom(home), libraryCards=cardsFrom(library);
 assert(featured.length);
 assert.equal(libraryCards.length,catalog.length);
 for(const card of featured){
  assert.match(card,/<article\b[^>]*>\s*<h3\b/);
  assert.equal((card.match(/<a\b/g)||[]).length,1);
  assert.match(card,/href="(?:capabilities|workflows)\/[^/]+\/(?:index\.html)?#story-title"/);
 }
 for(const {slug,id} of catalog){
  const guidePath=(id?'capabilities/':'workflows/')+slug+'/index.html';
  const paths=[guidePath,guidePath.replace(/index\.html$/,'')];
  const card=libraryCards.find(card=>paths.some(path=>card.includes('href="'+path+'#story-title"')));
  assert(card,slug);
  assert.equal((card.match(/<a\b/g)||[]).length,1,slug);
  assert(home.includes('data-editor="'+href(slug)+'" value="'+slug+'"'),slug);
  const guide=page(guidePath);
  assert(guide.includes('href="../../'+href(slug)+'"'),slug);
  assert(guide.includes('<span class="first-visit">Explore an example, then try the skill in your AI app with your own information.</span>'),slug);
  if(!id)continue;
  assert(notes.includes('href="'+href(slug)+'"'),slug);
  const related=[...guide.matchAll(/<article><a href="\.\.\/([^/]+)\/(?:index\.html)?"[\s\S]*?<\/article>/g)];
  assert(related.length,slug);
  for(const [card,other] of related)assert(card.includes('href="../../'+href(other)+'"'),slug+' to '+other);
 }
});

test('release lists link each historical skill to a registered editor',()=>{
 for(const file of readdirSync(join(root,'data/releases')).filter(f=>f.endsWith('.json'))){
  const release=JSON.parse(read('data/releases/'+file));
  const html=page('updates/'+release.date+'/index.html');
  for(const {slug} of release.skills){
   assert(catalog.some(c=>c.slug===slug),slug);
   assert(html.includes('href="../../'+href(slug)+'"'),slug);
  }
 }
});

test('hosted Workroom and the legacy Prism URL open the hosted editor',async t=>{
 const cwd=await mkdtemp(join(tmpdir(),'pc-hosted-editor-'));
 t.after(()=>rm(cwd,{recursive:true,force:true}));
 for(const dir of ['public','landing'])await cp(join(root,dir),join(cwd,dir),{recursive:true});
 execFileSync(process.execPath,[join(root,'scripts/build-hosted.mjs')],{cwd});
 const hosted=file=>readFile(join(cwd,'dist',file),'utf8');
 for(const file of ['workroom.html','agents/prism.html']){
  const html=await hosted(file);
  assert(html.includes('editor.html#prism'));
  assert(!html.includes('/agents/prism/workspace'));
 }
 assert((await hosted('editor.html')).includes('Use in a chat'));
 assert(!(await hosted('sitemap.xml')).includes('/agents/prism.html'));
});
