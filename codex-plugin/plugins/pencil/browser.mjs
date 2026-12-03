import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {browserTarget} from './dist/engine.mjs';
import {privateDirectory} from './records.mjs';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function openExternal(value){
  const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)throw new Error('Only an HTTPS account sign-in can be opened.');
  const command=process.platform==='darwin'?'open':process.platform==='win32'?'rundll32':'xdg-open';
  const args=process.platform==='win32'?['url.dll,FileProtocolHandler',url.href]:[url.href];
  return new Promise((resolve,reject)=>{const child=spawn(command,args,{stdio:'ignore'});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(new Error('Open the account sign-in URL in your system browser.')));});
}
export const findChromium=()=>[
  process.env.PENCIL_CHROMIUM_EXECUTABLE,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'
].find(file=>file&&path.isAbsolute(file)&&fs.existsSync(file));

export async function connectCDP(endpoint){
  const url=new URL(endpoint);if(url.protocol!=='ws:'||url.hostname!=='127.0.0.1')throw new Error('Unexpected dedicated browser endpoint.');
  const socket=new WebSocket(endpoint),pending=new Map();let sequence=0,handler=()=>{};
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Chromium connection timed out.')),8000);socket.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});socket.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('Chromium could not connect.'));},{once:true});});
  socket.addEventListener('message',event=>{let message;try{message=JSON.parse(event.data);}catch{return;}if(message.id){const entry=pending.get(message.id);if(entry){pending.delete(message.id);clearTimeout(entry.timer);message.error?entry.reject(new Error('Dedicated browser command failed.')):entry.resolve(message.result);}}else handler(message);});
  socket.addEventListener('close',()=>{for(const entry of pending.values()){clearTimeout(entry.timer);entry.reject(new Error('Dedicated browser closed.'));}pending.clear();});
  return {call(method,params={},sessionId){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(new Error('Dedicated browser command timed out.'));},15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});},events(callback){handler=callback;},close(){socket.close();}};
}
export async function launchChromium(directory,{interactive=false,url='about:blank'}={}){
  const executable=findChromium();if(!executable)throw new Error('Install a free Chromium browser or set PENCIL_CHROMIUM_EXECUTABLE.');
  if(fs.lstatSync(directory,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe browser profile.');
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  const descriptor=path.join(directory,'DevToolsActivePort');
  if(fs.existsSync(descriptor)){
    try{const lines=fs.readFileSync(descriptor,'utf8').trim().split('\n');const existing=await connectCDP(`ws://127.0.0.1:${Number(lines[0])}${lines[1]}`);existing.close();throw Object.assign(new Error('Close the dedicated Pencil sign-in window before another capture.'),{active:true});}catch(error){if(error.active)throw error;}
    fs.rmSync(descriptor,{force:true});
  }
  const args=[`--user-data-dir=${directory}`,'--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--mute-audio',...(interactive?['--new-window']:['--headless=new','--disable-gpu']),url];
  const child=spawn(executable,args,{stdio:'ignore',detached:interactive});let error;
  child.once('error',value=>error=value);
  for(let n=0;n<100;n++){
    if(error||child.exitCode!==null)throw new Error('The dedicated Chromium process could not start.');
    if(fs.existsSync(descriptor)){
      const lines=fs.readFileSync(descriptor,'utf8').trim().split('\n'),port=Number(lines[0]);
      if(Number.isInteger(port)&&port>0&&port<65536&&/^\/devtools\/browser\/[a-z0-9-]+$/i.test(lines[1]||'')){
        if(interactive){child.unref();return {child,interactive:true,close:async()=>{}};}
        const cdp=await connectCDP(`ws://127.0.0.1:${port}${lines[1]}`);
        return {child,cdp,close:async()=>{try{await cdp.call('Browser.close');}catch{}cdp.close();if(child.exitCode===null)child.kill();}};
      }
    }
    await wait(100);
  }
  child.kill();throw new Error('The dedicated Chromium startup timed out.');
}
export function createBrowserWorker(core,{launch=launchChromium,settleMs=15000}={}){
  const active=new Map();let verified=false;
  const profile=c=>{if(!/^[a-zA-Z0-9-]+$/.test(c.id))throw new Error('Invalid browser connection.');return path.join(privateDirectory(core,'chromium'),c.id);};
  const adapter=fs.readFileSync(fileURLToPath(new URL('./dist/browser-adapters.js',import.meta.url)),'utf8');
  const initial=c=>c.scheduled?.[0]?.url||({slack:`https://app.slack.com/client/${encodeURIComponent(c.tenant)}/${encodeURIComponent(c.scopes[0].id)}`,gmail:'https://mail.google.com/',outlook:'https://outlook.office.com/mail/',teams:'https://teams.microsoft.com/'}[c.provider])||`https://${c.tenant}/${c.provider==='confluence'?'wiki/':''}`;
  return {
    status(){return {available:!!findChromium(),engine:'Dedicated Chromium',isolated:true,busy:active.size>0,openSignIns:[],requiresClosingSignInWindow:true,executionVerified:verified,readiness:verified?'verified-in-current-process':'requires-a-successful-selected-source-capture'};},
    async open(c){await launch(profile(c),{interactive:true,url:initial(c)});return {opened:true,message:'Sign in using the dedicated profile, then close that window before collecting. No personal browser profile is used.'};},
    async collect(c,target){
      const url=browserTarget(c,target.scope,target.url);if(active.has(c.id))throw new Error('This source is already being captured.');
      const browser=await launch(profile(c));active.set(c.id,browser);
      try{
        const {targetId}=await browser.cdp.call('Target.createTarget',{url:'about:blank',background:true});
        const {sessionId}=await browser.cdp.call('Target.attachToTarget',{targetId,flatten:true});
        const call=(method,params)=>browser.cdp.call(method,params,sessionId);
        browser.cdp.events(message=>{if(message.method==='Fetch.requestPaused'&&message.sessionId===sessionId){let allowed=false;try{browserTarget(c,target.scope,message.params.request.url);allowed=true;}catch{}call(allowed?'Fetch.continueRequest':'Fetch.failRequest',{requestId:message.params.requestId,...(!allowed?{errorReason:'BlockedByClient'}:{})}).catch(()=>{});}});
        await call('Page.enable');await call('Runtime.enable');await call('Fetch.enable',{patterns:[{resourceType:'Document',requestStage:'Request'}]});
        await call('Page.navigate',{url});
        const configuration=c.engineering?JSON.stringify({provider:c.provider,tenant:c.tenant,scope:target.scope,selectors:c.engineering.browser||{}}):'undefined';
        const deadline=Date.now()+settleMs;let result;
        do{
          const response=await call('Runtime.evaluate',{expression:adapter+`\nJSON.stringify({href:location.href,page:PencilBrowserAdapters.capture(document,location,${configuration})})`,returnByValue:true});
          const raw=response.result?.value;if(typeof raw==='string'&&raw.length<=1048576){const data=JSON.parse(raw);browserTarget(c,target.scope,data.href);result=data.page;if(result.state==='ready'&&result.account&&result.scope)break;}
          await wait(500);
        }while(Date.now()<deadline);
        if(result?.state!=='ready'||result.more)throw new Error('The loaded page could not be verified or exceeds the bounded capture. Sign in again or choose a narrower source.');
        if(result.provider!==c.provider||result.account!==c.account||result.tenant!==c.tenant||result.scope!==target.scope)throw new Error('The browser account or selected scope changed.');
        verified=true;return {...result,links:(result.links||[]).filter(link=>{try{browserTarget(c,target.scope,link,{discovered:true});return true;}catch{return false;}})};
      }finally{active.delete(c.id);await browser.close();}
    },
    stop(id){const browser=active.get(id);if(browser){active.delete(id);browser.close().catch(()=>{});}},
    async forget(id){this.stop(id);fs.rmSync(profile({id}),{recursive:true,force:true});},
    close(){for(const id of active.keys())this.stop(id);}
  };
}
