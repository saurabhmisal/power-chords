const $=selector=>document.querySelector(selector);
let connected=false,busy=false;
async function api(path,body){
 const response=await fetch('/api/agents'+path,{credentials:'same-origin',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const data=await response.json();if(!response.ok)throw Error(data.error||'Prism could not complete the request.');return data;
}
const localOperation=()=>{
 const question=$('#question').value.trim();
 return question.startsWith('/')? /^\/(?:prism|product-sense)\s+(sources|gaps|refresh|study|build|ui)(?:\s|$)/.test(question):['sources','gaps','refresh','study','build'].includes($('#operation').value);
};
function syncButtons(){
 $('#run').disabled=busy||(!connected&&!localOperation());$('#prepare').disabled=busy;
 $('#question').required=!localOperation();
}
function textNode(tag,text,className){const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;}
function renderEvidence(packet){
 $('#source-cards').replaceChildren();
 for(const card of packet.knowledge.cards){
  const article=textNode('article','', 'evidence-card');
  article.append(textNode('h3',card.id+' · '+card.title));
  const link=textNode('a',card.author);link.href=card.source_url;link.target='_blank';link.rel='noopener noreferrer';article.append(link);
  article.append(textNode('p','Read scope: '+card.read_scope),textNode('p','Limits: '+card.limits));
  $('#source-cards').append(article);
 }
}
async function execute(action){
 if(busy)return;
 $('#error').hidden=true;busy=true;syncButtons();
 $('#status').textContent=action==='prepare'?'Inspecting the local evidence…':'Prism is working…';
 try{
  const question=$('#question').value.trim();
  const request={question,context:$('#context').value.trim(),...question.startsWith('/')?{}:{operation:$('#operation').value}};
  const packet=await api('/'+action,request);
  renderEvidence(packet);$('#empty').hidden=true;$('#result').hidden=false;
  const local=packet.status==='completed_local_inspection';
  $('#result-state').textContent=local?'Local inspection':action==='prepare'?'Evidence prepared':'Analysis ready';
  $('#result-note').textContent=local?'The local pack was inspected. This operation does not fetch sources or change the pack.':action==='prepare'?'Evidence prepared. No model ran and no recommendation was generated.':'Prism completed an analysis. Review the recommendation and its source limits.';
  $('#result-content').textContent=packet.content||(packet.knowledge.trace.status==='source_coverage_gap'?'The requested work has no reviewed evidence card. Prism must preserve this gap.':packet.knowledge.cards.length?'Relevant research is listed above. Run Prism to work through the decision.':'No reviewed evidence card matched. Prism can help frame the question and identify the evidence needed.');
  $('#download').hidden=!packet.download;if(packet.download)$('#download').href=packet.download;
 }catch(error){$('#error').textContent=error.message;$('#error').hidden=false;}
 finally{busy=false;syncButtons();$('#status').textContent='';}
}
$('#prism-form').addEventListener('submit',event=>{event.preventDefault();execute('run');});
$('#prepare').addEventListener('click',()=>execute('prepare'));
$('#operation').addEventListener('change',syncButtons);$('#question').addEventListener('input',syncButtons);
document.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{$('#question').value=button.dataset.example;syncButtons();$('#question').focus();}));
async function initialize(){
 const catalog=await api('');const {coverage}=catalog;
 $('#card-count').textContent=coverage.counts.cards;$('#competency-count').textContent=coverage.counts.competencies;$('#leader-count').textContent=coverage.counts.leaders;
 $('#pack-note').textContent=`Pack ${coverage.version} · reviewed ${coverage.reviewed_at}${coverage.refresh_due?' · refresh due':''}`;
 $('#coverage-body').replaceChildren();
 for(const family of coverage.families){
  const row=document.createElement('tr');
  for(const value of [family.name,family.reviewed_cards,family.research_pointers,family.status==='coverage_gap'?'Needs research':family.status==='pointer_only'?'Pointer only':'Reviewed passages'])row.append(textNode('td',String(value)));
  if(!family.reviewed_cards)row.lastElementChild.className='gap';$('#coverage-body').append(row);
 }
 const connection=await api('/connection');connected=connection.connected;
 $('#connection').textContent=connected?'Using your existing Codex connection. Inspecting evidence stays local.':'Codex analysis is unavailable. You can inspect evidence, sources and gaps locally.';
 syncButtons();
}
syncButtons();initialize().catch(error=>{$('#connection').textContent=error.message;syncButtons();});
