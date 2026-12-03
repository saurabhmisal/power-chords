const s=(maxLength=200,minLength=1)=>({type:'string',minLength,maxLength});
const b={type:'boolean'},n=(minimum,maximum)=>({type:'integer',minimum,maximum});
const e=values=>({type:'string',enum:values}),list=(items,maxItems=30)=>({type:'array',items,maxItems});
const object=properties=>({type:'object',properties,additionalProperties:false});
const source=object({id:s(160),title:s(200),version:n(1,1000000),text:s(20000),excerpted:b});
const contextPacket=object({schema:e(['pencil-power-chords-context']),version:e([1]),project:s(160),projectName:s(200),objective:s(2000),sources:list(source,20),notice:s(2000,0)});
contextPacket.properties.version={type:'integer',enum:[1],minimum:1,maximum:1};
contextPacket.required=['schema','version','project','objective','sources'];
const id=s(160),capability={...s(2),pattern:'^\\d{2}$'};
const tool=(name,description,properties={},required=[],write=false,external=false)=>({name,description,inputSchema:{...object(properties),required},annotations:{readOnlyHint:!write,destructiveHint:false,idempotentHint:!write,openWorldHint:external}});
export const tools=[
  tool('power_chords_status','Inspect the standalone Power Chords plugin, pinned source revision, local storage and actual available processing tools. Does not require Pencil.'),
  tool('power_chords_catalog','List the 52 stable capability IDs, names, families, enabled state and execution requirements. Host instructions and installed processing adapters are reported separately.',{family:s(100),query:s(200),enabledOnly:b}),
  tool('power_chords_guide','Read one version-pinned capability guide and its source/permission boundaries. Upstream references are documentation, not permission to run repository code.',{id:capability},['id']),
  tool('power_chords_toggle','Enable or disable a capability for this user. Disabled capabilities cannot be prepared or completed.',{id:capability,enabled:b},['id','enabled'],true),
  tool('power_chords_prepare','Prepare a capability run for the current Codex model using supplied text or a selected Pencil context packet. Returns the actual instructions and acceptance criteria. Preparation alone is not execution.',{id:capability,title:s(200),objective:s(2000),context:s(20000),contextPacket,requestId:s(100)},['id','objective','requestId'],true),
  tool('power_chords_complete','Save an actual user-requested result after executing a prepared capability in the host. Clearly distinguish host-reported receipts from verified native execution. Never claim external actions occurred without evidence. Original Pencil source references remain pinned for reviewed write-back.',{runId:id,text:s(100000),receipts:list(object({tool:s(160),action:s(1000),completed:b,evidence:s(4000)}),30),files:list(object({name:s(120),text:s(100000),mimeType:s(100)}),10)},['runId','text'],true),
  tool('power_chords_runs','List recent prepared, completed and native runs without copying full private context into the result.',{limit:n(1,100)}),
  tool('power_chords_native','Execute an existing bounded local processing operator. This does real processing and records verified native receipts. Optional OCR, media, embeddings and isolated JavaScript dependencies must be installed separately. Model downloads require explicit opt-in. SQL runs against the supplied local dataset, not a production database.',{operation:e(['health','ingest','ocr','semantic','data','forecast','funnel','finance','dashboard','sql','transcribe','speech','separate','video','geo','javascript']),data:{type:'object',additionalProperties:true},files:list(object({path:s(4000),name:s(120)}),20),allowModelDownload:b},['operation'],true,true),
  tool('power_chords_render','Create a real graph SVG, data dashboard HTML, invoice or CAD box artifact from supplied structured data. Does not independently validate business assumptions.',{kind:e(['graph','dashboard','invoice','cad-box']),title:s(200),data:{type:'object',additionalProperties:true}},['kind','data'],true),
  tool('power_chords_workflow','List or run the existing deterministic Workroom workflows for discovery, integration readiness, product decisions and launch readiness. Produces an actual evidence-grounded Markdown draft without another model.',{action:e(['list','run']),workflowId:e(['discovery-to-prd','integration-readiness','product-decision','launch-readiness']),title:s(160),objective:s(1000),context:s(20000),contextPacket},['action'],true),
  tool('power_chords_artifact','Export a selected encrypted result to a local file and verify its hash. Share only with the intended audience.',{id},['id'],true),
  tool('power_chords_result_for_pencil','Prepare a completed result for pencil_accept_result. This returns only that reviewed run and its original source references; it never opens or edits a Pencil database.',{runId:id},['runId']),
  tool('power_chords_judgement','Retrieve attributed product-judgement guidance using the existing bounded local decision graph. Research summaries are references, not proof of the user’s facts.',{question:s(4000),context:s(24000)},['question']),
  tool('power_chords_reversereel','Convert a permitted short video to timestamped knowledge using the existing ReverseReel engine. Local media requires ffmpeg/ffprobe and captions or explicitly permitted local speech recognition. Public URLs additionally require yt-dlp and networkApproved=true; no access-control bypass or personal browser cookies are used.',{source:s(4000),transcriptPath:s(4000),title:s(120),ocr:b,networkApproved:b,allowModelDownload:b},['source'],true,true),
  tool('power_chords_knowledge_search','Search previously saved ReverseReel notes in this encrypted plugin workspace.',{query:s(1000),limit:n(1,30)},['query'])
];
export function validate(value,schema,label='arguments',depth=0){
  if(depth>12)throw new Error('Input nesting is too deep.');
  if(schema.type==='object'){
    if(!value||typeof value!=='object'||Array.isArray(value))throw new Error(label+' must be an object.');
    for(const key of schema.required||[])if(!Object.hasOwn(value,key))throw new Error(label+'.'+key+' is required.');
    for(const [key,item]of Object.entries(value)){const child=schema.properties?.[key];if(child)validate(item,child,label+'.'+key,depth+1);else if(schema.additionalProperties!==true)throw new Error('Unsupported field: '+key);}
  }else if(schema.type==='array'){if(!Array.isArray(value)||value.length>schema.maxItems)throw new Error(label+' must be a bounded array.');for(const item of value)validate(item,schema.items,label,depth+1);}
  else if(schema.type==='string'){if(typeof value!=='string'||value.length<(schema.minLength||0)||value.length>(schema.maxLength||Infinity)||schema.minLength>0&&!value.trim()||schema.pattern&&!new RegExp(schema.pattern).test(value))throw new Error(label+' is invalid.');}
  else if(schema.type==='boolean'&&typeof value!=='boolean')throw new Error(label+' must be boolean.');
  else if(schema.type==='integer'&&(!Number.isSafeInteger(value)||value<schema.minimum||value>schema.maximum))throw new Error(label+' is out of range.');
  if(schema.enum&&!schema.enum.includes(value))throw new Error(label+' is not supported.');
}
