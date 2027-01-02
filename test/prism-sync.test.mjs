import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sync=read('landing/prism-sync.js');
const rules=read('firebase/prism-sync/firestore.rules');
const origins=['https://identitytoolkit.googleapis.com','https://securetoken.googleapis.com','https://firestore.googleapis.com'];

test('The public landing page leads into the online sync guide and identifies the offline limit',()=>{
 const page=read('site/workflows/prism/index.html');
 assert.match(page,/href="learn\.html#sync">sync another device/);
 assert.match(page,/Downloaded copies save only in that browser/);
});

test('The setup guide distinguishes sending, receiving, unfinished setup and a return visit',()=>{
 // Exercise the real dialog builder without starting a network connection.
 const node=()=>({children:[],append(el){this.children.push(el)},replaceChildren(){this.children=[]},setAttribute(){}});
 const dialog=node();
 const ctx=vm.createContext({dialog,document:{createElement:node},view:'main',link:null,pendingPair:null,notice:'',conflict:null,invitation:null,state:'Sync devices',keys:{},fromStorage:()=>null});
 const block=(start,end)=>sync.slice(sync.indexOf(start),sync.indexOf(end,sync.indexOf(start)));
 vm.runInContext('let status;\n'+block('function add(','const toggle=')+block('function option(','function syncButton(')+block('function steps(','async function perform('),ctx);
 const labels=()=>dialog.children.map(n=>n.textContent);
 const choose=label=>dialog.children.find(n=>n.textContent===label).onclick();
 ctx.panel();
 assert.equal(dialog.children.find(n=>n.className==='sync-steps').children.length,3);
 assert(labels().includes('Create pairing code'));
 choose('My answers are on another device');
 assert(labels().includes('Bring your answers here'));
 assert(!labels().includes('Create pairing code'));
 choose('Back');
 ctx.pendingPair={};ctx.fromStorage=()=>({});ctx.panel();
 assert(labels().includes('Connect this device'));
 assert(dialog.children.some(n=>n.className==='sync-caution'&&n.textContent.includes('replaces')));
 ctx.pendingPair=null;ctx.link={count:1};ctx.panel();
 assert(labels().includes('Finish connecting your devices'));
 ctx.link.count=2;ctx.panel();
 assert(labels().includes('Your devices are connected'));
 assert(labels().includes('Connect another device'));
 const steps=dialog.children.find(n=>n.className==='sync-steps').children;
 assert.match(steps[0].children[1].textContent,/Synced/);
 assert.match(steps[1].children[1].textContent,/Resume/);
 ctx.view='invalid';ctx.link=null;ctx.panel();
 assert(labels().includes('Get a new code'));
 assert(!labels().includes('Connect this device'));
});

test('Hosted pairing only permits the required Firebase endpoints and pins both inline scripts',()=>{
 for(const file of ['learn.html','Prism.html']){
  const page=read('site/workflows/prism/'+file);
  const csp=page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(csp.match(/connect-src ([^;]+)/)[1],origins.join(' '));
  assert(!csp.match(/script-src [^;]*unsafe/));
  const scripts=[...page.matchAll(/<script(?: data-prism-sync)?>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,2);
  for(const [,body] of scripts){
   assert(csp.includes("'sha256-"+createHash('sha256').update(body).digest('base64')+"'"));
   assert.doesNotThrow(()=>new Function(body));
  }
  assert(!page.includes('<script src='));
  assert(page.includes('name="referrer" content="no-referrer"'));
  assert(scripts[1][1].includes(sync.trim()));
 }
 for(const source of ['landing/prism-learn.html','skills/prism/Prism.html']){
  assert.doesNotMatch(read(source),/prism-device-sync|firestore\.googleapis\.com/);
 }
});

function harness(){
 const ctx={crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,Uint8Array,location:{protocol:'https:',href:'https://example.org/prism/learn.html',pathname:'/prism/learn.html'},URL};
 const head=sync.slice(0,sync.indexOf('const database='));
 vm.runInNewContext(head+'\nObject.assign(globalThis,{seal,openBox,random,fingerprints});})();',ctx);
 return ctx;
}
test('Drafts are encrypted before upload, authenticated to the workspace and round-trip on another device',async()=>{
 const a=harness(),b=harness();
 const link={secret:a.random(32),owner:'demo'};
 const draft={active:'learn',version:1,learn:JSON.stringify({help:{problem:'Walk by the lake'},practice:{},business:{answers:{}}}),workbook:null};
 const message=await a.seal(link,draft);
 assert(!message.includes('Walk by the lake'));
 assert.notEqual(message,await a.seal(link,draft));
 const doc={fields:{box:{stringValue:message}}};
 assert.equal((await b.openBox(link,doc)).learn,draft.learn);
 await assert.rejects(b.openBox({...link,owner:'other'},doc));
 await assert.rejects(b.openBox({...link,secret:b.random(32)},doc));
});
test('Rules require authenticated membership and consume a short-lived invitation in one update',()=>{
 assert.match(rules,/allow get, delete: if paired\(\)/);
 assert.doesNotMatch(rules,/allow (list|read|write):|if true/);
 assert.match(rules,/request\.auth\.uid in resource\.data\.devices/);
 assert.match(rules,/prev\.until > request\.time\.toMillis\(\)/);
 assert.match(rules,/next\.claim == prev\.invite && next\.invite == ''/);
 assert.match(rules,/prev\.devices\.concat\(\[request\.auth\.uid\]\)/);
 assert.match(rules,/d\.box\.size\(\) <= 850000/);
});
