import fs from 'node:fs';
import path from 'node:path';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {createService,backgroundTick} from './service.mjs';
import {readRecord,privateDirectory} from './records.mjs';

process.umask(0o077);
const service=createService(),secret=randomBytes(32).toString('hex');let timer,controlTimer,stopping=false,descriptor,lock,ownsLock=false;
function heartbeat(){const temporary=descriptor+'.'+process.pid+'.tmp';fs.writeFileSync(temporary,JSON.stringify({service:'pencil-codex-worker',pid:process.pid,secret,heartbeat:new Date().toISOString(),running:!stopping}),{flag:'wx',mode:0o600});fs.renameSync(temporary,descriptor);}
function unlock(){try{if(ownsLock&&JSON.parse(fs.readFileSync(lock,'utf8')).pid===process.pid)fs.rmSync(lock);}catch{}ownsLock=false;}
async function stop(){if(stopping)return;stopping=true;clearTimeout(timer);clearInterval(controlTimer);heartbeat();await service.close();try{if(JSON.parse(fs.readFileSync(descriptor,'utf8')).secret===secret)fs.rmSync(descriptor);}catch{}unlock();process.exitCode=0;}
async function tick(){
  if(stopping)return;let interval=300;
  try{await service.run(async core=>{interval=readRecord(core,'background',{intervalSeconds:300}).intervalSeconds;await backgroundTick(core);});}catch{process.stderr.write('A background job failed; saved data and permissions were retained.\n');}
  if(!stopping)timer=setTimeout(tick,Math.max(30,Math.min(3600,interval||300))*1000);
}
try{
  const {alreadyRunning}=await service.run(async core=>{const {backgroundControl}=await import('./background.mjs');const status=await backgroundControl(core,'status');descriptor=path.join(privateDirectory(core,'background'),'worker.json');return {alreadyRunning:status.running};});
  if(alreadyRunning){await service.close();process.exitCode=0;}
  else{
    lock=path.join(path.dirname(descriptor),'worker.lock');
    if(fs.lstatSync(lock,{throwIfNoEntry:false})){
      const stat=fs.lstatSync(lock);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>1000)throw new Error('Unsafe worker lock.');
      const previous=JSON.parse(fs.readFileSync(lock,'utf8'));if(!Number.isSafeInteger(previous.pid)||previous.pid<1)throw new Error('Invalid worker lock.');
      let alive=true;try{process.kill(previous.pid,0);}catch(error){if(error.code==='ESRCH')alive=false;else throw error;}
      if(alive)throw new Error('A worker is already starting or running.');fs.rmSync(lock);
    }
    fs.writeFileSync(lock,JSON.stringify({pid:process.pid}),{flag:'wx',mode:0o600});ownsLock=true;heartbeat();
    let lastHeartbeat=Date.now();controlTimer=setInterval(()=>{
      try{
        const file=path.join(path.dirname(descriptor),'control.json'),stat=fs.lstatSync(file,{throwIfNoEntry:false});
        if(stat&&stat.isFile()&&!stat.isSymbolicLink()&&stat.size<2000){
          const command=JSON.parse(fs.readFileSync(file,'utf8')),value=command.secret||'';fs.rmSync(file);
          if(command.action==='stop'&&Date.now()-command.at<30000&&Buffer.byteLength(value)===64&&timingSafeEqual(Buffer.from(value),Buffer.from(secret))){stop();return;}
        }
        if(Date.now()-lastHeartbeat>=1000){heartbeat();lastHeartbeat=Date.now();}
      }catch{process.stderr.write('A worker control check failed; no unverified command was applied.\n');}
    },200);
    for(const signal of ['SIGTERM','SIGINT'])process.once(signal,stop);tick();
  }
}catch(error){process.stderr.write('Pencil worker startup failed: '+(error.code||error.name)+': '+error.message+'\n');unlock();await service.close();process.exitCode=1;}
