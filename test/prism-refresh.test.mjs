import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const script=file=>read(file).split('<script>').pop().split('</script>')[0];
const app=script('landing/prism-learn.html');

function tab(){
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,setItem:(key,text)=>data.set(key,text),removeItem:key=>data.delete(key)};
}
// Each load has a fresh script context. Only the simulated browser tab survives.
function load(sessionStorage,hash='#help'){
 const nodes={},events={};
 const querySelector=selector=>nodes[selector]??={
  hidden:true,addEventListener(name,listener){this[name]=listener},close(){},focus(){},remove(){}
 };
 const document={querySelector,querySelectorAll:()=>[],addEventListener(name,fn){(events[name]??=[]).push(fn)}};
 const context=vm.createContext({document,location:{hash,pathname:'/learn.html'},window:{sessionStorage,addEventListener(){},scrollTo(){}}});
 const run=code=>vm.runInContext(code,context);
 run(app);
 return {run,nodes,html:()=>nodes['#stage'].innerHTML,input(field,value){
  for(const fn of events.input)fn({target:{id:field,dataset:{field},value}});
 }};
}

test('Get unstuck saves each edit immediately and reset clears only this Prism draft',()=>{
 assert.equal(app,script('site/workflows/prism/learn.html'));
 const storage=tab();
 storage.setItem('unrelated','untouched');
 const first=load(storage);
 first.input('help-problem','Missing the bus');
 first.run("Object.assign(notes.help,{shown:true,startedProblem:notes.help.problem,step:1})");
 first.input('help-answer-1','Find the keys <early>');
 const next=load(storage);
 assert.match(next.html(),/Missing the bus/);
 assert.match(next.html(),/help-answer-1/);
 assert.match(next.html(),/Find the keys &lt;early&gt;/);
 assert.doesNotMatch(load(tab()).html(),/Find the keys/);
 next.nodes['#confirm-reset'].click();
 assert.deepEqual([...storage.data],[['unrelated','untouched']]);
 assert.doesNotMatch(load(storage).html(),/Missing the bus/);
});

test('Practice drafts, guided methods, business answers and progress survive reload',()=>{
 const storage=tab();
 const page=load(storage,'#exercise/tf-013');
 page.input('practice-answer','Check the route.');
 page.run("notes.context='study'");
 page.input('practice-answer','Check the schedule.');
 page.run(`
  Object.assign(ts(topic('tf-013')),{checks:[0],revealed:true,hint:1,transfer:'Check tomorrow'});
  Object.assign(baAnswers('BA05'),{choice:0,reason:'Compare both',revealed:true});
  notes.help.answers[0]='General draft';
  selectHelpMethod('tf-013');
  notes.help.answers[1]='Specific draft';
  Object.assign(notes.lab,{first:'A',step:2,transfer:'Start early'});
  Object.assign(notes.path,{goal:'choice',reflection:'Take another route'});
  notes.agent.fromHelp=true;
  saveNotes();
 `);
 const again=load(storage,'#exercise/tf-013');
 assert.match(again.html(),/Check the schedule/);
 assert.equal(again.run('JSON.stringify(notes)'),page.run('JSON.stringify(notes)'));
 assert.match(load(storage,'#home').html(),/data-go="exercise\/tf-013"/);
 assert.match(load(storage,'#business-practice/BA05').html(),/Compare both/);
});

test('Damaged drafts and blocked storage leave the editor usable',()=>{
 const storage=tab();
 const key=load(storage).run('notesKey');
 storage.setItem(key,'{');
 const page=load(storage);
 assert.equal(page.nodes['#notes-warning'].hidden,false);
 page.input('help-problem','New draft');
 assert.match(load(storage).html(),/New draft/);
 const denied=()=>{throw Error('Unavailable')};
 for(const limit of [{getItem:denied,setItem:denied},{...tab(),setItem:denied}]){
  const limited=load(limit);
  limited.input('help-problem','Can still write');
  assert.equal(limited.nodes['#notes-warning'].hidden,false);
  assert.equal(limited.run('notes.help.problem'),'Can still write');
 }
});

test('Product Sense restores its own workbook and can remove it independently',()=>{
 const app=read('scripts/prism-ui/workspace.js').replace(/\ndraw\(\);\s*\}\)\(\);\s*$/,'\nglobalThis.ui={state,saveSession,clearSession};})();');
 const sessionStorage=tab();
 const open=()=>{
  const document={getElementById:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
  const curriculum={lessons:[{id:'S01'}],drills:[]};
  const context={window:{sessionStorage,PrismEvidence:{curriculum}},location:{pathname:'/Prism.html'},document};
  vm.runInNewContext(app,context);
  return context.ui;
 };
 load(sessionStorage).input('help-problem','Keep this');
 const first=open();
 first.state.page='practice';
 first.state.notes.S01='An example decision';
 first.saveSession();
 const again=open();
 assert.equal(again.state.page,'practice');
 assert.equal(again.state.notes.S01,'An example decision');
 again.clearSession();
 assert.equal(open().state.notes.S01,undefined);
 assert.match(load(sessionStorage).html(),/Keep this/);
});
