import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {ProductSenseAgent,productSenseDefinition,productSenseCoverage,parseProductSenseRequest} from './product-sense.mjs';
import {CodexConnection} from '../runtime/codex.mjs';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export class AgentRegistry {
 constructor({db,workroom,userId='local',storageDir='.local',connection=new CodexConnection()}={}){
  if(!db||!workroom)throw Error('Agents require the user database and Workroom capability controls.');
  this.db=db;this.workroom=workroom;this.userId=userId;this.connection=connection;
  this.directory=join(resolve(storageDir),'agents',digest(String(userId)).slice(0,24));
  this.prism=new ProductSenseAgent({connection});
  db.db.exec(`CREATE TABLE IF NOT EXISTS agent_settings (
    user_id TEXT NOT NULL, agent_id TEXT NOT NULL, enabled INTEGER NOT NULL,
    PRIMARY KEY(user_id,agent_id));
    CREATE TABLE IF NOT EXISTS agent_runs (
    id TEXT PRIMARY KEY,user_id TEXT NOT NULL,agent_id TEXT NOT NULL,operation TEXT NOT NULL,
    title TEXT NOT NULL,created_at TEXT NOT NULL,file_path TEXT NOT NULL,sha256 TEXT NOT NULL);`);
 }
 definition(id){if(!['product-sense','prism'].includes(id))throw Error('Unknown agent.');return productSenseDefinition();}
 list(){
  const agent=productSenseDefinition();
  const setting=this.db.db.prepare('SELECT enabled FROM agent_settings WHERE user_id=? AND agent_id=?').get(this.userId,agent.id);
  const missing=agent.capability_ids.filter(id=>!this.workroom.capabilities().find(c=>c.id===id)?.enabled);
  return [{...agent,enabled:setting?.enabled!==0,analysis_available:setting?.enabled!==0&&!missing.length,disabled_capability_ids:missing}];
 }
 assertEnabled(id,input){
  const definition=this.definition(id),state=this.list().find(a=>a.id===definition.id);
  if(!state.enabled)throw Error('This agent is disabled for the current user.');
  const task=parseProductSenseRequest(input);
  if(['decide','critique','practice'].includes(task.operation)&&!state.analysis_available)throw Error('A required native capability is disabled for this user.');
 }
 toggle(id,enabled){
  const agent=this.definition(id);if(typeof enabled!=='boolean')throw Error('enabled must be boolean.');
  this.db.db.prepare('INSERT INTO agent_settings VALUES(?,?,?) ON CONFLICT(user_id,agent_id) DO UPDATE SET enabled=excluded.enabled').run(this.userId,agent.id,enabled?1:0);
  this.db.audit(this.userId,'agent.toggle',agent.id,{enabled});return this.list()[0];
 }
 prepare(id,input){this.assertEnabled(id,input);return this.prism.prepare(input);}
 async run(id,input){
  this.assertEnabled(id,input);
  const runId=randomUUID(),directory=join(this.directory,runId);
  // The directory is created only on an explicit run. Prepare retains no query.
  await mkdir(directory,{recursive:true,mode:0o700});
  const result=await this.prism.run(input,{directory:join(directory,'model')});
  // Revocation while a model is working prevents the run being accepted or exposed.
  this.assertEnabled(id,input);
  const title=result.result?.title||'Prism: '+result.task.operation;
  const record={...result,id:runId,title,created_at:new Date().toISOString(),download:`/api/agents/artifacts/${runId}`};
  const bytes=JSON.stringify(record,null,2),file=join(directory,'run.json');
  await writeFile(file,bytes,{flag:'wx',mode:0o600});
  this.db.db.prepare('INSERT INTO agent_runs VALUES(?,?,?,?,?,?,?,?)').run(runId,this.userId,'product-sense',result.task.operation,title,record.created_at,file,digest(bytes));
  this.db.audit(this.userId,'agent.run','product-sense',{id:runId,operation:result.task.operation,model_calls:result.model_calls});
  return record;
 }
 runs(){return this.db.db.prepare('SELECT id,agent_id,operation,title,created_at FROM agent_runs WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(this.userId);}
 async artifact(id){
  if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Invalid agent run ID.');
  const row=this.db.db.prepare('SELECT file_path,sha256 FROM agent_runs WHERE id=? AND user_id=?').get(id,this.userId);
  if(!row)throw Error('Agent artifact not found.');
  const bytes=await readFile(row.file_path);if(digest(bytes)!==row.sha256)throw Error('Agent artifact integrity failure.');
  return JSON.parse(bytes);
 }
 coverage(){return productSenseCoverage();}
}
