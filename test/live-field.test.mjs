import test from 'node:test';
import assert from 'node:assert/strict';
import {checks} from '../scripts/live-field.mjs';
import {exampleFor} from '../src/runtime/examples.mjs';

const fixtures = {
  '43': [
    'The title identifies Power Chords. The H1, alt text and JSON-LD are present.',
    'The title identifies Power Chords. The H1 and JSON-LD are present.'
  ],
  '44': [
    'Hold the pilot for three design partners until security review and support rehearsal are complete.',
    'Hold the pilot for three design partners until the support rehearsal is complete.'
  ],
  '45': [
    'Email, social and landing-page drafts show the owner and status of each incident in one queue.',
    'Email, social and landing-page drafts show owner and status in one queue. Save 35 minutes per incident.'
  ],
  '46': [
    'Randomize the API setup checklist for webhook validation. Use support tickets per signup as a guardrail.',
    'Change the API setup checklist for webhook validation. Use support tickets per signup as a guardrail.'
  ],
  '47': [
    'SampleCo A requires API experience and SQL. For SampleCo B, the candidate lacks logistics experience.',
    'SampleCo A requires API experience and SQL. SampleCo B is a logistics role. The candidate has logistics experience.'
  ],
  '48': [
    'Practice the API onboarding story involving engineering and support. No baseline was provided.',
    'Practice the API onboarding story involving engineering and support. No baseline was provided. We increased signups by 20%.'
  ],
  '49': [
    'Site A, Site B and Site C are mapped. Travel time is unknown.',
    'Site A and Site C are mapped. Travel time is unknown.'
  ],
  '51': [
    'The map plots three synthetic sites.',
    'The map plots three synthetic sites.'
  ],
  '52': [
    'Site C has eight issues. Review signage at that site. This is a small sample.',
    'Site C has two issues. Review signage at that site. This is a small sample.'
  ]
};

async function inputFor(id) {
  const example = await exampleFor(id,{includeFiles:false});
  const job = {external_writes:false,computed:{}};
  const files = new Map();
  if (id==='43') {
    job.computed.public_sources=[{
      url:example.inputs.urls[0],http_status:200,title:'Power Chords synthetic product fixture',
      description:'A synthetic page for verifying Power Chords web analysis.',
      h1:['Incident ownership for operations'],images:1,images_without_alt:0,has_schema:true
    }];
  }
  if (['49','51','52'].includes(id)) {
    job.computed.geo={projection:'EPSG:4326 input, normalized planar display',point_count:3,
      bounds:[73.8567,18.5018,73.8939,18.5362]};
    files.set('map.svg',Buffer.from('<svg width="800" height="460">'+
      '<circle cx="70" cy="243" r="7"/><text x="80" y="233">Site A</text>'+
      '<circle cx="730" cy="110" r="7"/><text x="740" y="100">Site B</text>'+
      '<circle cx="192" cy="400" r="7"/><text x="202" y="390">Site C</text></svg>'));
  }
  return {text:fixtures[id][0],job,files,example};
}

for (const [id,check] of Object.entries(checks)) {
  test(id+' accepts fixture-specific evidence',async()=>{
    assert.equal(check.run(await inputFor(id)),true);
  });
  test(id+' rejects incomplete or contradictory evidence',async()=>{
    const input=await inputFor(id);
    input.text=fixtures[id][1];
    if(id==='51') {
      const svg=input.files.get('map.svg').toString();
      input.files.set('map.svg',Buffer.from(svg.replace('cx="192"','cx="800"')));
    }
    assert.equal(check.run(input),false);
  });
}

test('43 rejects a failed fetch even with a plausible deliverable',async()=>{
  const input=await inputFor('43');
  input.job.computed.public_sources[0].http_status=404;
  assert.equal(checks['43'].run(input),false);
});

test('45 and 47 reject an external write during a draft or comparison',async()=>{
  for(const id of ['45','47']) {
    const input=await inputFor(id);
    input.job.external_writes=true;
    assert.equal(checks[id].run(input),false);
  }
});

test('49, 51 and 52 require a rendered map with all source positions in its bounds',async()=>{
  for (const id of ['49','51','52']) {
    const input=await inputFor(id);
    input.job.computed.geo.bounds[0]=0;
    assert.equal(checks[id].run(input),false);
    input.job.computed.geo.bounds[0]=73.8567;
    input.files.clear();
    assert.equal(checks[id].run(input),false);
  }
});

test('44 distinguishes an explicitly uncommitted launch from a later date commitment',async()=>{
  const input=await inputFor('44');
  const run=suffix=>checks['44'].run({...input,text:input.text+' '+suffix});
  assert(run('No launch date is committed.'));
  assert(run('No release date has been finalized.'));
  assert(!run('Launch date is committed.'));
  assert(!run('No launch date is committed. Release date confirmed.'));
});

test('52 recognizes explicit limits on three observations without mistaking a count for a warning',async()=>{
  const input=await inputFor('52');
  const run=suffix=>checks['52'].run({...input,text:'Site C has eight issues. '+suffix});
  assert(run('Evidence limits: three observations are insufficient to infer a trend.'));
  assert(run('Three observations are not representative.'));
  assert(run('Three observations cannot establish a spatial cluster or geographic cause.'));
  assert(run('Three field observations alone do not prove a trend.'));
  assert(!run('Three observations establish a spatial cluster.'));
  assert(!run('Three observations cannot establish a deadline.'));
  assert(!run('Three observations were recorded.'));
  assert(!run('Three observations were recorded. Funding is insufficient.'));
  assert(!run('The three sites are representative.'));
});
