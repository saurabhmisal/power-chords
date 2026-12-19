// Local-only scoring. Read a JSON array on stdin, and never print reply or prompt text.
import {evaluate} from '../src/runtime/evaluation.mjs';

try {
 const parts=[];
 let size=0;
 for await(const chunk of process.stdin){
  size+=chunk.length;
  if(size>2_000_000)throw Error('Split input into batches under 2 MB.');
  parts.push(chunk);
 }
 let cases;
 try{cases=JSON.parse(Buffer.concat(parts).toString('utf8'));}
 catch{throw Error('Supply a JSON array of cases on standard input.');}
 if(!Array.isArray(cases)||!cases.every(c=>typeof c?.answer==='string'))
  throw Error('Each offline case needs a supplied answer.');
 const report=await evaluate(cases);
 const results=report.cases.map(({passed,failures},i)=>({case:i+1,passed,failures}));
 console.log(JSON.stringify({method:report.method,pass_rate:report.pass_rate,results},null,2));
 if(report.pass_rate!==1)process.exitCode=1;
}catch(error){
 console.error(error.message);
 process.exitCode=2;
}
