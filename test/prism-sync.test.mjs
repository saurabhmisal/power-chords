import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sync=read('landing/prism-sync.js');
const rules=read('firebase/prism-sync/firestore.rules');
const origins=['https://identitytoolkit.googleapis.com','https://securetoken.googleapis.com','https://firestore.googleapis.com'];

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
