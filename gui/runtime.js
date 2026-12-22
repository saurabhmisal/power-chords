function reviewView(tab){if(tab==='checks')checks();else if(tab==='updates')updates()}
function openWorkbook(){if(local)window.open('Prism.html','_blank','noopener');else saveFile('Prism.html',prismHTML,'text/html')}
const audioIds=['39','41'];
async function api(path,body){
 if(!local)throw Error('Open the private runtime to continue.');
 const r=await fetch('/api/runtime/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('The private service is unavailable.');
 const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed.');return data;
}
async function upload(file){
 if(file.size>10000000||!file.size)throw Error('Choose a nonempty file up to 10 MB.');
 const bytes=new Uint8Array(await file.arrayBuffer());let raw='';
 for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return {name:file.name.replace(/[^a-zA-Z0-9_.-]/g,'-'),base64:btoa(raw)};
}
function active(job){return ['running','queued'].includes(job?.status)}
function failure(e){msg(e.message||'The request failed.');}
async function runView(){
 const ticket=epoch;
 cleanupJob();$('#native').replaceChildren();$('#artifacts').replaceChildren();$('#connection').replaceChildren();
 $('#job').innerHTML='<h3>Expected output</h3>'+h.flow(c.outputs)+h.note(c.checks.join(' '));
 if(!valid){$('#mode-note').textContent='Correct the highlighted workspace inputs first.';return}
 const label=c.key==='prism'?'Use the Prism workbook for local study. To run a decision through the agent, copy the brief to your installed Prism host.':
  !c.id?'Copy the brief to the installed workflow. Processing uses the tools available to your host.':
  !local?'Copy this brief to the installed skill, or open the private server with npm run gui:serve to run the local tools.':
  'The private server saves the run locally and sends your task and relevant evidence to the signed-in Codex connection. Review the fields before starting.';
 $('#mode-note').textContent=label;
 if(!local||!c.id){
  if(c.key==='prism'&&local)$('#connection').innerHTML='<a href="Prism.html" target="_blank" rel="noopener">Open full workbook ↗</a> · <a href="http://127.0.0.1:4327/agents/prism" target="_blank" rel="noopener">Open local Prism agent ↗</a> (requires npm start)';
  return;
 }
 const area=$('#native');$('#connection').textContent='Checking the local service…';
 try{
  const state=await api('catalog');if(ticket!==epoch)return;
  const entry=state.capabilities.find(x=>x.id===c.id);if(!entry)throw Error('Skill unavailable in this version.');
  $('#connection').textContent=entry.available?'Connected · '+entry.engine:'Setup needed · '+[...(!state.connection.connected?['Codex sign-in']:[]),...(entry.missing_tools||[])].join(', ');
  const previous=state.runs.filter(x=>x.capabilityId===c.id&&/^[a-f0-9-]+$/.test(x.id)).slice(0,12);
  const required=['06','07','39','41'].includes(c.id);
  area.innerHTML=(c.id==='27'?'<label for="url">Public URL for a read-only GET</label><input id="url" type="url" required>':'')+
   (['09','27','43'].includes(c.id)?'':'<label for="files">'+(required?'Required input':'Optional supporting documents')+'</label><input id="files" type="file" '+(c.id==='06'?'required multiple':required?'required':'multiple')+' accept="'+(c.id==='07'?'.jpg,.jpeg,.png,.webp':audioIds.includes(c.id)?'.wav,.flac,.mp3,.ogg':'.txt,.md,.csv,.json,.pdf,.docx,.xlsx,.pptx,.js,.py,.geojson')+'">'+h.note('Up to 10 MB each. Files here are separate from the local preview.'))+
   (['27','43'].includes(c.id)?h.note('This run will also request the specified public URL.'):'')+
   '<div class="controls"><button class="primary" id="submit" '+(entry.available?'':'disabled')+'>Start private run</button><button id="cancel" hidden>Cancel</button></div>'+
   (previous.length?'<label for="past">Recent runs for this skill</label><select id="past">'+option('','Choose a run')+previous.map(j=>option(j.id,j.created_at.slice(0,16)+' · '+j.status)).join('')+'</select>':'');
  const start=$('#submit'),cancel=$('#cancel'),owner=c.id;
  let selected;
  const present=j=>{
   if(ticket!==epoch||j.capabilityId!==owner||!j.id.match(/^[a-f0-9-]+$/))return;
   clearTimeout(poll);selected=j;jobs.set(owner,j);
   start.disabled=!entry.available||active(j);cancel.hidden=!active(j);
   $('#job').innerHTML='<h3>'+esc(j.status)+'</h3>'+h.note(j.error||j.activity?.at(-1)?.message||'Queued');
   if(active(j)){poll=setTimeout(()=>load(j.id),1200);return}
   $('#job').innerHTML+='<details><summary>Run details and evidence</summary><pre>'+esc(JSON.stringify(j.receipts||[],null,2))+'</pre></details>';
   if(j.content)$('#job').innerHTML+='<details open><summary>Agent response</summary><pre>'+esc(j.content)+'</pre></details>';
   if(j.proposed_routine||j.pending_action)$('#job').innerHTML+='<a href="workspace.html?run='+j.id+'&capability='+owner+'">Review the proposed action in the private workspace</a>';
   if(j.status!=='completed')return;
   const files=(j.files||[]).filter(f=>f.url==='/api/runtime/jobs/'+j.id+'/files/'+encodeURIComponent(f.name)&&/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(f.name));
   $('#job').innerHTML+='<div class="stack">'+files.map(f=>'<a download href="'+esc(f.url)+'?download=1">'+esc(f.name)+' ↓</a>').join('')+'</div>';
   const values=t.fromJob?.(j);
   if(values&&!validate(t,{...v,...values})){
    const btn=document.createElement('button');btn.textContent='Use in workspace';btn.onclick=()=>{if(practicing)changeMode(false,true);Object.assign(v,values);switchTab('edit');fill()};$('#job').append(btn);
   }
   if(owner==='07'&&h.imageJob!==j.id)delete h.imageFile;
   if(t.result)disposeResult=t.result($('#artifacts'),{...j,files},h);
  };
  async function load(id){
   if(ticket!==epoch)return;
   const current=++jobRevision;cleanupJob();$('#artifacts').replaceChildren();clearTimeout(poll);
   try{const j=await api('jobs/'+id);if(ticket===epoch&&current===jobRevision)present(j)}
   catch(e){if(ticket===epoch&&current===jobRevision){failure(e);start.disabled=true;$('#job').innerHTML='<button id="retry">Reconnect to run</button>';$('#retry').onclick=()=>load(id)}}
  }
  if($('#past'))$('#past').onchange=e=>{if(e.target.value)load(e.target.value)};
  cancel.onclick=async()=>{if(!selected)return;clearTimeout(poll);const rev=++jobRevision;try{const result=await api('jobs/'+selected.id+'/cancel',{});if(rev===jobRevision)present(result)}catch(e){if(ticket===epoch&&rev===jobRevision){failure(e);load(selected.id)}}};
  start.onclick=async()=>{
   start.disabled=true;msg('');const revision=++jobRevision;
   try{
    const f=$('#files'),url=$('#url');if(f&&!f.reportValidity()||url&&!url.reportValidity()){start.disabled=false;return}
    const chosen=[...(f?.files||[])];if(chosen.length>8||chosen.reduce((n,f)=>n+f.size,0)>23000000)throw Error('Use at most eight files and 23 MB total.');
    const files=await Promise.all(chosen.map(upload));if(ticket!==epoch||revision!==jobRevision)return;
    const inputs=url?{request:{method:'GET',url:url.value}}:t.inputs?.(v)||{};
    
    const payload={capabilityId:owner,task:t.action+' · '+c.outcome,context:owner==='09'?'':$('#prompt').value,inputs,files,research:false};
    cleanupJob();$('#artifacts').replaceChildren();$('#job').textContent='Starting…';
    const j=await api('jobs',payload);if(ticket!==epoch||revision!==jobRevision)return;
    if(owner==='07'){h.imageJob=j.id;h.imageFile=chosen[0]}
    present(j);
   }catch(e){if(ticket===epoch){failure(e);start.disabled=false;$('#job').textContent='Check recent runs before retrying.'}}
  };
  const recent=previous.find(active)||jobs.get(owner);if(recent)load(recent.id);
 }catch(e){if(ticket===epoch){$('#connection').textContent='Local service unavailable. Your editable brief is still available.';failure(e)}}
}
if(!local)$('[data-tab="run"]').textContent='Use in a chat';
$('#edition').textContent=local?'Private workspace':'Portable workspace';
window.addEventListener('hashchange',route);route();
