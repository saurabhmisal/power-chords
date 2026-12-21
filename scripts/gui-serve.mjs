import {readFile,writeFile} from 'node:fs/promises';
import {buildGui,root,catalog} from './gui-build.mjs';
import {buildLanding} from './landing.mjs';
import {join} from 'node:path';
const output=join(root,'.local/gui-server');
await buildLanding(output);
await buildGui(output,{privateRuntime:true});
// Only the local review site has links into this private runtime.
for(const c of catalog){
 const page=join(output,c.id?'capabilities':'workflows',c.slug,'index.html');
 const html=await readFile(page,'utf8');
 const anchor=c.id?'<div class="guide-actions">':'</nav>';
 const at=html.indexOf(anchor,html.indexOf('class="pc-breadcrumb"'));
 if(at<0)throw Error('Missing GUI link target '+c.slug);
 const offset=at+anchor.length;
 await writeFile(page,html.slice(0,offset)+'<a class="pc-button" href="../../workspaces.html#'+c.key+'">Open workspace</a>'+html.slice(offset));
}
process.env.POWER_CHORDS_PREVIEW_DIR=output;
process.env.POWER_CHORDS_RUNTIME_PORT??='4385';
process.env.POWER_CHORDS_RUNTIME_DIR??=join(root,'.local/gui-jobs');
await import('../src/runtime/server.mjs');
console.log('Open http://127.0.0.1:'+process.env.POWER_CHORDS_RUNTIME_PORT+'/workspaces.html');
