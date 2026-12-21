// This local worksheet distinguishes evidence and missing context from a model response.
const modes=['Decide','Critique','Practice','Sources','Gaps','Study','Build','Refresh'];
const prism={
  title:'Decision brief',action:'Review a product decision',
  help:'Compare your proposal with the strongest alternative. Keep the evidence and the reason to change course together.',
  fields:[
    {key:'mode',label:'Prism mode',type:'select',options:modes,value:'Decide'},
    {key:'decision',label:'Decision or case',type:'textarea',rows:2,value:'Pilot support drafts with a small review team.'},
    {key:'evidence',label:'Observations · one per line',type:'textarea',rows:3,optional:true,value:'Reviewers accepted 8 of 12 trial drafts.\nHard cases were excluded.'},
    {key:'alternative',label:'Alternative',value:'Keep the existing review process.'},
    {key:'stop',label:'Reconsider if',value:'A draft contains a serious factual error.'}],
  render(v,h){
    const observations=v.evidence.split(/\n/).map(x=>x.trim()).filter(Boolean);
    return h.metric(v.mode+' · decision brief',v.decision)+h.rows([['Alternative',v.alternative],['Reconsider if',v.stop]])+
      (observations.length?h.table(['#','Your evidence'],observations.map((x,i)=>[i+1,x])):h.note('Evidence gap. Add a source before drawing conclusions.'))+
      h.note('Draft only. Use the workbook to explore cases, or send the brief to the agent for review.')+
      '<div class="controls"><button type="button" id="workbook">Open full Prism workbook ↗</button></div>';
  },
  test:{key:'evidence',value:'',includes:'Evidence gap'}
};
export default {prism};
