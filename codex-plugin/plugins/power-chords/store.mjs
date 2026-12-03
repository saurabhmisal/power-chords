import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {createCipheriv,createDecipheriv,randomBytes,createHash,randomUUID} from 'node:crypto';

export const directory=()=>path.resolve(process.env.POWER_CHORDS_CODEX_DATA_DIR||path.join(os.homedir(),'.power-chords','codex'));
const digest=value=>createHash('sha256').update(value).digest('hex');
export function verifySources(){
  const root=new URL('.',import.meta.url),lock=JSON.parse(fs.readFileSync(new URL('./source-lock.json',root)));
  for(const source of lock.files){const data=fs.readFileSync(new URL(source.file,root));const hash=createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');if(hash!==source.upstreamBlob)throw new Error('Pinned Power Chords source failed its integrity check: '+source.file);}
  const guides=JSON.parse(fs.readFileSync(new URL('./data/capability-guides.json',root))),ids=new Set(guides.capabilities.map(c=>c.id)),updates=JSON.parse(fs.readFileSync(new URL('./data/capability-updates.json',root)));
  let previous='';for(const week of updates.weeks){
    const date=new Date(week.date+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(week.date)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==week.date||week.date<=previous)throw new Error('Invalid capability review date.');previous=week.date;
    if(week.capabilities.length!==ids.size||new Set(week.capabilities.map(c=>c.id)).size!==ids.size||week.capabilities.some(c=>!ids.has(c.id)||!['guidance','unchanged'].includes(c.kind)||typeof c.summary!=='string'||!c.summary.trim()||c.summary.length>180))throw new Error('Capability review IDs, coverage or note lengths are invalid.');
  }
  return {repository:lock.repository,commit:lock.commit,files:lock.files.length};
}
export function openStore(root=directory()){
  fs.mkdirSync(root,{recursive:true,mode:0o700});if(fs.lstatSync(root).isSymbolicLink())throw new Error('Use a dedicated Power Chords directory, not a symbolic link.');
  const marker=path.join(root,'workspace-kind');
  if(!fs.existsSync(marker)){if(fs.readdirSync(root).length)throw new Error('Choose an empty Power Chords plugin directory.');fs.writeFileSync(marker,'power-chords-codex-v1',{flag:'wx',mode:0o600});}
  if(fs.readFileSync(marker,'utf8')!=='power-chords-codex-v1')throw new Error('This is not a Power Chords plugin workspace.');
  for(const name of ['workspace-kind','workspace.key','power-chords.sqlite','power-chords.sqlite-wal','power-chords.sqlite-shm']){const stat=fs.lstatSync(path.join(root,name),{throwIfNoEntry:false});if(stat&&(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1))throw new Error('Unsafe Power Chords storage file.');}
  const keyFile=path.join(root,'workspace.key'),dbFile=path.join(root,'power-chords.sqlite');
  if(!fs.existsSync(keyFile)){if(fs.existsSync(dbFile))throw new Error('Restore the original workspace key before opening this database.');try{fs.writeFileSync(keyFile,randomBytes(32),{flag:'wx',mode:0o600});}catch(error){if(error.code!=='EEXIST')throw error;}}
  const key=fs.readFileSync(keyFile);if(key.length!==32)throw new Error('Invalid Power Chords key.');fs.chmodSync(root,0o700);fs.chmodSync(keyFile,0o600);
  const seal=value=>{const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from('power-chords-codex-v1'));return JSON.stringify({iv:iv.toString('base64'),body:Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]).toString('base64'),tag:cipher.getAuthTag().toString('base64')});};
  const open=value=>{const data=JSON.parse(value),cipher=createDecipheriv('aes-256-gcm',key,Buffer.from(data.iv,'base64'));cipher.setAAD(Buffer.from('power-chords-codex-v1'));cipher.setAuthTag(Buffer.from(data.tag,'base64'));return JSON.parse(Buffer.concat([cipher.update(Buffer.from(data.body,'base64')),cipher.final()]).toString('utf8'));};
  const db=new DatabaseSync(dbFile);db.exec('PRAGMA journal_mode=WAL; PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY,kind TEXT,payload TEXT NOT NULL);');
  const save=(id,kind,value)=>{db.prepare('INSERT INTO records VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,kind=excluded.kind').run(id,kind,seal(value));return value;};
  const read=id=>{const row=db.prepare('SELECT payload FROM records WHERE id=?').get(id);return row?open(row.payload):null;};
  return {directory:root,db,seal,open,save,read,list(kind,limit=100){return db.prepare('SELECT payload FROM records WHERE kind=? ORDER BY rowid DESC LIMIT ?').all(kind,limit).map(row=>open(row.payload));},artifact(runId,name,content,mimeType='text/markdown'){
    if(!/^[-a-zA-Z0-9_.]{1,120}$/.test(name)||name==='.'||name==='..')throw new Error('Unsafe artifact name.');
    const bytes=Buffer.isBuffer(content)?content:Buffer.from(content);if(bytes.length>20*1024*1024)throw new Error('Artifact exceeds 20 MB.');
    const id=randomUUID(),artifact={id,runId,name,mimeType,sha256:digest(bytes),bytes:bytes.length,base64:bytes.toString('base64'),created:new Date().toISOString()};save(id,'artifact',artifact);return {id,name,mimeType,sha256:artifact.sha256,bytes:artifact.bytes};
  },export(id){const artifact=read(id);if(!artifact?.base64)throw new Error('Artifact unavailable.');const bytes=Buffer.from(artifact.base64,'base64');if(digest(bytes)!==artifact.sha256)throw new Error('Artifact integrity check failed.');const exports=path.join(root,'exports');if(fs.lstatSync(exports,{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('Unsafe export directory.');fs.mkdirSync(exports,{recursive:true,mode:0o700});const file=path.join(exports,id+'-'+artifact.name);if(!fs.existsSync(file))fs.writeFileSync(file,bytes,{flag:'wx',mode:0o600});else if(fs.lstatSync(file).isSymbolicLink()||digest(fs.readFileSync(file))!==artifact.sha256)throw new Error('The existing export changed.');return {...artifact,base64:undefined,path:file};},close(){db.close();}};
}
