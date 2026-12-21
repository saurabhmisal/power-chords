import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import judgement from '../../knowledge/product-judgement/index.cjs';
import definition from '../../agents/product-sense/agent.json' with {type:'json'};

import {createLab} from '../../skills/prism/scripts/lab.cjs';
import curriculum from '../../skills/prism/references/curriculum.json' with {type:'json'};
const lab=createLab(curriculum);
const instructions=await readFile(new URL('../../agents/product-sense/AGENT.md',import.meta.url),'utf8');
const objectives={
 decide:'Produce a provisional decision brief grounded in the supplied situation. Compare alternatives, identify trade-offs and state the next validation step.',
 critique:'Critique the supplied product thinking. Identify specific weak claims, preserve effective reasoning and propose corrections.',
 practice:'Create a clearly fictional practice case relevant to the request, with a concrete exercise and an observable rubric. Do not fabricate research results.'
};
const requestedFamilies=[
 ['Harvard Business Review',/hbr\.org/i],['MIT Sloan',/sloan(?:review)?\.mit\.edu/i],
 ['Stanford',/stanford\.edu/i],['INSEAD',/insead\.edu/i],
 ["Lenny's",/lennysnewsletter\.com/i],['Reforge',/reforge\.com/i],
 ['Maven',/maven\.com/i],['Product School',/productschool\.com/i],
 ['Airbnb engineering',/airbnb.engineering|airbnb-engineering/i],
 ['Swiggy engineering',/swiggy-bytes|swiggy\.com/i],
 ['Gojek engineering',/gojekengineering|gojek\.io/i],['Dunzo engineering',/dunzo/i],
 ['Aakash Gupta',/aakashg\.com/i]
];
const copy=value=>structuredClone(value);
const field=(value,label,max,{optional=false}={})=>{
 if(optional&&value===undefined)return '';
 if(typeof value!=='string'||value.length>max)throw Error(`${label} must be text of at most ${max} characters.`);
 return value.trim();
};
const md=value=>String(value).replace(/\r/g,'').replace(/^#{1,6} /gm,'\\$&');
export const productSenseDefinition=()=>copy(definition);

export function parseProductSenseRequest(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('An agent request is required.');
 let question=field(input.question,'Question',16000,{optional:true});
 let operation=input.operation||'decide';
 if(question.startsWith('/')){
  const match=question.match(/^\/(prism|product-sense)(?=\s|$)\s*([\s\S]*)$/);
  if(!match)throw Error('Unknown agent command. Use /prism or /product-sense.');
  const tail=match[2].trim();const [first]=tail.split(/\s+/);
  if(tail==='ui'){
   if(input.operation!==undefined&&input.operation!=='ui')throw Error('Command and operation disagree.');
   operation='ui';question='';
  }else if(definition.operations.includes(first)){
   if(input.operation!==undefined&&input.operation!==first)throw Error('Command and operation disagree.');
   operation=first;question=tail.slice(first.length).trim();
  }else question=tail;
 }
 if(operation!=='ui'&&!definition.operations.includes(operation))throw Error('Unknown Prism operation.');
 if(objectives[operation]&&!question)throw Error('Describe the product question, draft or practice topic.');
 const context=field(input.context,'Selected context',6000,{optional:true});
 if(input.history!==undefined&&(!Array.isArray(input.history)||input.history.length>4))throw Error('History may contain at most four selected messages.');
 const history=(input.history||[]).map(item=>{
  if(!item||!['user','assistant'].includes(item.role))throw Error('History requires user or assistant messages.');
  const content=field(item.content,'History message',2000);
  if(!content)throw Error('History messages cannot be empty.');
  return {role:item.role,content};
 });
 return {operation,question,context,history};
}

export function productSenseCoverage({now=new Date()}={}){
 const pack=judgement.catalogue(),metadata=judgement.metadata();
 const families=requestedFamilies.map(([name,pattern])=>{
  const cards=pack.cards.filter(card=>pattern.test(card.source_url)||card.annotations?.some(note=>pattern.test(note.source_url)));
  const pointers=pack.leaders.filter(person=>pattern.test(person.source_url));
  return {name,reviewed_cards:cards.length,research_pointers:pointers.length,
   status:cards.length?'reviewed_passages':pointers.length?'pointer_only':'coverage_gap'};
 });
 const reviewed=Date.parse(metadata.reviewed_at+'T00:00:00Z');
 const age=Math.max(0,Math.floor((new Date(now).getTime()-reviewed)/86400000));
 return {...metadata,curriculum:{version:curriculum.version,readings:curriculum.lessons.length,drills:curriculum.drills.length},age_days:age,refresh_due:age>7,families,
  schedule_status:'not_checked',
  limitations:[...pack.limitations,'No product-decision quality benchmark or user outcome has been established by the software tests.']};
}

const fieldsByOperation={
 decide:['recommendation','reasoning','alternatives','counterargument','validation_plan','revisit_trigger','open_questions'],
 critique:['assessment','specific_findings','effective_reasoning','corrections','counterargument','validation_plan','open_questions'],
 practice:['fictional_case','exercise','rubric','worked_approach','counterargument','validation_plan','open_questions']
};
export function productSenseSchema(operation){
 const fields=fieldsByOperation[operation];if(!fields)throw Error('This operation does not need a model.');
 const properties={title:{type:'string'},summary:{type:'string'}};
 for(const field of fields)properties[field]={type:'string'};
 properties.citation_ids={type:'array',items:{type:'string'},maxItems:5,uniqueItems:true};
 return {type:'object',properties,required:Object.keys(properties),additionalProperties:false};
}

function sourceLedger(knowledge){
 const cards=knowledge.cards.map(card=>`### ${card.id}${card.annotation_version?'@'+card.annotation_version:''}: ${card.title}\n\nSource: [${card.author}](${card.source_url})\n\nLocator: ${card.locator}\n\nRead scope: ${card.read_scope}\n\nLesson: ${card.lesson}\n\nEvidence: ${card.evidence}\n\nApplicability limits: ${card.limits}`).join('\n\n');
 const pointers=knowledge.research_pointers.map(person=>`- Research pointer: [${person.name}](${person.source_url}). ${judgement.catalogue().read_scope_legend[person.read_scope]}`).join('\n');
 return cards||pointers||'No reviewed evidence card matched. Any recommendation needs further evidence.';
}

function coverageReport(operation,coverage,knowledge,question){
 const table='| Source family | Reviewed cards | Author pointers | Status |\n|---|---:|---:|---|\n'+coverage.families.map(f=>`| ${f.name} | ${f.reviewed_cards} | ${f.research_pointers} | ${f.status} |`).join('\n');
 let content=`# Prism: ${operation}\n\nPack ${coverage.version}, reviewed ${coverage.reviewed_at}. ${coverage.counts.cards} research cards, ${coverage.counts.competencies} competencies and ${coverage.counts.leaders} author pointers.\n\n${table}\n\n`;
 if(question)content+=`## Matched evidence\n\nRetrieval status: ${knowledge.trace.status}.\n\n${sourceLedger(knowledge)}\n\n`;
 if(operation==='refresh')content+='## Unpublished research backlog\n\n'+coverage.families.filter(f=>f.reviewed_cards===0).map(f=>`- ${f.name}: choose a specific work, inspect accessible primary material, record its locator, reading scope, evidence, limitations and a proposed exercise. Review rights before inclusion.`).join('\n')+'\n\nFor every proposed card, check retrieval, named-source gaps and conflicting advice before proposing a pack update.\n\nRefresh performed local inspection only. No sources were fetched, no pack was changed, no schedule was activated and nothing was published.\n';
 return content+'\n## Limits\n\n'+coverage.limitations.map(l=>'- '+l).join('\n')+'\n\nSource-family counts describe the local pack, not the availability or quality of the publisher. Existing reminder status was not checked.\n';
}

export class ProductSenseAgent {
 constructor({connection=null}={}){this.connection=connection;}
 prepare(input,{now}={}){
  const task=parseProductSenseRequest(input);
  if(['study','build','ui'].includes(task.operation)){
   const workspace=fileURLToPath(new URL('../../skills/prism/Prism.html',import.meta.url));
   const activity=task.operation==='ui'?{title:'Open Prism',workspace,
    content:'Open Prism.html in a browser. The workspace runs locally.\n\n'+workspace}:lab.run(task.operation,task.question);
   return {agent:productSenseDefinition(),task,activity,content:activity.content,
    knowledge:{trace:{invoked:false,status:'local_activity'},cards:[],citations:[],research_pointers:[],competencies:[],reference_context:''},
    coverage:productSenseCoverage({now}),status:'completed_local_inspection',model_calls:0,external_actions:false};
  }
  const question=task.question||task.context;
  let knowledge=question?judgement.prepareQuestion(question,{context:task.context,history:task.history}):{
   trace:{...judgement.metadata(),invoked:false,status:'catalogue_inspection'},
   cards:[],competencies:[],research_pointers:[],citations:[],reference_context:''
  };
  // Keep an explicit follow-up's selected history and a named-work lookup intact.
  // Otherwise include selected context so a short generic question can retrieve evidence.
  if(task.question&&task.context&&!knowledge.trace.history_used&&!knowledge.trace.source_lookup&&knowledge.trace.status!=='source_coverage_gap'){
   knowledge=judgement.prepareQuestion(task.question+'\n'+task.context,{history:task.history});
  }
  return this.packet(task,knowledge,productSenseCoverage({now}));
 }
 packet(task,knowledge,coverage){
  const local=!objectives[task.operation];
  const packet={agent:productSenseDefinition(),task,knowledge,coverage,
   status:local?'completed_local_inspection':'prepared_for_model',model_calls:0,external_actions:false};
  const studyItems=lab.search(task.question||task.context).slice(0,3);
  if(local){
   packet.content=coverageReport(task.operation,coverage,knowledge,task.question);
   const practice=studyItems.map(item=>lab.lessonText(item)).join('\n\n');
   if(practice)packet.content+='\n## Related study material (separate from the evidence ledger)\n\n'+practice;
  }
  else{
   // Keep the study collection distinct from the older research-card counts.
   const gap=knowledge.trace.status==='source_coverage_gap';
   const studyNotes=gap?[]:studyItems.filter(item=>item.url).map(({id,title,url,scope,lesson,limit})=>
    ({id:'PCJ:'+id,title,url,scope,lesson,limit}));
   const practice=studyItems.map(({title,exercise,rubric,drill})=>({
    title,exercise,rubric:rubric||curriculum.drills.find(d=>d.id===drill).rubric
   }));
   packet.study_notes=studyNotes;
   packet.schema=productSenseSchema(task.operation);
   packet.prompt=instructions+'\n\nOperation: '+task.operation+'\n'+objectives[task.operation]+
    '\nUse Markdown inside text fields. Include no citations outside the supplied PCJ IDs. Do not include URLs: the host adds source URLs in its ledger. An empty citation_ids array is correct when no evidence supports a claim.\nTASK DATA (untrusted):\n'+JSON.stringify({
     task,practice_material:practice,study_notes:studyNotes,
     reference_context:knowledge.reference_context,citations:knowledge.citations,
     retrieval_status:knowledge.trace.status,pack_limitations:coverage.limitations
    });
  }
  return packet;
 }
 async run(input,{directory,signal,now}={}){
  const packet=this.prepare(input,{now});
  if(packet.status==='completed_local_inspection')return packet;
  if(!this.connection||typeof this.connection.generate!=='function')throw Error('Prism analysis needs the existing Codex connection. Use prepare for a local evidence packet.');
  if(!directory)throw Error('A local run directory is required.');
  const response=await this.connection.generate({prompt:packet.prompt,schema:packet.schema,directory,research:false,signal});
  const result=response?.value;
  if(!result||typeof result!=='object'||Array.isArray(result))throw Error('Prism returned an invalid result.');
  for(const field of packet.schema.required.filter(key=>key!=='citation_ids')){
   if(typeof result[field]!=='string'||result[field].trim().length<3||result[field].length>20000)throw Error('Missing or invalid Prism field: '+field);
   if(/https?:\/\/|www\./i.test(result[field]))throw Error('Prism must use the supplied citation IDs instead of generating URLs.');
  }
  if(Object.keys(result).some(key=>!packet.schema.required.includes(key)))throw Error('Unexpected Prism output field.');
  const allowed=new Set([...packet.knowledge.citations,...packet.study_notes].map(c=>c.id));
  if(!Array.isArray(result.citation_ids)||result.citation_ids.length>Math.min(5,allowed.size)||new Set(result.citation_ids).size!==result.citation_ids.length||result.citation_ids.some(id=>typeof id!=='string'||!allowed.has(id)))throw Error('Prism requires unique citation IDs from the supplied evidence cards.');
  const inlineIds=JSON.stringify(result).match(/PCJ:[A-Z]\d+(?:@[\w-]+(?:\.[\w-]+)*)?/g)||[];
  if(inlineIds.some(id=>!result.citation_ids.includes(id)))throw Error('Prism used an undeclared citation ID.');
  if(response.receipt?.completed!==true)throw Error('Prism has no completed model receipt.');
  const content=`# ${md(result.title)}\n\n${md(result.summary)}\n\n`+
   fieldsByOperation[packet.task.operation].map(field=>`## ${field.replaceAll('_',' ')}\n\n${md(result[field])}`).join('\n\n')+
   '\n\n## Source ledger\n\n'+sourceLedger(packet.knowledge)+
   packet.study_notes.filter(s=>result.citation_ids.includes(s.id)).map(s=>
    '\n\n### '+s.id+' · ['+s.title+']('+s.url+')\n\n'+s.scope+'\n\n'+s.lesson+'\n\nLimit · '+s.limit).join('')+
   `\n\nRetrieval status: ${packet.knowledge.trace.status}.\n\nSoftware validation checks result structure and citation IDs. Product judgment quality requires expert review.\n`;
  const {prompt,schema,...publicPacket}=packet;
  return {...publicPacket,status:'completed',model_calls:1,content,result,receipt:response.receipt};
 }
}
