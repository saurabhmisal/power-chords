import {checks as research} from './live-research.mjs';
import {checks as delivery} from './live-delivery.mjs';
import {checks as field} from './live-field.mjs';
import {isDeepStrictEqual as same} from 'node:util';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const check=(description,run)=>({description,run});
const revenue=rows=>rows.reduce((sum,row)=>sum+row.revenue,0);
const native={
  '07':check('looks for the sample document number in the extracted text',
    ({job})=>/PC.?204/i.test(job.computed.ocr.text)),
  '09':check('expects the first sample document to rank highest',
    ({job})=>job.computed.semantic.matches[0].document===1),
  '19':check('requires the discount example to pass its regression checks',
    ({job})=>job.computed.javascript.passed===true),
  '24':check('expects a box width of 40 mm',
    ({job})=>job.computed.cad.dimensions_mm.width===40),
  '25':check('requires two Codex receipts',
    ({job})=>job.receipts.filter(r=>r.provider==='Codex'&&r.completed).length===2),
  '28':check('compares the dashboard rows with the SQL results and checks the total',
    async ({job,api})=>{
      if(job.computed.chain.length!==2 || !job.computed.chain.every(c=>c.status==='completed'&&c.sha256))return false;
      const [sql,dashboard]=await Promise.all(job.child_runs.map(id=>api('jobs/'+id)));
      return same(dashboard.computed.dashboard.source_rows,sql.computed.sql.rows) && revenue(sql.computed.sql.rows)===6050;
    }),
  '29':check('requires a publication decision that blocks release pending approval',
    ({job})=>job.computed.policy.some(a=>a.decision==='blocked_until_release_approval')),
  '30':check('expects the sample rows to total 6,050 in revenue',
    ({job})=>revenue(job.computed.sql.rows)===6050),
  '32':check('expects 25% conversion at the second stage',
    ({job})=>job.computed.funnel.funnel[1].conversion_from_previous===.25),
  '33':check('requires both sample prompts to receive passing Codex answers',
    ({job})=>job.computed.evaluation.pass_rate===1 && job.computed.evaluation.cases.length===2 &&
      job.computed.evaluation.cases.every(c=>c.source==='Codex')),
  '34':check('expects a next-period estimate of 2,000',
    ({job})=>job.computed.forecast.forecast.next_period===2000),
  '35':check('checks the sample total of 1,375 and the final paid state',
    ({job})=>job.computed.invoice.total===1375 && job.computed.invoice.state==='paid'),
  '36':check('expects a contribution of 2,700',
    ({job})=>job.computed.finance.unit_economics.contribution===2700),
  '39':check('looks for “prototype” followed by “Friday” in the transcript',
    ({job})=>/prototype.*Friday/i.test(job.computed.transcribe.text)),
  '40':check('checks the WAV header and a duration over two seconds',
    ({job,files})=>job.computed.speech.duration_seconds>2 && files.get('narration.wav').toString('ascii',0,4)==='RIFF'),
  '41':check('checks for four named WAV tracks over 10,000 bytes each',
    ({job,files})=>job.computed.separate.stems.length===4 && ['vocals','drums','bass','other'].every(stem=>files.get(stem+'.wav').length>10000)),
  '42':check('checks the MP4 file header',
    ({files})=>files.get('explainer.mp4').toString('ascii',0,24).includes('ftyp')),
  '50':check('expects four nodes and three links in the sample network',
    ({job})=>job.computed.geo.network_nodes===4 && job.computed.geo.network_edges===3)
};

export const liveChecks=new Map();
for(const [module,entries] of Object.entries({research,delivery,field,native})){
  for(const [id,item] of Object.entries(entries)){
    if(liveChecks.has(id) || !item.description || typeof item.run!=='function')throw Error('Invalid live check '+id);
    liveChecks.set(id,{...item,source:module==='native'?'scripts/live-checks.mjs':'scripts/live-'+module+'.mjs'});
  }
}
for(let i=1;i<=52;i++)if(!liveChecks.has(String(i).padStart(2,'0')))throw Error('Missing specific live check '+i);
if(liveChecks.size!==52)throw Error('Unexpected live check ID');

export const suiteFiles=['scripts/live-checks.mjs','scripts/live-research.mjs','scripts/live-delivery.mjs',
    'scripts/live-field.mjs','src/runtime/examples.mjs','src/runtime/engine.mjs','scripts/verify-runtime.mjs','scripts/runtime/native.py','scripts/runtime/fixtures.py','data/capability-source-map.json',
    'data/capability-guides.json','src/runtime/pipeline.mjs','src/runtime/artifacts.mjs','src/runtime/evaluation.mjs',
    'src/runtime/codex.mjs','src/runtime/native.mjs','src/runtime/server.mjs','src/agents/product-sense.mjs',
    'scripts/gui-launch.mjs','data/gui-agent-guidance.json','gui/bridge.js','gui/app.js','gui/review.js','gui/helpers.js','gui/research.js','gui/tools.js','gui/media.js','gui/prism.js','gui/runtime.js',
    'gui/style.css','gui/template.html','gui/media.css','gui/research.css','gui/tools.css','scripts/gui-build.mjs','scripts/desktop-launch.mjs','scripts/gui-mcp.mjs'];
export async function suiteVersion(){
  const hash=createHash('sha256');
  for(const file of suiteFiles){
    hash.update(file).update(await readFile(new URL('../'+file,import.meta.url)));
  }
  return hash.digest('hex');
}
