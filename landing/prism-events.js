// Both sides of the frame boundary use this closed vocabulary. No arbitrary
// property bags, text values, navigation URLs, or per-user identifiers.
function validPrismEvent(event, activity, step) {
  if (!Number.isInteger(step) || step < 0 || step > 20) return false;
  if (typeof activity !== 'string' || !/^(?:TF-0(?:0[1-9]|[1-4]\d|5[0-5])|BA(?:0[1-9]|1\d|20)|S(?:0[1-9]|1\d|2[0-7])|D(?:0[1-9]|1[0-2])|home|learn|practice|business|help|business-help|path|lab|agent|decide|critique|sources|gaps|refresh|test|sync|worksheet|workbook)$/.test(activity)) return false;
  return [
    'page_view','prism_framework_view','prism_exercise_start','prism_exercise_complete',
    'prism_activity_start','prism_activity_step','prism_activity_complete','prism_activity_exit',
    'prism_activity_pause','prism_resume','prism_sync_start','prism_pair_code_created',
    'prism_pair_success','prism_sync_success','prism_sync_error'
  ].includes(event);
}

function validPrismScreen(name) {
  return ['home','learn','practice','lesson','exercise','business','business-lesson',
    'business-practice','help','business-help','lab','path','agent','decide','test','editor'].includes(name);
}
