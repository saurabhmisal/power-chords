import fs from 'node:fs';
import path from 'node:path';

export function initializeRecords(core){core.database.exec('CREATE TABLE IF NOT EXISTS pencil_plugin_records (key TEXT PRIMARY KEY,payload TEXT NOT NULL)');}
export function readRecord(core,key,fallback=null){const row=core.database.prepare('SELECT payload FROM pencil_plugin_records WHERE key=?').get(key);return row?JSON.parse(core.codec.open(row.payload)):structuredClone(fallback);}
export function writeRecord(core,key,value){core.database.prepare('INSERT INTO pencil_plugin_records VALUES(?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload').run(key,core.codec.seal(JSON.stringify(value)));return value;}
export function privateDirectory(core,name){
  if(!/^[a-z0-9-]+$/.test(name))throw new Error('Unsafe private directory.');
  const directory=path.join(core.directory,name),stat=fs.lstatSync(directory,{throwIfNoEntry:false});
  if(stat&&(!stat.isDirectory()||stat.isSymbolicLink()))throw new Error('Unsafe private directory.');
  fs.mkdirSync(directory,{recursive:true,mode:0o700});return directory;
}
