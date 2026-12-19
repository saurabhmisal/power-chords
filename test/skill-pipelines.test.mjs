// Offline dispatch and rejection tests. All tasks are synthetic. The model double
// checks the prompt contract and returns fixed data, so this cannot grade prose.
import {coverageFor} from '../scripts/skill-coverage.mjs';
import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import guides from '../data/capability-guides.json' with {type: 'json'};

// The chosen native paths use only Python's standard library. No installed
// models, data downloads, service accounts, HTTP calls or media tools are used.
const previous = process.env.POWER_CHORDS_RUNTIME_PYTHON;
process.env.POWER_CHORDS_RUNTIME_PYTHON = 'python3';
const {CapabilityRuntime} = await import('../src/runtime/engine.mjs');
if (previous === undefined) delete process.env.POWER_CHORDS_RUNTIME_PYTHON;
else process.env.POWER_CHORDS_RUNTIME_PYTHON = previous;

const graphs = new Set(['05','08','11','12','15','17','18','23','25']);
const previews = new Set(['16','21','22']);

const quantities = {rows: [{units: 4}, {units: 8}, {units: 12}]};
const sites = {rows: [{lat: 2, lon: 3}, {lat: 5, lon: 6}]};
const road = {geojson: {features: [
  {geometry: {type:'LineString', coordinates:[[1,2],[3,4],[5,6]]}}
]}};
const task = 'Review these synthetic observations.';
const valid = {
  '26': {routine: {capabilityId:'01', task, interval_seconds:120}},
  '27': {request: {url:'https://example.invalid/action', method:'POST'}},
  '28': {chain: [{capabilityId:'01',task}, {capabilityId:'10',task}]},
  '29': {actions: [{method:'GET'}, {method:'POST'}, {type:'publish'}]},
  '30': {...quantities, query:'SELECT SUM(units) AS total FROM data'},
  '31': quantities,
  '32': {rows: [{stage:'Start', count:12}, {stage:'Finish', count:3}]},
  '33': {cases: [{answer:'4',expectedEquals:'4'}, {answer:'14',expectedEquals:'4'}]},
  '34': {...quantities, value_column:'units'},
  '35': {items:[{quantity:2,unit_price:5}], events:['issue']},
  '36': {rows: [{revenue:12,cost:3},{revenue:8,cost:2}]},
  '37': quantities, '38': quantities,
  '49': sites, '50': road, '51': sites, '52': quantities
};

// These failures must stop before any model response, including in child jobs.
const badSite = {rows:[{lat:91, lon:0}]};
const rejectedInputs = {
  '06': [{}, /Upload a document/],
  '07': [{}, /Upload an image/],
  '09': [{urls:['https://example.invalid']}, /authorized local documents/],
  '27': [{}, /HTTP request with a URL/],
  '28': [{chain:[{capabilityId:'01',task},{capabilityId:'28',task}]}, /No nested chains/],
  '30': [{rows:[],query:'SELECT * FROM data'}, /Supply a dataset/],
  '31': [{rows:[]}, /Supply CSV or structured rows/],
  '32': [{rows:[{stage:'Start',count:-1}]}, /non-negative/],
  '33': [{cases:[{answer:'4'}]}, /exactly one answer check/],
  '34': [{rows:[{v:1},{v:2}]}, /at least three numeric/],
  '35': [{items:[{quantity:1,unit_price:5}],events:['void']}, /Invalid invoice transition/],
  '36': [{rows:[{revenue:1}]}, /requires revenue and cost/],
  '37': [{rows:[]}, /Supply CSV or structured rows/],
  '38': [{rows:[]}, /Supply CSV or structured rows/],
  '39': [{}, /Upload an audio file/],
  '40': [{text:'x'.repeat(6001)}, /6000 characters/],
  '41': [{}, /Upload an audio file/],
  '43': [{}, /Supply a public website URL/],
  '49': [badSite, /Coordinates must be valid/],
  '50': [{}, /Supply coordinate rows/],
  '51': [badSite, /Coordinates must be valid/],
  '52': [badSite, /Coordinates must be valid/]
};

function malformedResponse(id) {
  if (graphs.has(id)) return /unique declared nodes/;
  if (previews.has(id)) return /No (runnable HTML prototype|wireframe preview)/;
  if (id==='24') return /CAD dimensions/;
  if (id==='26') return /recursive orchestration/;
  if (id==='42') return /no renderable scenes/;
  return /required deliverable is missing/;
}

function reply(id, fields, fail) {
  const deliverables = Object.fromEntries(fields.map(key => [key, 'Synthetic content for deliverable ' + key]));
  let structured = {};
  const files = [];
  if (graphs.has(id)) {
    structured = {nodes:[{id:'a'},{id:'b'}], edges:[{from:'a',to:fail?'missing':'b'}]};
  } else if (previews.has(id)) {
    if (!fail) files.push({name:id==='21'?'wireframe.html':'prototype.html',content:'<main>Example</main>'});
  } else if (id==='24') {
    structured = {width:fail?-1:5, height:10, depth:20};
  } else if (id==='42') {
    structured = {scenes:[{title:'Only one scene'}]};
  } else if (fail && id!=='26') {
    deliverables[fields.at(-1)] = 'too short';
  }
  return {title:'Synthetic check', summary:'Sample observations', deliverables, files,
    structured_json:JSON.stringify(structured), evidence:[], assumptions:[], validation:[]};
}

