import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {withWorkspace} from '../workspace.mjs';
import {privateDirectory,readRecord} from '../records.mjs';

process.umask(0o077);
try{
  let raw='';for await(const chunk of process.stdin){raw+=chunk;if(raw.length>100000)throw new Error('Oversized hook event.');}
  const input=JSON.parse(raw),role=input.hook_event_name==='UserPromptSubmit'?'user':input.hook_event_name==='Stop'?'assistant':null;
  if(role&&typeof input.cwd==='string'&&typeof input.session_id==='string'&&typeof input.turn_id==='string'){
    await withWorkspace(core=>{
      const cwd=path.resolve(input.cwd),binding=readRecord(core,'capture-bindings',{})[cwd],text=role==='user'?input.prompt:input.last_assistant_message;
      if(!binding?.enabled||typeof text!=='string'||!text.trim()||text.length>20000)return;
      const key=createHash('sha256').update(input.session_id+'\0'+input.turn_id+'\0'+role).digest('hex');
      const directory=privateDirectory(core,'capture-inbox'),file=path.join(directory,key+'.json');
      const event={cwd,sessionId:input.session_id,turnId:input.turn_id,project:binding.project,role,text,created:new Date().toISOString()};
      try{fs.writeFileSync(file,core.codec.seal(JSON.stringify(event)),{flag:'wx',mode:0o600});}catch(error){if(error.code!=='EEXIST')throw error;}
    });
  }
  process.stdout.write('{"continue":true}\n');
}catch{process.stderr.write('Pencil did not capture this event; the conversation can continue.\n');process.stdout.write('{"continue":true}\n');}
