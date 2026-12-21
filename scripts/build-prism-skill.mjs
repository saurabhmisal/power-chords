import {buildWorkspace} from './prism-assets.mjs';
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
const learning=[];
for(const file of ['references/curriculum.json','scripts/lab.cjs']){
 const bytes=await readFile(join(root,'skills/prism',file));
 learning.push({file,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const pack=JSON.parse(await readFile(join(target,'knowledge/pack.json'),'utf8'));
const receiptData={schema_version:1,skill:'prism',
 source:'https://github.com/saurabhmisal/power-chords',pack_version:pack.version,reviewed_at:pack.reviewed_at,
 rights:pack.rights,files:receipt,learning};
const receiptPath=join(target,'provenance.json');
await writeFile(receiptPath,JSON.stringify(receiptData,null,2)+'\n');
receiptData.workspace=await buildWorkspace(root);
await writeFile(receiptPath,JSON.stringify(receiptData,null,2)+'\n');
console.log(JSON.stringify({status:'bundled',path:join(root,'skills/prism'),pack_version:pack.version,files:receipt.length+learning.length}));
