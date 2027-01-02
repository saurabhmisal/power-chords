(function prismDeviceSync(){
// Loaded only in the hosted worksheet and workbook. No Firebase calls until the user opts in.
if(location.protocol!=='https:'&&!['127.0.0.1','localhost'].includes(location.hostname))return;
const book=location.pathname.endsWith('/Prism.html');
const root=new URL('./',location.href), keys={
 learn:'prism:learn:v1:'+root.pathname+'learn.html',
 workbook:'prism:workbook:v1:'+root.pathname+'Prism.html'
};
const prefix='prism:device-sync:v1:'+root.pathname;
const authKey=prefix+'auth', linkKey=prefix+'link';
const current=book?'workbook':'learn';
const sections=Object.keys(keys);
const fromStorage=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const put=(key,data)=>localStorage.setItem(key,JSON.stringify(data));
function readDrafts(){
 return Object.fromEntries(sections.map(k=>[k,localStorage.getItem(keys[k])]));
}
const encode=bytes=>{
 let raw='';
 for(let start=0;start<bytes.length;start+=8192)raw+=String.fromCharCode(...bytes.subarray(start,start+8192));
 return btoa(raw).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
};
const decode=text=>Uint8Array.from(atob(text.replaceAll('_','/').replaceAll('-','+')),x=>x.charCodeAt(0));
const random=n=>encode(crypto.getRandomValues(new Uint8Array(n)));
const utf8=new TextEncoder();
async function digest(value){
 return encode(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(value??''))));
}
async function fingerprints(drafts){
 return {learn:await digest(drafts.learn),workbook:await digest(drafts.workbook)};
}
// The encryption key travels in the local URL fragment. It never goes to Firebase.
const aes=secret=>crypto.subtle.importKey('raw',decode(secret),'AES-GCM',false,['encrypt','decrypt']);
async function seal(link,contents){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode(link.owner)},await aes(link.secret),utf8.encode(JSON.stringify(contents)));
 const box=encode(iv)+encode(new Uint8Array(data));
 if(box.length>850000)throw Error('too-large');
 return box;
}
async function openBox(link,doc){
 const box=doc.fields.box.stringValue;
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(box.slice(0,16)),additionalData:utf8.encode(link.owner)},await aes(link.secret),decode(box.slice(16)));
 const contents=JSON.parse(new TextDecoder().decode(data));
 if(contents.version!==1||!sections.includes(contents.active))throw Error('format');
 for(const part of sections){
  if(contents[part]===null)continue;
  const draft=JSON.parse(contents[part]);
  if(part==='learn'?!draft?.help||!draft?.practice||!draft?.business?.answers:draft?.format!=='prism-workbook-1'||!draft.state)throw Error('format');
 }
 return contents;
}
const database='projects/'+config.projectId+'/databases/(default)/documents';
const endpoint='https://firestore.googleapis.com/v1/'+database;
const pathFor=link=>'/prismSync/'+link.owner;
const str=stringValue=>({stringValue});
const num=n=>({integerValue:String(n)});
let identity=fromStorage(authKey);
async function request(url,method,body,token){
 const headers={'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 const res=await fetch(url,{method,body:body?JSON.stringify(body):undefined,headers,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error(String(res.status));
 return res.json();
}
async function login(allowNew=false){
 if(identity?.expires>Date.now()+90000)return identity;
 let data;
 if(identity?.refresh){
  const info=await request('https://securetoken.googleapis.com/v1/token?key='+config.apiKey,'POST',{grant_type:'refresh_token',refresh_token:identity.refresh});
  data={uid:info.user_id,token:info.id_token,refresh:info.refresh_token};
 }else{
  if(!allowNew)throw Error('identity');
  const info=await request('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+config.apiKey,'POST',{returnSecureToken:true});
  data={uid:info.localId,token:info.idToken,refresh:info.refreshToken};
 }
 if(!data.uid||!data.refresh||!data.token)throw Error('identity');
 data.expires=Date.now()+3500000;
 put(authKey,data);
 return identity=data;
}
async function cloud(path,method='GET',body){
 return request(endpoint+path,method,body,(await login()).token);
}
function patch(link,fields,stamp){
 const mask=Object.keys(fields).map(k=>'updateMask.fieldPaths='+k).join('&');
 const guard=stamp?'&currentDocument.updateTime='+encodeURIComponent(stamp):'';
 return cloud(pathFor(link)+'?'+mask+guard,'PATCH',{fields});
}
async function enroll(link,ticket){
 const device=await login(true);
 // The database atomically checks the unexpired invitation, consumes it, and adds only this browser.
 await cloud(':commit','POST',{writes:[{
  update:{name:database+pathFor(link),fields:{claim:str(ticket),invite:str(''),until:num(0)}},
  updateMask:{fieldPaths:['claim','invite','until']},
  updateTransforms:[{fieldPath:'devices',appendMissingElements:{values:[str(device.uid)]}}],
  currentDocument:{exists:true}
 }]});
}
function qrCanvas(text){
 const qr=qrcode(0,'M');qr.addData(text);qr.make();
 const canvas=document.createElement('canvas'),n=qr.getModuleCount(),unit=7;
 canvas.width=canvas.height=(n+8)*unit;
 canvas.setAttribute('aria-label','Scan with your phone camera to connect Prism');
 const g=canvas.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle='#131e1a';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect((x+4)*unit,(y+4)*unit,unit,unit);
 return canvas;
}

let link=fromStorage(linkKey),pendingPair=null,invitation=null,conflict=null;
let lastKnown=null,saveTimer,operation=null,notice='',lastGood=0,lastActivity=Date.now();
let state=link?'Checking…':'Sync devices';
const isPair=location.hash.startsWith('#pair=');
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#pair='))location.reload()});
if(isPair){
 const parts=location.hash.slice(6).split('.');
 history.replaceState(null,'',location.pathname+location.search);
 if(parts.length===3&&/^[A-Za-z0-9_-]{20,60}$/.test(parts[0])&&/^[A-Za-z0-9_-]{32}$/.test(parts[1])&&/^[A-Za-z0-9_-]{43}$/.test(parts[2])){
  pendingPair={owner:parts[0],ticket:parts[1],secret:parts[2]};
 }
}
function applyDraft(k,raw){
 if(raw===localStorage.getItem(keys[k]))return;
 if(raw===null)localStorage.removeItem(keys[k]);else localStorage.setItem(keys[k],raw);
 window.dispatchEvent(new StorageEvent('storage',{key:keys[k],newValue:raw}));
}
function setState(next,detail=''){
 state=next;notice=detail;
 label.textContent=next;
 const resetText=document.querySelector('#reset-dialog p');
 if(resetText)resetText.textContent=link?'This removes your worksheet answers and practice progress on all connected devices when they sync. Your Product Sense workbook stays separate.':'This removes your saved answers and practice progress from this browser. Your Product Sense workbook stays separate.';
 toggle.dataset.status=next==='Synced'?'ok':detail?'warning':'';
 toggle.setAttribute('aria-label',next==='Sync devices'?next:'Sync devices · '+next);
 if(dialog.open)status.textContent=detail||next;
}
function changeError(error){
 if(!navigator.onLine)return 'You’re offline. Changes stay here and sync when you reconnect.';
 switch(error.message){
  case 'too-large':return 'The saved work is too large to sync. Your answers are still on this device.';
  case '403':case '404':case 'identity':return 'This connection is no longer available. Keep your answers here and pair again.';
  case '429':return 'Sync has reached its limit. Your work is still saved here. Try again later.';
  case 'format':return 'This version cannot open the synced work. Your local answers are unchanged.';
  default:return 'Couldn’t sync yet. Check your connection and try again. Your work is still on this device.';
 }
}
function onError(error){
 setState(link?'Sync paused':'Sync devices',changeError(error));
}
function ensureStorage(){
 if(!crypto.subtle)throw Error('unavailable');
 const probe=prefix+'check';localStorage.setItem(probe,'1');localStorage.removeItem(probe);
}
function updateLink(value){
 if(value)put(linkKey,value);else localStorage.removeItem(linkKey);
 link=value;
}
function remember(doc,content,hashes){
 const count=doc.fields.devices.arrayValue.values.length;
 updateLink({...link,count,stamp:doc.updateTime,seen:hashes,active:content.active});
 lastKnown=readDrafts();lastGood=Date.now();conflict=null;
 if(invitation&&doc.fields.invite.stringValue!==invitation.ticket){
  invitation=null;
  if(dialog.open)panel();
 }
 setState('Synced');
}
async function createInvite(){
 ensureStorage();
 if(!link)await login(true);
 const ticket=random(24),until=Date.now()+300000;
 let doc;
 if(!link){
  const fresh={owner:identity.uid,secret:random(32)};
  const contents={version:1,active:current,...readDrafts()};
  const box=await seal(fresh,contents);
  doc=await cloud(pathFor(fresh)+'?currentDocument.exists=false','PATCH',{fields:{
   devices:{arrayValue:{values:[str(identity.uid)]}},box:str(box),claim:str(''),invite:str(ticket),until:num(until)
  }});
  link=fresh;
  remember(doc,contents,await fingerprints(contents));
 }else{
  await reconcile();
  if(conflict)return;
  doc=await patch(link,{invite:str(ticket),until:num(until)},link.stamp);
  updateLink({...link,stamp:doc.updateTime});
 }
 const url=new URL(book?'Prism.html':'learn.html',root);
 url.hash='pair='+[link.owner,ticket,link.secret].join('.');
 invitation={url:url.href,ticket,until};
 setState('Synced');
 clearTimeout(expireTimer);
 expireTimer=setTimeout(()=>{if(invitation?.ticket===ticket){invitation=null;if(dialog.open)panel()}},300000);
}
async function join(){
 ensureStorage();
 const {owner,secret,ticket}=pendingPair;
 if(link)throw Error('already');
 const next={owner,secret};
 if(!pendingPair.joined){
  await enroll(next,ticket);
  pendingPair.joined=true;
 }
 const doc=await cloud(pathFor(next));
 const content=await openBox(next,doc);
 const hashes=await fingerprints(content);
 // Consent to replacing existing drafts is obtained in the join dialog.
 for(const k of sections)applyDraft(k,content[k]);
 link=next;
 remember(doc,content,hashes);
 pendingPair=null;
 dialog.close();
 resume(content.active);
}
function resume(active){
 if(active==='workbook'){location.replace(new URL('Prism.html',root));if(book)location.reload();return}
 const draft=fromStorage(keys.learn),visit=draft?.lastVisited;
 const url=new URL('learn.html',root);
 if(visit&&['help','path','lab','agent','business-help','business-practice','lesson','exercise'].includes(visit.page)){
  const id=typeof visit.id==='string'&&/^[a-zA-Z0-9-]{1,30}$/.test(visit.id)?'/'+visit.id:'';
  url.hash=visit.page+id;
 }
 if(location.href===url.href)location.reload();else location.replace(url);
}
// Reconcile the worksheet and workbook separately. Never pick a winner silently
// if both devices edited the same draft since the last successful exchange.
async function reconcile(choice){
 const profile=fromStorage(linkKey);
 if(!profile||!link||profile.owner!==link.owner)return;
 link=profile;
 const before=readDrafts(),hashes=await fingerprints(before);
 const doc=await cloud(pathFor(link)),remote=await openBox(link,doc);
 const cloudHashes=await fingerprints(remote);
 const next={...remote};
 let upload=false;
 const changed=k=>localStorage.getItem(keys[k])!==before[k];
 if(sections.some(changed))return queueSave();
 for(const k of sections){
  if(hashes[k]===cloudHashes[k])continue;
  const here=hashes[k]!==link.seen[k],there=cloudHashes[k]!==link.seen[k];
  if(here&&there&&(!choice||conflict?.stamp!==doc.updateTime)){
   conflict={stamp:doc.updateTime};
   setState('Review changes','Both devices edited the same work. Choose which version to keep.');
   if(dialog.open)panel();
   return;
  }
  if(here&&(!there||choice==='local')){
   next[k]=before[k];next.active=k;upload=true;
  }
 }
 let saved=doc;
 if(upload){
  const box=await seal(link,next);
  if(sections.some(changed))return queueSave();
  // The write fails if a device changed this version during the transfer.
  saved=await patch(link,{box:str(box)},doc.updateTime);
 }
 const freshHashes=await fingerprints(next);
 if(fromStorage(linkKey)?.owner!==link.owner)return;
 let again=false;
 for(const k of sections){
  if(changed(k))again=true;
  else applyDraft(k,next[k]);
 }
 remember(saved,next,freshHashes);
 if(again)queueSave();
}
async function run(task){
 if(operation)return operation;
 const action=async()=>{try{await task()}catch(error){onError(error);throw error}};
 operation=navigator.locks?navigator.locks.request(prefix,action):action();
 try{await operation}finally{operation=null}
}
function queueSave(){
 if(!link||conflict)return;
 lastActivity=Date.now();
 setState('Saving…');clearTimeout(saveTimer);
 saveTimer=setTimeout(()=>check(true),850);
}
function observeEdits(){
 if(!link)return;
 try{
  const now=readDrafts();
  if(lastKnown&&sections.every(k=>now[k]===lastKnown[k]))return;
  lastKnown=now;
  queueSave();
 }catch(error){onError(error)}
}
function check(force=false){
 if(!link||conflict)return;
 if(operation){if(force){clearTimeout(saveTimer);saveTimer=setTimeout(()=>check(true),900)}return}
 if(!force&&(document.hidden||Date.now()-lastGood<5000))return;
 if(!navigator.onLine){setState('Offline','Changes will sync when this device is online.');return}
 run(()=>reconcile()).catch(()=>{});
}
async function stop(){
 await cloud(pathFor(link),'DELETE');
 updateLink(null);invitation=null;conflict=null;setState('Sync devices');
}

function add(parent,tag,text,cls){
 const node=document.createElement(tag);
 if(text)node.textContent=text;
 if(cls)node.className=cls;
 parent.append(node);return node;
}
const toggle=add(document.querySelector(book?'header':'nav.nav'),'button',null,'prism-link-button');
toggle.type='button';toggle.id='sync-devices';toggle.setAttribute('aria-haspopup','dialog');
const icon=add(toggle,'span','⇄','prism-link-icon');icon.setAttribute('aria-hidden','true');
const label=add(toggle,'span',state);
const dialog=add(document.body,'dialog',null,'prism-link');
dialog.id='sync-dialog';dialog.setAttribute('aria-labelledby','sync-heading');
let status,expireTimer,view='main',busy=false;
function show(){if(!dialog.open)dialog.showModal()}
function option(parent,text,fn,kind=''){
 const control=add(parent,'button',text,kind);
 control.type='button';control.onclick=fn;return control;
}
function panel(){
 dialog.replaceChildren();
 const top=add(dialog,'div',null,'sync-top');
 add(top,'span','Prism  /  Device sync');
 const close=option(top,'×',()=>dialog.close(),'sync-close');
 close.setAttribute('aria-label','Close sync');
 const title=add(dialog,'h2');title.id='sync-heading';
 const paragraph=(text,cls)=>add(dialog,'p',text,cls);
 const action=(label,fn,cls='sync-primary')=>option(dialog,label,fn,cls);
 if(pendingPair){
  title.textContent='Continue on this device';
  if(link){
   paragraph('This browser already has a sync connection. Open your saved work or disconnect it before using a different link.');
   action('Open my work',()=>{pendingPair=null;dialog.close();resume(link.active)});
  }else{
   paragraph('Connect only if you created this link on your other device. Future changes will sync both ways.');
   if(fromStorage(keys.learn)||fromStorage(keys.workbook))paragraph('Connecting replaces the Prism answers and workbook already saved in this browser. Cancel to keep them.','sync-caution');
   action('Connect this device',()=>perform(join,'Connecting…'));
   action('Cancel',()=>{pendingPair=null;dialog.close()},'sync-secondary');
  }
 }else if(!link){
  title.textContent='Continue on your phone';
  paragraph('Create a private QR code here. Scan it with your phone camera, open the link and tap Connect this device.');
  paragraph('Your worksheet and Product Sense workbook will sync automatically. Prism encrypts your answers on this device before saving them to Firebase. No email needed.','sync-small');
  action('Create pairing code',()=>perform(createInvite,'Preparing your code…'));
  action('Keep on this device only',()=>dialog.close(),'sync-secondary');
 }else if(conflict){
  title.textContent='Choose the version to keep';
  paragraph('Both devices edited the same work while apart. The version you choose will replace the other one on all connected devices.');
  action('Keep this device’s edits',()=>perform(()=>reconcile('local'),'Saving…'));
  action('Use the synced version',()=>perform(()=>reconcile('remote'),'Loading…'),'sync-secondary');
 }else if(view==='stop'){
  title.textContent='Stop sync everywhere';
  paragraph('This deletes the encrypted copy from Firebase and disconnects all devices. Each device keeps the answers already saved in its browser.');
  action('Stop sync and delete cloud copy',()=>perform(stop,'Disconnecting…'));
  action('Cancel',()=>{view='main';panel()},'sync-secondary');
 }else if(invitation&&invitation.until>Date.now()){
  title.textContent='Scan with your phone';
  paragraph('Open your camera, scan this code and tap Connect this device. Keep the code private.');
  dialog.append(qrCanvas(invitation.url));
  paragraph('One use · Expires in 5 minutes','sync-caption');
  action('Copy private link',async()=>{
   try{await navigator.clipboard.writeText(invitation.url);status.textContent='Copied. Open the link on your other device.'}
   catch{
    const field=add(dialog,'input');field.readOnly=true;field.value=invitation.url;
    field.setAttribute('aria-label','Private pairing link');field.focus();field.select();
    status.textContent='Copy the selected link and open it on your other device.';
   }
  });
  action('Cancel pairing code',()=>perform(async()=>{
   await patch(link,{invite:str(''),until:num(0)},link.stamp);
   invitation=null;await reconcile();
  },'Canceling…'),'sync-secondary');
 }else{
  title.textContent=link.count>1?'Your devices are connected':'Sync is on';
  paragraph(link.count+' connected '+(link.count===1?'device':'devices')+'. Wait for Synced before switching devices.');
  action('Continue where I left off',()=>perform(async()=>{
   await reconcile();
   if(!conflict){dialog.close();resume(link.active)}
  },'Checking your work…'));
  if(link.count<8)action('Connect another device',()=>perform(createInvite,'Preparing…'),'sync-secondary');
  action('Sync now',()=>perform(()=>reconcile(),'Syncing…'),'sync-secondary');
  action('Stop sync everywhere',()=>{view='stop';panel()},'sync-text');
  if(notice&&state==='Sync paused')action('Disconnect this browser only',()=>{
   updateLink(null);invitation=null;conflict=null;setState('Sync devices');panel();
  },'sync-text');
 }
 status=paragraph(notice||(link?state:''),'sync-result');
 status.setAttribute('role','status');
}
async function perform(fn,progress){
 if(busy)return;
 busy=true;status.textContent=progress;
 dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  if(operation)await operation.catch(()=>{});
  await run(fn);view='main';
 }catch(error){
  if(pendingPair&&['403','404','400','409'].includes(error.message))notice='This code is expired, used or invalid. Create a fresh code on your other device.';
 }finally{busy=false;if(dialog.open)panel()}
}
toggle.onclick=()=>{view='main';panel();show()};
dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
dialog.addEventListener('close',()=>{view='main';if(!busy)pendingPair=null;dialog.replaceChildren()});
if(isPair){
 if(!pendingPair)notice='This link is incomplete. Create a new code on the other device.';
 panel();show();
}
if(link){
 setState('Checking…');
 if(!pendingPair)check(true);
}
for(const event of ['input','change','click']){
 document.addEventListener(event,e=>{
  if(!link||dialog.contains(e.target)||toggle.contains(e.target))return;
  queueMicrotask(observeEdits);
 });
}
window.addEventListener('storage',event=>{
 if(event.key===authKey)identity=fromStorage(authKey);
 if(event.key===linkKey||event.key===null){
  link=fromStorage(linkKey);conflict=null;
  if(!link){invitation=null;setState('Sync devices')}
  else{lastKnown=readDrafts();setState('Synced')}
  if(dialog.open)panel();
 }
});
window.addEventListener('online',()=>check(true));
window.addEventListener('focus',()=>{lastActivity=Date.now();check()});
window.addEventListener('pointerdown',()=>{lastActivity=Date.now()});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){lastActivity=Date.now();check(true)}
 else if(state==='Saving…')check(true);
});
function poll(){
 if(link&&!document.hidden&&!operation&&!busy&&(invitation||Date.now()-lastActivity<300000)){
  if(invitation&&invitation.until<=Date.now())invitation=null;
  check();
 }
 setTimeout(poll,invitation?5500:18000);
}
setTimeout(poll,5500);

})();
