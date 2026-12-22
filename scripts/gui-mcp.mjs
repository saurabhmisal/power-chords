// Local, read-only MCP Apps bridge. No file, job or write API is exposed to the model.
import {createInterface} from 'node:readline';
import {catalog,bundle,revision,workflow} from './gui-build.mjs';
const uri=c=>'ui://power-chords/'+c.slug+'.html';
const type='text/html;profile=mcp-app';
const info=c=>({name:c.name,uri:uri(c),mimeType:type,description:c.outcome});
const open=c=>'open_'+c.slug.replaceAll('-','_');
const meta=c=>({ui:{resourceUri:uri(c)},'openai/outputTemplate':uri(c)});
export function dispatch(method,p={}){
 switch(method){
 case 'initialize':return {protocolVersion:['2025-11-25','2025-06-18','2025-03-26','2024-11-05'].includes(p.protocolVersion)?p.protocolVersion:'2025-11-25',capabilities:{tools:{},resources:{}},serverInfo:{name:'power-chords',version:revision}};
 case 'ping':return {};
 case 'tools/list':return {tools:catalog.map(c=>({name:open(c),title:c.name,description:'Start '+c.name+' and load its procedure, acceptance checks and interactive editor. '+c.outcome+'. Local editing only. No job is submitted.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},_meta:meta(c)}))};
 case 'resources/list':return {resources:catalog.map(info)};
 case 'resources/templates/list':return {resourceTemplates:[]};
 case 'resources/read':{
  const c=catalog.find(x=>uri(x)===p.uri);
  if(!c)throw Error('Unknown GUI resource');
  return {contents:[{...info(c),text:bundle(c.key,true).html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}}}}]};
 }
 case 'tools/call':{
  const c=catalog.find(x=>open(x)===p.name);
  if(!c||('arguments' in p&&(!p.arguments||typeof p.arguments!=='object'||Array.isArray(p.arguments)||Object.keys(p.arguments).length)))throw Error('Choose a listed workspace with no arguments');
  return {content:[{type:'text',text:c.name+' · '+c.outcome+'. If this host cannot show a GUI, use Workspace.html in '+c.invocation+' or continue with the text workflow.'}],structuredContent:{key:c.key,slug:c.slug,version:revision},_meta:meta(c)};
 }
 default:throw Object.assign(Error('Method not found'),{code:-32601});
 }
}
export async function respond(method,p){
 const result=dispatch(method,p);
 if(method==='tools/call'){
  const c=catalog.find(item=>item.key===result.structuredContent.key);
  const procedure=await workflow(c);
  const steps=procedure.split('## Reviewed upstream references')[0].trim();
  result.content.push({type:'text',text:steps+'\n\nAcceptance checks\n'+c.checks.join('\n')});
  if(process.env.POWER_CHORDS_EDITOR_LINKS!=='1')return result;
  try{
   const {editorURL}=await import('./gui-launch.mjs');
   const url=await editorURL(result.structuredContent.key);
   result.structuredContent.preview=url;
   result.content.unshift({type:'text',text:'Display this editor in the visible Codex in-app browser now unless already rendered. Keep the editor open, verify its heading, and continue the user task. If no preview is possible, return the link. '+url});
  }catch{result.content.push({type:'text',text:'The local preview could not start. Use the installed HTML fallback.'})}
 }
 return result;
}
if(process.argv[1]===import.meta.filename){
 const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of lines){
  let id=null,reply;
  try{
   if(line.length>65536)throw Error('Request too large');
   const request=JSON.parse(line);if(request.id===undefined)continue;
   id=request.id;reply={result:await respond(request.method,request.params)};
  }catch(error){reply={error:{code:error instanceof SyntaxError?-32700:error.code||-32602,message:error instanceof SyntaxError?'Invalid JSON':'Unsupported request'}}}
  process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,...reply})+'\n');
 }
}
