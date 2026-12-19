// Opt in with npm run test:skill-tools after runtime setup. These tests need
// the local media fixtures, native dependencies and model weights. They never
// call an account or a live language model. The HTTP fixture binds to loopback.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,rm} from 'node:fs/promises';
import {CapabilityRuntime} from '../src/runtime/engine.mjs';
import {exampleFor} from '../src/runtime/examples.mjs';

const modelDouble = {
  status:async()=>({connected:true}),
  async generate({schema,prompt}) {
    const data=JSON.parse(prompt.split('TASK DATA:\n')[1]);
    const match=data.processed_evidence.semantic?.matches[0];
    const citation=match?' ['+match.citation+']':'';
    const deliverables=Object.fromEntries(schema.properties.deliverables.required.map(key=>
      [key,'Synthetic response for '+key+citation]));
    const scenes=[{title:'Open',text:'Open the list.'},{title:'Save',text:'Save the item.'}];
    return {
      value:{title:'Synthetic test',summary:'Local fixture',deliverables,
        structured_json:JSON.stringify({scenes}),files:[],assumptions:[],validation:[],
        evidence:match?[{reference:match.citation,detail:match.text}]:[]},
      receipt:{provider:'Test double',completed:true}
    };
  }
};

async function exercise(t,id){
  const directory=await mkdtemp(join(tmpdir(),'pc-skill-tools-'));
  t.after(()=>rm(directory,{recursive:true,force:true}));
  let origin;
  if(id==='43'){
    const server=createServer((req,res)=>res.end('<title>Sample page</title><h1>Workflow</h1><img src="example.png">'));
    await new Promise((resolve,reject)=>{
      server.once('error',reject);
      server.listen(0,'127.0.0.1',resolve);
    });
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    origin='http://127.0.0.1:'+server.address().port;
  }
  const runtime=await new CapabilityRuntime({directory,codex:modelDouble,fixtureOrigin:origin}).initialize();
  const input=await exampleFor(id,{origin});
  const job=await runtime.wait((await runtime.start(input)).id);
  assert.equal(job.status,'completed',job.error);
  assert.equal(job.external_writes,false);
  return {computed:job.computed,bytes:async name=>(await runtime.file(job.id,name)).bytes};
}

test('07 reads the document identifier from a synthetic image',async t=>{
  const {computed}=await exercise(t,'07');
  assert.match(computed.ocr.text,/PC.?204/i);
});
test('09 ranks the matching document first and validates its citation',async t=>{
  const {computed}=await exercise(t,'09');
  assert.equal(computed.semantic.matches[0].document,1);
});
test('39 recognizes the spoken phrase',async t=>{
  const {computed}=await exercise(t,'39');
  assert.match(computed.transcribe.text,/prototype.*Friday/i);
});
test('40 creates a playable-length WAV container',async t=>{
  const {computed,bytes}=await exercise(t,'40');
  assert(computed.speech.duration_seconds>2);
  assert.equal((await bytes('narration.wav')).toString('ascii',0,4),'RIFF');
});
test('41 writes all four named tracks',async t=>{
  const {computed,bytes}=await exercise(t,'41');
  assert.equal(computed.separate.stems.length,4);
  for(const name of ['bass','vocals','other','drums'])assert((await bytes(name+'.wav')).length>10000);
});
test('42 encodes a two-scene storyboard as an MP4',async t=>{
  const {computed,bytes}=await exercise(t,'42');
  assert.equal(computed.video.scenes.length,2);
  assert((await bytes('explainer.mp4')).toString('ascii',0,24).includes('ftyp'));
});
test('43 reports the title and missing alternative text from a local page',async t=>{
  const {computed}=await exercise(t,'43');
  assert.equal(computed.public_sources[0].title,'Sample page');
  assert.equal(computed.public_sources[0].images_without_alt,1);
});
