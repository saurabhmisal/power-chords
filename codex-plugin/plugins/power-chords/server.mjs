import {tools,validate} from './tools.mjs';
import {openStore,verifySources} from './store.mjs';
import {execute,capabilityGuides} from './runtime.mjs';
import {pathToFileURL} from 'node:url';

process.umask(0o077);
const instructions='Power Chords provides 52 stable capability guides, bounded native processing, ReverseReel and product judgement in the current Codex host. It works without Pencil. Check status and catalog before execution. Capability preparation returns guidance, not proof of execution. Use the current Codex model and authorized host tools; never spawn a second paid model or execute referenced upstream repositories automatically. Native receipts record actual local processing. Host receipts remain host-reported. With Pencil, obtain a selected version-pinned packet via pencil_prepare_handoff, prepare and execute the chosen capability, complete its actual output, call power_chords_result_for_pencil and save only user-reviewed output through pencil_accept_result. Never open Pencil databases, inherit its credentials or copy all its history.';
const error=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
export async function respond(request){
  if(!request||typeof request!=='object'||Array.isArray(request)||request.jsonrpc!=='2.0'||typeof request.method!=='string')return error(null,-32600,'Invalid JSON-RPC request.');
  if(!Object.hasOwn(request,'id'))return null;
  let result;
  if(request.method==='initialize')result={protocolVersion:['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(request.params?.protocolVersion)?request.params.protocolVersion:'2025-06-18',serverInfo:{name:'power-chords',version:'0.1.0'},capabilities:{tools:{},prompts:{}},instructions};
  else if(request.method==='ping')result={};
  else if(request.method==='tools/list')result={tools};
  else if(request.method==='prompts/list')result={prompts:capabilityGuides.map(c=>({name:'power-chords-'+c.id,title:c.name,description:c.outcome,arguments:[{name:'objective',required:true},{name:'context',required:false}]}))};
  else if(request.method==='prompts/get'){
    const id=request.params?.name?.replace(/^power-chords-/,''),guide=capabilityGuides.find(c=>c.id===id);if(!guide)return error(request.id,-32602,'Unknown capability prompt.');
    if(typeof request.params?.arguments?.objective!=='string'||request.params.arguments.objective.length>2000||String(request.params?.arguments?.context||'').length>20000)return error(request.id,-32602,'Supply a bounded objective and context.');
    result={description:guide.outcome,messages:[{role:'user',content:{type:'text',text:JSON.stringify({guide,objective:request.params.arguments.objective,context:request.params.arguments.context||'',notice:'Use authorized host tools and preserve evidence. This prompt does not grant external permissions.'})}}]};
  }else if(request.method==='tools/call'){
    const tool=tools.find(t=>t.name===request.params?.name);if(!tool)return error(request.id,-32602,'Unknown Power Chords tool.');
    let store;try{const args=request.params.arguments||{};validate(args,tool.inputSchema);verifySources();store=openStore();const value=await execute(store,tool.name,args);result={content:[{type:'text',text:JSON.stringify(value)}],structuredContent:value,isError:false};}
    catch(cause){result={content:[{type:'text',text:cause.message}],isError:true};}finally{store?.close();}
  }else return error(request.id,-32601,'Method not found.');
  return {jsonrpc:'2.0',id:request.id,result};
}
export async function serve(){process.stdin.setEncoding('utf8');let buffer='',discard=false;for await(const chunk of process.stdin){buffer+=chunk;let index;while((index=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,index);buffer=buffer.slice(index+1);if(discard){discard=false;continue;}if(!line.trim())continue;let reply;if(Buffer.byteLength(line)>1048576)reply=error(null,-32700,'Request exceeds 1 MB.');else{try{reply=await respond(JSON.parse(line));}catch{reply=error(null,-32700,'Invalid JSON.');}}if(reply)process.stdout.write(JSON.stringify(reply)+'\n');}if(Buffer.byteLength(buffer)>1048576){buffer='';discard=true;process.stdout.write(JSON.stringify(error(null,-32700,'Request exceeds 1 MB.'))+'\n');}}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)serve().catch(()=>{process.stderr.write('Power Chords MCP transport failed.\n');process.exitCode=1;});
