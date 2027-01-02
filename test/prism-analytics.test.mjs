import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {prismMetricsFrame} from '../scripts/prism-sync.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const base='https://powerchords.lazo.tools/workflows/prism/';
const script=read('landing/prism-events.js');
const shared=read('landing/analytics.js');
const measurement=shared.match(/\bG-[A-Z0-9]{8,12}\b/)[0];

test('The hosted GA document pins its code and uses the shared destination. Offline pages stay offline',async()=>{
 const frame=read('site/workflows/prism/metrics.html');
 assert.equal(frame,await prismMetricsFrame(import.meta.dirname+'/..'));
 const code=frame.match(/<script>([\s\S]+)<\/script>/)[1];
 assert(frame.includes('sha256-'+createHash('sha256').update(code).digest('base64')));
 assert(frame.includes(measurement));
 assert.doesNotMatch(code,/\b(?:localStorage|sessionStorage|querySelector|document\.referrer|innerHTML|fetch)\b/);
 for(const name of ['learn.html','Prism.html']){
  const html=read('site/workflows/prism/'+name);
  assert(html.includes('frame-src '+base+'metrics.html'));
  assert(html.includes('prismAnalytics(book)'));
  assert(!html.includes('googletagmanager.com'));
 }
 for(const name of ['landing/prism-learn.html','skills/prism/Prism.html']){
  assert.doesNotMatch(read(name),/prismAnalytics|googletagmanager|prismHit/);
 }
});

test('Event allowlist covers the public catalogues and rejects fields outside the schema',()=>{
 const ctx={};
 vm.runInNewContext(script,ctx);
 const learn=read('landing/prism-learn.html');
 const courses=JSON.parse(learn.match(/const catalogue=(.*);/)[1]);
 const business=JSON.parse(learn.match(/const businessData=(.*);/)[1]);
 const workbook=JSON.parse(read('skills/prism/references/curriculum.json'));
 for(const {id} of [...courses,...business.lessons,...workbook.lessons,...workbook.drills]){
  assert(ctx.validPrismEvent('prism_framework_view',id,0),id);
 }
 for(const id of ['TF-999','BA99','a note','help/anything','https://example.org',{},'S01#private']){
  assert.equal(ctx.validPrismEvent('page_view',id,0),false);
 }
 for(const step of [-1,21,'2',{},NaN])assert.equal(ctx.validPrismEvent('prism_activity_exit','help',step),false);
 assert.equal(ctx.validPrismEvent('answer','help',1),false);
 assert.equal(ctx.validPrismScreen('pair=private'),false);
});

function fixture(){
 const scripts=[];
 const ctx=vm.createContext({URL,navigator:{},parent:{},location:{href:base+'metrics.html'},
  document:{cookie:'lazo_ga_consent=granted',head:{append:s=>scripts.push(s)},createElement:()=>({})}});
 ctx.window=ctx;
 const frame=read('site/workflows/prism/metrics.html');
 vm.runInContext(frame.match(/<script>([\s\S]+)<\/script>/)[1],ctx);
 return {ctx,scripts,events:()=>ctx.dataLayer.filter(row=>row[0]==='event').map(row=>row[1])};
}
test('The transport sends only fixed attributes and never auto-sends page views',()=>{
 const {ctx,scripts,events}=fixture();
 assert.equal(scripts.length,0);
 assert(ctx.startPrismTag('worksheet'));
 assert.equal(ctx.startPrismTag('worksheet'),false);
 assert.equal(scripts.length,1);
 assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+measurement);
 assert.equal(ctx.dataLayer.find(x=>x[0]==='config')[2].send_page_view,false);
 assert.equal(events().length,0);
 ctx.prismHit('page_view','lesson','TF-003',0,{answer:'private-marker'});
 ctx.prismHit('prism_resume','private-marker','TF-003',0);
 ctx.prismHit('prism_sync_error','lesson','private-marker',0);
 ctx.prismHit('prism_activity_step','lesson','TF-003','private-marker');
 ctx.document.cookie='lazo_ga_consent=denied';
 ctx.prismHit('page_view','lesson','TF-003',0);
 assert.deepEqual(Array.from(events()),['page_view']);
 assert.equal(ctx.dataLayer.at(-1)[2].page_location,base+'learn.html');
 assert.equal(ctx.dataLayer.at(-1)[2].page_referrer,'');
 assert.doesNotMatch(JSON.stringify(ctx.dataLayer),/private-marker/);
});

function app({cookie='lazo_ga_consent=granted',search='',navigator={}}={}){
 const {ctx:tag,events}=fixture();
 const listeners={};
 let render,frames=0;
 const stage={querySelector:()=>null};
 const document={
  cookie,hidden:false,getElementById:()=>stage,
  createElement:()=>({contentWindow:tag,setAttribute(){},addEventListener(k,fn){this[k]=fn},remove(){}}),
  body:{append(el){frames++;el.load()}},addEventListener(){}
 };
 const route={page:'home'};
 const window={addEventListener(k,fn){listeners[k]=fn}};
 const location={origin:'https://powerchords.lazo.tools',pathname:'/workflows/prism/learn.html',search,hash:'#pair=private-marker'};
 const ctx={document,window,navigator,location,URLSearchParams,route,byRoute:{frame:{id:'TF-001'}},
  localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){render=fn}observe(){}}};
 vm.runInNewContext(script+'\n'+read('landing/prism-analytics.js')+'\nprismAnalytics(false);',ctx);
 return {route,document,frames:()=>frames,events:()=>Array.from(events()),render:()=>render(),listeners};
}
test('One page view per route. No duplicates on redraw or focus. No collection after withdrawal',()=>{
 const appState=app(),{render,route,events,listeners}=appState;
 render();render();listeners.focus();
 Object.assign(route,{page:'lesson',id:'frame'});render();render();
 route.page='exercise';render();render();
 route.page='home';render();
 assert.deepEqual(events(),['page_view','page_view','prism_framework_view','page_view','prism_exercise_start','prism_activity_exit','page_view']);
 appState.document.cookie='lazo_ga_consent=denied';
 listeners.focus();route.page='practice';render();
 assert.equal(events().length,7);
});
test('Opt-outs, ambiguous consent, privacy signals and test traffic never load the tag',()=>{
 for(const options of [{cookie:'lazo_ga_consent=denied'},{cookie:'lazo_ga_consent=granted; lazo_analytics_excluded=true'},
  {cookie:'lazo_ga_consent=granted; lazo_analytics_optout=true'},{cookie:'lazo_ga_consent=granted; lazo_ga_consent=denied'},
  {navigator:{doNotTrack:'1'}},{navigator:{globalPrivacyControl:true}},{navigator:{webdriver:true}},{search:'?analytics=off'}]){
  const state=app(options);
  assert.equal(state.frames(),0);
  assert.equal(state.events().length,0);
 }
});
