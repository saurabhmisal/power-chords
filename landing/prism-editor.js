// One exercise per attempt, including the embedded example. Use only control
// identities. A choice, its index and any entered text stay in the editor.
function observePrismEditor(doc,emit,eligible) {
  let active=false;
  const exit=()=>{
    if(active)emit('prism_activity_exit','practice',1);
    active=false;
  };
  function interaction(e) {
    if (!eligible()) { active=false;return; }
    if (e.target.closest('#restart,#practice,#return-draft')) return exit();
    if (e.target.closest('#activity-controls button,#activity-controls input,#fields input,#fields textarea,#fields select')) {
      if (!active) emit('prism_exercise_start','practice',1);
      active=true;
    } else if (active && e.target.closest('#jump-result,#see-result,#carry,#to-chat')) {
      active=false;
      emit('prism_exercise_complete','practice',2);
    }
  }
  doc.addEventListener('click',interaction);
  doc.addEventListener('input',interaction);
  doc.defaultView.addEventListener('pagehide',exit);
  return exit;
}
