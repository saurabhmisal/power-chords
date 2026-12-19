(()=>{
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stamp=iso=>new Date(iso).toISOString().slice(0,19).replace('T',' ');
  async function update(){
    const status=document.querySelector('#verification-status');
    try{
      const response=await fetch('/api/runtime/verification');
      if(!response.ok)throw Error('Open this page through the private local runtime.');
      const data=await response.json();
      const complete=data.cases.length===data.total;
      status.textContent=complete
        ? `${data.passed}/${data.total} passed in one full run`
        : `${data.cases.length}/${data.total} cases recorded`;
      const interval=complete&&data.created_at&&data.updated_at
        ? `Started ${stamp(data.created_at)} UTC. Finished ${stamp(data.updated_at)} UTC. `:'';
      document.querySelector('#verification-scope').textContent=interval+data.fixture_scope;
      document.querySelector('#verification-cases').innerHTML=[...data.cases]
        .sort((a,b)=>a.id.localeCompare(b.id)).map(c=>`<div class="file-card">
          <strong>${escape(c.name)}</strong><span>${c.passed?'✓ Passed':'Needs attention'}</span>
          ${c.error?`<p class="error">${escape(c.error)}</p>`:''}
          ${c.run_id?`<a href="workspace.html?run=${encodeURIComponent(c.run_id)}&amp;capability=${encodeURIComponent(c.id)}">Inspect actual result ↗</a>`:''}
          <small>${c.output_files?.length||0} generated files · ${c.model_steps||0} Codex steps · ${c.native_steps||0} processing steps</small>
        </div>`).join('');
      if(!complete)setTimeout(update,5000);
    }catch(error){status.textContent=error.message;}
  }
  update();
})();
