import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const target=join(root,'skills/prism/references');
const files=['index.cjs','core.cjs','graph.cjs','decision-routes.json','pack.json'];
await mkdir(join(target,'knowledge'),{recursive:true});
await writeFile(join(root,'skills/prism/LICENSE'),await readFile(join(root,'LICENSE')));
const receipt=[];
for(const file of files){
 const bytes=await readFile(join(root,'knowledge/product-judgement',file));
 await writeFile(join(target,'knowledge',file),bytes);
 receipt.push({file:'knowledge/'+file,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const pack=JSON.parse(await readFile(join(target,'knowledge/pack.json'),'utf8'));
await writeFile(join(target,'provenance.json'),JSON.stringify({schema_version:1,skill:'prism',
 source:'https://github.com/saurabhmisal/power-chords',pack_version:pack.version,reviewed_at:pack.reviewed_at,
 rights:pack.rights,files:receipt},null,2)+'\n');
console.log(JSON.stringify({status:'bundled',path:join(root,'skills/prism'),pack_version:pack.version,files:receipt.length}));
