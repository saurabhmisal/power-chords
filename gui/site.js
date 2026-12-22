// Public editors prepare a brief locally. Only the separate private runtime can start jobs.
function openWorkbook(){
 window.open('workflows/prism/Prism.html','_blank','noopener');
}
function runView(){
 $('#mode-note').textContent=valid?'A brief is a message with your instructions. Copy it into a chat with this skill installed. You can edit it there. Remove private details before you send it.':'Correct the highlighted inputs first.';
 $('#job').innerHTML=valid?'<h3>What to look for in the reply</h3>'+h.flow(c.outputs)+'<h3>AI can make mistakes</h3>'+h.note(c.checks.join(' ')):'';
}
$('#edition').textContent='Browser editor';
window.addEventListener('hashchange',route);
route();
