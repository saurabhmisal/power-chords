import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPowerChordsServer} from '../src/server.mjs';

// Exercise the real request handler without a socket. This also runs in sandboxes
// that prohibit listen(). A browser and transport smoke test remain separate checks.
function request(server,path,{method='GET',headers={},body,host='127.0.0.1:43991'}={}){
 return new Promise((resolve,reject)=>{
  const req=Readable.from(body===undefined?[]:[Buffer.from(JSON.stringify(body))]);
  Object.assign(req,{url:path,method,headers:{host,...headers}});
  let status=200,responseHeaders={};
  const res={writeHead(code,head){status=code;responseHeaders=head;},end(bytes=''){
   const text=Buffer.isBuffer(bytes)?bytes.toString('utf8'):String(bytes);
   resolve({status,headers:responseHeaders,text,json:()=>JSON.parse(text)});
  }};
  try{server.emit('request',req,res);}catch(error){reject(error);}
 });
}

test('Prism routes preserve sessions, origins, controls and downloadable outputs without a network transport',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'pc-prism-routes-'));
 const app=createPowerChordsServer({port:43991,databaseFile:join(directory,'powers.sqlite'),storageDir:directory});
 t.after(async()=>{app.db.close();await rm(directory,{recursive:true,force:true});});
 const base='http://127.0.0.1:43991';
 assert.equal((await request(app.server,'/api/agents')).status,401);
 assert.equal((await request(app.server,'/agents/prism',{host:'unrelated.example'})).status,403);
 const page=await request(app.server,'/agents/prism');assert.equal(page.status,200);assert.match(page.text,/See the decision clearly/);
 assert.match(page.headers['Content-Security-Policy'],/script-src 'self'/);
 const ui=await request(app.server,'/agents/prism/workspace');
 assert.equal(ui.status,200);assert.match(ui.text,/Prism · Power Chords/);
 assert.match(ui.headers['Content-Security-Policy'],/connect-src 'none'/);
 const cookie=page.headers['Set-Cookie'].split(';')[0],headers={cookie,origin:base,'content-type':'application/json'};
 const send=(path,body,origin=base)=>request(app.server,'/api/agents'+path,{method:'POST',headers:{...headers,origin},body});
 const catalog=(await request(app.server,'/api/agents',{headers})).json();assert.equal(catalog.agents[0].name,'Prism');assert.equal(catalog.coverage.counts.cards,22);
 assert.equal((await send('/prepare',{question:'AI evaluation'},'https://unrelated.example')).status,403);
 const prepared=(await send('/prepare',{question:'/prism decide How should we evaluate an AI product?'})).json();
 assert.equal(prepared.status,'prepared_for_model');assert(prepared.knowledge.trace.selected_card_ids.includes('C11'));
 const sourceRun=await send('/run',{question:'/prism refresh'});assert.equal(sourceRun.status,201);
 const saved=sourceRun.json();assert.equal(saved.model_calls,0);assert.equal(saved.external_actions,false);
 const artifact=await request(app.server,saved.download,{headers});assert.equal(artifact.status,200);assert.match(artifact.text,/Unpublished research backlog/);
 assert.equal((await send('/product-sense/toggle',{enabled:false})).status,200);
 assert.equal((await send('/prepare',{question:'AI evaluation'})).status,400);
 assert.equal((await send('/product-sense/toggle',{enabled:true})).status,200);
 const unknown=await send('/prepare',{agentId:'unknown',question:'AI evaluation'});assert.equal(unknown.status,400);
 assert.equal((await request(app.server,'/agents/prism.js')).headers['Content-Type'],'text/javascript; charset=utf-8');
 assert.equal((await request(app.server,'/agents/prism.css')).headers['Content-Type'],'text/css; charset=utf-8');
 // Existing Workroom stays reachable through the same session and origin checks.
 const workroom=(await request(app.server,'/api/workroom',{headers})).json();assert.equal(workroom.workflows.length,4);
 const oldRun=await request(app.server,'/api/workroom/run',{method:'POST',headers,body:{workflowId:'product-decision',context:'Customers describe an AI assistant that returns incorrect answers. We need to evaluate real tasks before launch.'}});
 assert.equal(oldRun.status,201);assert.equal(oldRun.json().external_actions,false);
});
