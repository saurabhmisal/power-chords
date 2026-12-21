# Shared GUI developer contract
Write a pure ES module exporting a default object keyed by the exact two-digit string ID or workflow slug, e.g.
```js
const tools = {
 '02': {title:'Trial calculator', action:'Estimate trials', help:'Adjust the reachable audience and rate.', 
 fields:[{key:'workers',label:'Reachable workers',type:'number',value:800,min:0,max:1000000,step:1},{key:'rate',label:'Trial rate (%)',type:'range',min:0,max:100,value:10,step:1}],
 render(v,h){return h.metric('Trial orders',Math.round(v.workers*v.rate/100))+h.note('This is an estimate.')},
 test:{key:'rate',value:15,includes:'120'}
 }
};
export default tools;
```
Fields: type defaults text. Supported number (default step any), range, text, textarea (rows), select (options array of strings), checkbox (value boolean). All required by default except checkbox, optional:true for optional. Numeric values are numbers. Max 10000 chars default. No file fields, shared upload provided by runtime. Optional validate(v) returns string error or falsy. Optional inputs(v) returns safe structured runtime input object for IDs supporting them, never trigger external actions. Local render may return plain escaped HTML or combine helpers h.metric(label,value), h.note(text), h.rows([[label,value],...]), h.bars([[label,number],...]), h.flow(['text','text']), h.button(label,key,value,activeBoolean) sets a field, h.esc(value) escapes HTML, h.table(['header','header'],[[cell,cell],...]). All helpers autoescape their arguments, except raw markup you supply. Do not interpolate user data into raw HTML, SVG etc without escaping/validation. Use distinctive task-specific visuals, real useful computations/editors. Buttons type button. Optional special DOM functions mount(root, v, h) called after render, may return cleanup. Optional result(root,job,h) for live artifacts. No imports; self-contained module, no eval or network. Every test changes ONE field from default and expects a substring of rendered visible text, case sensitive. No data writes or clipboard. App shell covers download, reset, save, history, evaluation, agent checks and handoff. Common CSS classes .metric .note .flow .grid .stack .sheet .tag .row .controls. Variables --ink --paper --cream --accent (#a83600) --orange (#fd5904) --line (#cfc4b4) --muted --display (Oswald) --mono. Scope extra css per module by unique class prefix. Aim for 300px narrow panels. No copied upstream source. No question prompts to user. Work only under gui/ and do not edit this contract.
