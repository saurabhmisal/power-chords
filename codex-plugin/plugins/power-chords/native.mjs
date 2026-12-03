import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';

export async function native(store,operation,data={},files=[],{allowModelDownload=false,timeout=240000}={}){
  if(!['health','ingest','ocr','semantic','data','forecast','funnel','finance','dashboard','sql','transcribe','speech','separate','video','geo','javascript'].includes(operation))throw new Error('Unknown native operation.');
  if(['semantic','transcribe','separate'].includes(operation)&&!allowModelDownload)throw new Error('This local model operation may download model files. Review that download before setting allowModelDownload.');
  const parent=path.join(store.directory,'processing');if(fs.lstatSync(parent,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe processing directory.');fs.mkdirSync(parent,{recursive:true,mode:0o700});
  const directory=fs.mkdtempSync(path.join(parent,'run-'));const jobData=structuredClone(data),staged=[];
  try{
    if(JSON.stringify(data).length>300000||files.length>20)throw new Error('Processing input is too large.');
    for(const item of files){if(!path.isAbsolute(item.path))throw new Error('Use absolute selected input paths.');const stat=fs.lstatSync(item.path);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>150000000)throw new Error('Select regular input files under 150 MB.');const name=item.name||path.basename(item.path);if(!/^[-a-zA-Z0-9_.]{1,120}$/.test(name)||name==='.'||name==='..'||staged.some(f=>f.path===name))throw new Error('Choose unique safe input names.');fs.copyFileSync(item.path,path.join(directory,name),fs.constants.COPYFILE_EXCL);fs.chmodSync(path.join(directory,name),0o600);staged.push({name,path:name});}
    if(operation==='ingest')jobData.files=staged;if(staged.length===1&&!jobData.file)jobData.file=staged[0].path;
    const original=fs.readFileSync(new URL('./upstream/native.py',import.meta.url),'utf8');
    const adapted=original.replace("ROOT=pathlib.Path(__file__).resolve().parents[2]","ROOT=pathlib.Path(os.environ['POWER_CHORDS_RUNTIME_ROOT']).resolve()");
    const script=path.join(directory,'native-run.py');fs.writeFileSync(script,adapted,{flag:'wx',mode:0o600});
    const result=await new Promise((resolve,reject)=>{
      const child=spawn(process.env.POWER_CHORDS_PYTHON||'python3',[script],{cwd:directory,stdio:['pipe','pipe','pipe'],env:{...process.env,POWER_CHORDS_RUNTIME_ROOT:store.directory,OMP_NUM_THREADS:'2',TOKENIZERS_PARALLELISM:'false',HF_HUB_DISABLE_XET:'1'}});let output='',errors='',finished=false;
      const finish=(error,value)=>{if(finished)return;finished=true;clearTimeout(timer);error?reject(error):resolve(value);};
      const timer=setTimeout(()=>{child.kill();finish(new Error('Native processing timed out.'));},timeout);
      child.stdout.on('data',chunk=>{output+=chunk;if(output.length>6000000){child.kill();finish(new Error('Native output exceeded 6 MB.'));}});child.stderr.on('data',chunk=>errors=(errors+chunk).slice(-4000));
      child.once('error',()=>finish(new Error('Python is unavailable. Configure POWER_CHORDS_PYTHON for the selected free local runtime.')));
      child.once('close',code=>{if(code!==0)return finish(new Error(errors.split('\n').findLast(line=>/Error:|Exception:/.test(line))||'A native dependency is missing or processing failed.'));try{finish(null,JSON.parse(output));}catch{finish(new Error('Native processing returned invalid JSON.'));}});
      child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({operation,data:jobData,directory}));
    });
    const runId=randomUUID(),artifacts=[];
    for(const name of result.artifacts||[]){if(!/^[-a-zA-Z0-9_.]{1,120}$/.test(name)||name==='.'||name==='..')throw new Error('Native output escaped its run.');const file=path.join(directory,name),stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>20000000)throw new Error('Native output is unsafe or exceeds 20 MB.');artifacts.push(store.artifact(runId,name,fs.readFileSync(file),({svg:'image/svg+xml',html:'text/html',json:'application/json',wav:'audio/wav',mp4:'video/mp4',csv:'text/csv'}[name.split('.').at(-1)]||'text/plain')));}
    const receipt={id:runId,operation,completed:true,engine:'Power Chords native processing',at:new Date().toISOString(),artifacts};store.save(runId,'native-run',receipt);return {result:result.result,receipt};
  }finally{fs.rmSync(directory,{recursive:true,force:true});}
}
