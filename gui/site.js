// Public editors prepare a brief locally. Only the separate private runtime can start jobs.
function openWorkbook(){
 window.open('workflows/prism/Prism.html','_blank','noopener');
}
function runView(){
 $('#mode-note').textContent=valid?'Copy this brief into your AI app with the skill installed. No request is sent from this editor.':'Correct the highlighted inputs first.';
 $('#job').innerHTML=valid?'<h3>What to request</h3>'+h.flow(c.outputs)+'<h3>Before you share</h3>'+h.note(c.checks.join(' ')):'';
}
$('#edition').textContent='Browser editor';
window.addEventListener('hashchange',route);
route();
