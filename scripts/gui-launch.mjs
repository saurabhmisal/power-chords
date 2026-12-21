// Start a restricted loopback preview on demand. No accounts, file API or jobs.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildGui,catalog,revision} from './gui-build.mjs';
const port=Number(process.env.POWER_CHORDS_EDITOR_PORT||(18000+parseInt(revision.slice(0,4),16)%10000));
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid editor port');
const host='127.0.0.1',origin='http://'+host+':'+port;
const base='/power-chords/'+revision+'/';
const check=async()=>{
 try{
  const response=await fetch(origin+base+'revision',{redirect:'error',signal:AbortSignal.timeout(750)});
  return response.ok&&response.headers.get('content-length')===String(revision.length)&&await response.text()===revision;
 }catch{return false}
};
export async function editorURL(key){
 if(!catalog.some(c=>c.key===key))throw Error('Unknown workspace');
 if(!await check()){
  const child=spawn(process.execPath,[import.meta.filename,'--serve'],{stdio:'ignore',detached:true,env:{PATH:process.env.PATH,HOME:process.env.HOME,POWER_CHORDS_EDITOR_PORT:String(port)}});
  child.unref();
  for(let i=0;i<40&&!await check();i++){
   if(child.exitCode!=null)break;
   await new Promise(resolve=>setTimeout(resolve,125));
  }
  if(!await check())throw Error('Preview unavailable. Use the packaged workspace.');
 }
 return origin+base+'workspaces.html#'+key;
}
async function serve(){
 const dir=await mkdtemp(join(tmpdir(),'power-chords-preview-'));
 const types={'workspaces.html':'text/html','gui.js':'text/javascript','gui.css':'text/css'};
 const assets=new Map([[base+'revision',['text/plain',Buffer.from(revision)]]]);
 try{
  await buildGui(dir);
  for(const [name,type] of Object.entries(types))assets.set(base+name,[type,await readFile(join(dir,name))]);
 }finally{await rm(dir,{recursive:true,force:true})}
 let expiry;const renew=()=>{clearTimeout(expiry);expiry=setTimeout(()=>server.close(),2*60*60*1000);expiry.unref()};
 const server=createServer((req,res)=>{
  const item=assets.get(req.url);
  if(req.headers.host!==host+':'+port||req.method!=='GET'||!item||req.headers.origin&&req.headers.origin!==origin){res.writeHead(404);return res.end()}
  renew();
  const [type,bytes]=item;
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src data: blob:; media-src blob:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"});
  res.end(bytes);
 });
 server.listen(port,host,renew);
}
if(process.argv[1]===import.meta.filename){
 if(process.argv[2]==='--serve')await serve();
 else console.log(await editorURL(process.argv[2]));
}
