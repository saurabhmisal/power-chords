'use strict';
const path=require('node:path');
const fs=require('node:fs');
const {createLab}=require('./lab.cjs');
const lab=createLab(require('../references/curriculum.json'));
const engine=require(path.join(__dirname,'../references/knowledge/index.cjs'));
function text(value,label,max,optional=false){
 if(optional&&value===undefined)return '';
 if(typeof value!=='string'||value.length>max)throw Error(label+' must be text of at most '+max+' characters.');
 return value.trim();
}
function inspect(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('A JSON request object is required.');
 if(['study','build'].includes(input.operation))return lab.run(input.operation,text(input.question,'Question',16000,true));
 const question=text(input.question,'Question',16000);
 if(!question)throw Error('A question is required.');
 const context=text(input.context,'Selected context',6000,true);
 if(input.history!==undefined&&(!Array.isArray(input.history)||input.history.length>4))throw Error('History may contain at most four selected messages.');
 const history=(input.history||[]).map(item=>{
  if(!item||!['user','assistant'].includes(item.role))throw Error('History requires user or assistant messages.');
  const content=text(item.content,'History message',2000);if(!content)throw Error('History messages cannot be empty.');
  return {role:item.role,content};
 });
 const study_items=lab.search(question).slice(0,3);
 const primary=engine.prepareQuestion(question,{context,history});
 if(context&&!primary.trace.history_used&&!primary.trace.source_lookup&&primary.trace.status!=='source_coverage_gap')return {...engine.prepareQuestion(question+'\n'+context,{history}),study_items};
 return {...primary,study_items};
}
module.exports={inspect};
if(require.main===module){
 try{
  if(Number(process.versions.node.split('.')[0])<20)throw Error('Use Node.js 20 or later, or inspect the bundled pack with the host file reader.');
  let raw='';
  if(process.argv.length>2)raw=JSON.stringify({question:process.argv.slice(2).join(' ')});
  else{
   // Bound input before allocation, including malformed and non-JSON requests.
   const chunks=[];let size=0;const buffer=Buffer.alloc(4096);let count;
   while((count=fs.readSync(0,buffer,0,buffer.length,null))>0){size+=count;if(size>128000)throw Error('Input exceeds 128000 bytes.');chunks.push(Buffer.from(buffer.subarray(0,count)));}
   raw=Buffer.concat(chunks).toString('utf8');
  }
  process.stdout.write(JSON.stringify(inspect(JSON.parse(raw)))+'\n');
 }catch(error){process.stderr.write('Prism evidence: '+error.message+'\n');process.exitCode=1;}
}
