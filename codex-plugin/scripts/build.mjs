import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = path.resolve(process.env.PENCIL_ENGINE_SOURCE || path.join(root, '../product'));
const require = createRequire(path.join(source, 'package.json'));
const {build} = require('esbuild');
const version = JSON.parse(fs.readFileSync(path.join(source, 'package.json'))).version;
const target = path.join(root, 'plugins/pencil/dist/engine.mjs');
fs.mkdirSync(path.dirname(target), {recursive:true});
const result = await build({
  stdin: {contents: `export {PencilCore} from './runtime/core.mjs'; export * as memory from './src/lib/memory.js'; export {createCodec} from './runtime/crypto.mjs'; export {localDateKey,validDateKey,continuityAccess} from './src/lib/conversation-memory.js'; export {saveKnowledgeImport,readPublicLink} from './runtime/knowledge-import.mjs'; export {browserTarget} from './runtime/integration-browser-policy.mjs'; export {integrationCatalog} from './src/lib/integration-catalog.js'; import google from './desktop/google-calendar.cjs'; export const createGoogleCalendar=google.createGoogleCalendar;`, resolveDir:source, sourcefile:'pencil-engine-entry.mjs', loader:'js'},
  outfile:target, bundle:true, minify:true, legalComments:'eof', platform:'node', format:'esm', target:'node22', metafile:true,
  banner:{js:"import {createRequire as pencilRequire} from 'node:module'; const require = pencilRequire(import.meta.url);"},
  plugins:[{name:'headless-pencil', setup(build){
    build.onResolve({filter:/^\.\/(google-calendar|connectors)$/}, args => args.importer.endsWith('/runtime/everyday.js') ? {path:'offline-'+args.path.slice(2),namespace:'pencil-offline'} : null);
    build.onLoad({filter:/.*/,namespace:'pencil-offline'}, () => ({contents:"const unavailable = () => {throw new Error('Use the native Google Calendar preview/commit tools for external events.');}; module.exports={expand:async rows=>{if(rows.length)unavailable();return [];},tokenFor:unavailable,requestJson:unavailable};",loader:'js'}));
    build.onResolve({filter:/legacy-backup\.mjs$/}, () => ({path:'legacy-backup',namespace:'pencil-adapter'}));
    build.onLoad({filter:/.*/,namespace:'pencil-adapter'}, () => ({contents:"export const isLegacyBackup = () => false; export const convertLegacyBackup = () => { throw new Error('Consolidate legacy exports in Pencil before importing them into this plugin.'); };",loader:'js'}));
    build.onLoad({filter:/runtime\/core\.mjs$/}, args => ({contents:fs.readFileSync(args.path,'utf8').replace("const { Everyday } = require('../engines/everyday/runtime/everyday.js');", "import everydayEngine from '../engines/everyday/runtime/everyday.js'; const { Everyday } = everydayEngine;"), loader:'js'}));
    build.onLoad({filter:/runtime\/ai\.mjs$/}, args => ({contents:fs.readFileSync(args.path,'utf8').replace(/const applicationVersion = .*?;/, `const applicationVersion = ${JSON.stringify(version)};`), loader:'js'}));
  }}]
});
const inputs = Object.keys(result.metafile.inputs).filter(file=>!file.includes('node_modules')&&!file.includes('pencil-adapter:')&&!file.includes('pencil-offline:')&&!file.endsWith('pencil-engine-entry.mjs')).map(file=>{
  const absolute=path.resolve(file);
  return {file:path.relative(source,absolute),sha256:createHash('sha256').update(fs.readFileSync(absolute)).digest('hex')};
}).sort((a,b)=>a.file.localeCompare(b.file));
const packages=new Map();
for(const input of Object.keys(result.metafile.inputs).filter(file=>file.includes('node_modules'))){
  let directory=path.dirname(path.resolve(input));
  while(directory!==path.dirname(directory)){
    const file=path.join(directory,'package.json');
    if(fs.existsSync(file)){
      const pkg=JSON.parse(fs.readFileSync(file));
      if(pkg.name&&pkg.version){packages.set(pkg.name,{directory,pkg});break;}
    }
    directory=path.dirname(directory);
  }
}
const notices=[],thirdParty=[];
for(const {directory,pkg}of [...packages.values()].sort((a,b)=>a.pkg.name.localeCompare(b.pkg.name))){
  const licenseFile=fs.readdirSync(directory).find(file=>/^(LICENSE|LICENCE|COPYING)(\..*)?$/i.test(file));
  if(!licenseFile)throw new Error('Missing license notice for '+pkg.name);
  thirdParty.push({name:pkg.name,version:pkg.version,license:pkg.license});
  notices.push(pkg.name+' '+pkg.version+'\n'+fs.readFileSync(path.join(directory,licenseFile),'utf8'));
}
fs.writeFileSync(path.join(root,'plugins/pencil/THIRD_PARTY_NOTICES.txt'),notices.join('\n\n--------------------\n\n').replace(/[ \t]+$/gm,'').trimEnd()+'\n');
fs.copyFileSync(path.join(source,'browser-companion/adapters.js'),path.join(root,'plugins/pencil/dist/browser-adapters.js'));
fs.writeFileSync(path.join(root,'plugins/pencil/dist/provenance.json'), JSON.stringify({engineVersion:version,pluginVersion:'0.2.0',bundleSha256:createHash('sha256').update(fs.readFileSync(target)).digest('hex'),browserAdapterSha256:createHash('sha256').update(fs.readFileSync(path.join(source,'browser-companion/adapters.js'))).digest('hex'),adapters:['Static Everyday import for bundling','Engine version pinned at build time','Legacy conversion disabled; runtime backups only','Legacy calendar transport disabled; native Google adapter supplies reviewed external writes'],thirdParty,inputs},null,2)+'\n');
console.log(JSON.stringify({engineVersion:version,files:inputs.length,bundleBytes:fs.statSync(target).size}));