async function exercise(t, c, fail, rejection) {
  const directory = await mkdtemp(join(tmpdir(), 'pc-offline-'));
  t.after(() => rm(directory, {recursive:true,force:true}));
  const calls = [];
  const codex = {
    status: async () => ({connected:true}),
    async generate({prompt, schema}) {
      calls.push(prompt);
      const fields = schema.properties.deliverables?.required;
      const value = fields ? reply(c.id, fields, fail) : {review:'Review the proposed ownership.'};
      return {value,receipt:{provider:'Offline test double',completed:true}};
    }
  };
  const runtime = await new CapabilityRuntime({directory, codex}).initialize();
  const rejected = rejection ?? (fail && rejectedInputs[c.id]);
  let inputs = rejected ? rejected[0] : valid[c.id] ?? {};
  if (c.id==='26' && fail) inputs = {routine:{capabilityId:'26'}};
  const context = c.id==='06' && !fail ? 'Only the supplied text.' : '';
  const start = await runtime.start({capabilityId:c.id, task, context, inputs});
  const job = await runtime.wait(start.id);
  assert.equal(job.external_writes, false);
  assert.equal(runtime.schedules.size, 0);
  if (fail) {
    assert.equal(job.status, 'failed');
    assert.match(job.error, rejected ? rejected[1] : malformedResponse(c.id));
    assert.equal(calls.length, rejected ? 0 : 1);
    if (rejection) {
      assert(job.activity.some(event=>event.message==='Running geo processing.'));
    } else if (['06','07','09','27','28','39','41','42','43','50'].includes(c.id)) {
      assert(!job.activity.some(event => /^Running .* processing/.test(event.message)),
        'The invalid request should stop before starting a native tool.');
    }
    assert.deepEqual(job.child_runs, []);
    assert.deepEqual(job.files, []);
    assert.equal(runtime.actions.size, 0);
    return;
  }

  assert.equal(job.status, c.id==='27' ? 'awaiting_approval' : 'completed', job.error);
  const main = calls.find(prompt => prompt.includes('capability ' + c.name + '.'));
  assert(main?.includes(c.steps.join('; ')));
  assert(main.includes(c.validation));
  assert.equal(Object.keys(job.deliverables).length, c.outputs.length);
  for (const label of c.outputs) assert(job.content.includes('## ' + label + '\n'));
  const has = name => assert(job.files.some(file => file.name===name && file.size>0), name);
  for (const name of ['result.md','execution-receipt.json','structured-result.json']) has(name);
  if (graphs.has(c.id)) has('workflow.svg');
  if (previews.has(c.id)) has(c.id==='21' ? 'wireframe.html' : 'prototype.html');

  switch (c.id) {
    case '06': assert.equal(job.computed.ingest.documents[0].text, context); break;
    case '10':
      assert.match(main,/current baseline from the target/);
      assert.match(main,/mark the baseline as unknown/);
      assert.match(main,/exclusions as non-goals/);
      break;
    case '12':
      assert.match(main,/headcount for each role and the planning horizon/);
      assert.match(main,/Preserve the supplied dependency names in node labels/);
      break;
    case '52':
      assert.match(main,/pair each safe site label with its observed issue count/);
      assert.match(main,/State when the sample is small/);
      assert.equal(job.computed.data.numeric_summary.units.mean, 8);
      break;
    case '19': assert.equal(job.computed.javascript, undefined); break; // No code, report only.
    case '24': has('model.stl'); assert.equal(job.computed.cad.triangles, 12); break;
    case '25': has('independent-review.md'); assert.equal(calls.length, 2); break;
    case '26': has('routine.json'); assert.deepEqual(job.proposed_routine, inputs.routine); break;
    case '27':
      assert.equal(runtime.actions.size, 1);
      assert.equal(job.pending_action.method, 'POST');
      await runtime.cancel(job.id);
      assert.equal(runtime.actions.size, 0);
      break;
    case '28':
      assert.equal(job.child_runs.length, 2);
      assert.equal(JSON.parse(calls[1].split('TASK DATA:\n')[1]).previous_step.id, job.child_runs[0]);
      has('chain-handoffs.json');
      break;
    case '29': assert.deepEqual(job.computed.policy.map(a => a.decision),
      ['read_allowed','explicit_approval_required','blocked_until_release_approval']); break;
    case '30': assert.deepEqual(job.computed.sql.rows, [{total:24}]); break;
    case '31': has('dashboard.html'); assert.equal(job.computed.dashboard.numeric_summary.units.sum, 24); break;
    case '32': assert.equal(job.computed.funnel.funnel[1].conversion_from_previous, 0.25); break;
    case '33': assert.equal(job.computed.evaluation.pass_rate, 0.5); break;
    case '34': assert.equal(job.computed.forecast.forecast.next_period, 16); break;
    case '35': assert.equal(job.computed.invoice.state, 'issued'); break;
    case '36': assert.equal(job.computed.finance.unit_economics.contribution, 15); break;
    case '37': has('dashboard.html'); assert.equal(job.computed.data.row_count, 3); break;
    case '38':
      assert.match(main,/Keep each label beside its number and unit/);
      assert.match(main,/remaining hours as available minus planned/);
      assert.equal(job.computed.data.numeric_summary.units.mean, 8);
      break;
    case '49': case '51': has('map.svg'); assert.deepEqual(job.computed.geo.bounds, [3,2,6,5]); break;
    case '50': has('map.svg'); assert.equal(job.computed.geo.network_edges, 2); break;
  }
}

describe('Offline skill pipelines', {concurrency:6}, () => {
  for (const c of guides.capabilities) {
    const label = c.id + ' ' + c.slug;
    if (!coverageFor(c.id).rejectionOnly) test(label + ' dispatch and artifacts', t => exercise(t, c, false));
    test(label + ' rejection', t => exercise(t, c, true));
    if(['50','51'].includes(c.id)) {
      test(label + ' cannot bypass rendering with a table missing coordinate columns', t =>
        exercise(t, c, true, [{rows:[{name:'North'}]}, /Supply latitude.*longitude rows/]));
    }
  }
});
