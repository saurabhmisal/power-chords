import {createHash} from 'node:crypto';

export function validateChain(chain, validate) {
  if (!Array.isArray(chain) || chain.length<2 || chain.length>4) throw Error('Supply a chain of 2–4 steps.');
  return chain.map(step=>{
    if (!step || typeof step!=='object' || Object.keys(step).some(k=>!['capabilityId','task','inputs','context'].includes(k)))
      throw Error('Use task, context and inputs for each chain step.');
    const input=validate(step);
    if (['26','28'].includes(input.capabilityId)) throw Error('No nested chains or schedules.');
    if (input.capabilityId==='27' && (input.inputs.request?.method || 'GET').toUpperCase()!=='GET')
      throw Error('Run writes separately for explicit approval.');
    return input;
  });
}

export function handoff(job) {
  if (job.status!=='completed' || job.pending_action || job.external_writes) throw Error('Only completed read-only steps can pass evidence.');
  const payload={id:job.id,capabilityId:job.capabilityId,name:job.name,status:job.status,
    summary:job.summary,deliverables:job.deliverables,evidence:job.evidence,
    assumptions:job.assumptions,structured:job.structured,validation:job.validation,
    artifacts:job.files.map(({name,size,sha256})=>({name,size,sha256}))};
  if (!payload.summary?.trim() || !payload.deliverables || !Array.isArray(payload.evidence))
    throw Error('Incomplete step output.');
  const json=JSON.stringify(payload);
  if (json.length>40000) throw Error('The step output exceeds the 40,000-character handoff budget. Split this chain.');
  return {...payload,sha256:createHash('sha256').update(json).digest('hex')};
}

export function verifyCitations(result, matches) {
  const refs=new Map(matches.map(m=>[m.citation,m.text]));
  if (!result.evidence.length || result.evidence.some(e=>!refs.has(e.reference) ||
      !e.detail.trim() || !refs.get(e.reference).includes(e.detail)))
    throw Error('Cite exact retrieved passages and verbatim source excerpts.');
  const evidence=new Set(result.evidence.map(e=>e.reference));
  const cited=[...Object.values(result.deliverables).join('\n').matchAll(/\[(D\d+:[^\]]+)\]/gu)].map(m=>m[1]);
  if (!cited.length || cited.some(ref=>!evidence.has(ref))) throw Error('A source citation is missing or invalid.');
}

export function taskData(context) {
  const json=JSON.stringify(context);
  if (json.length>95000) throw Error('Task and evidence exceed 95,000 characters. Split the task before retrying.');
  return json;
}
