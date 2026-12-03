import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {privateDirectory,readRecord} from './records.mjs';

async function request(core,action){
  const file=path.join(privateDirectory(core,'background'),'worker.json');
  const stat=fs.lstatSync(file,{throwIfNoEntry:false});if(!stat||!stat.isFile()||stat.isSymbolicLink()||stat.size>2000)return null;
  let state;try{state=JSON.parse(fs.readFileSync(file,'utf8'));}catch{return null;}
  if(state.service!=='pencil-codex-worker'||!Number.isSafeInteger(state.pid)||state.pid<1||!/^[a-f0-9]{64}$/.test(state.secret||'')||!Number.isFinite(Date.parse(state.heartbeat))||Date.now()-Date.parse(state.heartbeat)>30000)return null;
  try{process.kill(state.pid,0);}catch{return null;}
  if(action==='stop'){
    const command=path.join(path.dirname(file),'control.json');if(fs.lstatSync(command,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe worker command file.');
    const temporary=command+'.'+process.pid+'.tmp';fs.writeFileSync(temporary,JSON.stringify({action:'stop',secret:state.secret,at:Date.now()}),{flag:'wx',mode:0o600});fs.renameSync(temporary,command);
  }
  return {service:state.service,pid:state.pid,running:state.running};
}
export async function backgroundControl(core,action){
  if(action==='run-now'){const {backgroundTick}=await import('./service.mjs');return backgroundTick(core);}
  const status=await request(core,'status');
  if(action==='status')return {running:status?.running===true,settings:readRecord(core,'background',{enabled:false,recaps:true,intervalSeconds:300}),lastRun:readRecord(core,'background-last-run')};
  if(action==='stop'){if(status)await request(core,'stop');return {stopRequested:!!status};}
  if(status?.running)return {running:true,reused:true};
  if(readRecord(core,'background',{enabled:false}).enabled!==true)throw new Error('Enable background settings before starting the worker.');
  const environment=Object.fromEntries(Object.entries(process.env).filter(([key])=>key.startsWith('PENCIL_')||['PATH','HOME','USER','TMPDIR','SystemRoot','LOCALAPPDATA'].includes(key)));
  environment.PENCIL_CODEX_DATA_DIR=core.directory;
  const log=path.join(privateDirectory(core,'background'),'worker.log');
  if(fs.lstatSync(log,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe worker log.');
  const fd=fs.openSync(log,fs.constants.O_WRONLY|fs.constants.O_APPEND|fs.constants.O_CREAT|fs.constants.O_NOFOLLOW,0o600);
  const child=spawn(process.execPath,[fileURLToPath(new URL('./worker.mjs',import.meta.url))],{detached:true,stdio:['ignore',fd,fd],env:environment});
  await new Promise((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject);});child.unref();fs.closeSync(fd);
  for(let n=0;n<30;n++){const ready=await request(core,'status');if(ready?.running)return {running:true,started:true};await new Promise(resolve=>setTimeout(resolve,100));}
  throw new Error('The worker did not report readiness. Inspect the local worker log; it was not marked running.');
}
