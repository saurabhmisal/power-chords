import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const script=file=>read(file).split('<script>').pop().split('</script>')[0];
const app=script('landing/prism-learn.html');

function storageArea(){
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,setItem:(key,text)=>data.set(key,text),removeItem:key=>data.delete(key)};
}
// A new visit shares the browser profile and gets a fresh tab storage area.
function load(localStorage,hash='#help',sessionStorage=storageArea()){
 const nodes={},events={};
 const querySelector=selector=>nodes[selector]??={
  hidden:true,addEventListener(name,listener){this[name]=listener},close(){},focus(){},remove(){}
 };
 const document={querySelector,querySelectorAll:()=>[],addEventListener(name,fn){(events[name]??=[]).push(fn)}};
 const context=vm.createContext({document,location:{hash,pathname:'/learn.html'},window:{localStorage,sessionStorage,addEventListener(){},scrollTo(){}}});
 const run=code=>vm.runInContext(code,context);
 run(app);
 return {run,nodes,html:()=>nodes['#stage'].innerHTML,input(field,value){
  for(const fn of events.input)fn({target:{id:field,dataset:{field},value}});
 }};
}

test('Get unstuck saves each edit immediately and reset clears only this Prism draft',()=>{
 assert.equal(app,script('site/workflows/prism/learn.html'));
 const storage=storageArea();
 storage.setItem('unrelated','untouched');
 const first=load(storage);
 first.input('help-problem','Missing the bus');
 first.run("Object.assign(notes.help,{shown:true,startedProblem:notes.help.problem,step:1})");
 first.input('help-answer-1','Find the keys <early>');
 const next=load(storage);
 assert.match(next.html(),/Missing the bus/);
 assert.match(load(storage,'#home').html(),/data-go="help"/);
 assert.match(next.html(),/help-answer-1/);
 assert.match(next.html(),/Find the keys &lt;early&gt;/);
 assert.doesNotMatch(load(storageArea()).html(),/Find the keys/);
 next.nodes['#confirm-reset'].click();
 assert.deepEqual([...storage.data],[['unrelated','untouched']]);
 assert.doesNotMatch(load(storage).html(),/Missing the bus/);
});

test('Practice drafts, guided methods, business answers and progress survive a new tab',()=>{
 const storage=storageArea();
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
 const storage=storageArea();
 const key=load(storage).run('notesKey');
 storage.setItem(key,'{');
 const page=load(storage);
 assert.equal(page.nodes['#notes-warning'].hidden,false);
 page.input('help-problem','New draft');
 assert.match(load(storage).html(),/New draft/);
 const denied=()=>{throw Error('Unavailable')};
 for(const limit of [{getItem:denied,setItem:denied},{...storageArea(),setItem:denied}]){
  const limited=load(limit);
  limited.input('help-problem','Can still write');
  assert.equal(limited.nodes['#notes-warning'].hidden,false);
  assert.equal(limited.run('notes.help.problem'),'Can still write');
 }
});

test('Product Sense restores its own workbook and can remove it independently',()=>{
 const app=read('scripts/prism-ui/workspace.js').replace(/\ndraw\(\);\s*\}\)\(\);\s*$/,'\nglobalThis.ui={state,saveSession,clearSession};})();');
 const localStorage=storageArea();
 const open=()=>{
  const document={getElementById:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
  const curriculum={lessons:[{id:'S01'}],drills:[]};
  const context={window:{localStorage,sessionStorage:storageArea(),addEventListener(){},PrismEvidence:{curriculum}},location:{pathname:'/Prism.html'},document};
  vm.runInNewContext(app,context);
  return context.ui;
 };
 load(localStorage).input('help-problem','Keep this');
 const first=open();
 first.state.page='practice';
 first.state.notes.S01='An example decision';
 first.saveSession();
 const again=open();
 assert.equal(again.state.page,'practice');
 assert.equal(again.state.notes.S01,'An example decision');
 again.clearSession();
 assert.equal(open().state.notes.S01,undefined);
 assert.match(load(localStorage).html(),/Keep this/);
});

test('Older tab-only work moves to this browser and is not revived after a reset',()=>{
 const profile=storageArea(),legacy=storageArea();
 const key=load(profile).run('notesKey');
 const first=load(profile);
 first.input('help-problem','An older draft');
 legacy.setItem(key,profile.getItem(key));
 profile.removeItem(key);
 const migrated=load(profile,'#help',legacy);
 assert.equal(legacy.getItem(key),null);
 assert.match(migrated.html(),/An older draft/);
 assert.match(load(profile).html(),/An older draft/);
 legacy.setItem(key,profile.getItem(key));
 migrated.input('help-problem','Most recent answer');
 const current=load(profile,'#help',legacy);
 assert.match(current.html(),/Most recent answer/);
 current.nodes['#confirm-reset'].click();
 assert.equal(legacy.getItem(key),null);
 assert.doesNotMatch(load(profile,'#help',legacy).html(),/Most recent answer|An older draft/);
});

test('If durable saving is blocked, keep the tab copy and never report a permanent save',()=>{
 const session=storageArea(),blocked=()=>{throw Error('Storage denied')};
 const profile={getItem:blocked,setItem:blocked,removeItem:blocked};
 const current=load(profile,'#help',session);
 current.input('help-problem','Temporary draft');
 assert.match(current.nodes['#notes-warning'].textContent,/unavailable/);
 const refresh=load(profile,'#help',session);
 assert.match(refresh.html(),/Temporary draft/);
 assert.equal(refresh.nodes['#notes-warning'].hidden,false);
 assert.doesNotMatch(load(profile).html(),/Temporary draft/);
});

test('The two standalone documents use the same scoped browser storage behavior',()=>{
 const book=read('scripts/prism-ui/workspace.js');
 const storage=source=>source.match(/function browserDraft\(key,onChange\)\{[\s\S]*?\n\}/)[0];
 assert.equal(storage(app),storage(book));
 for(const source of [app,book]){
  assert.match(source,/window\.localStorage\.setItem\(key,raw\)/);
  assert.doesNotMatch(source,/\b(?:localStorage|sessionStorage)\.clear\(/);
 }
});

test('A failed write preserves the latest tab copy while leaving the user warned',()=>{
 const profile=storageArea(),session=storageArea();
 load(profile).input('help-problem','First draft');
 const full={...profile,setItem(){throw Error('Storage full')}};
 const editing=load(full,'#help',session);
 editing.input('help-problem','Revised draft');
 assert.equal(editing.nodes['#notes-warning'].hidden,false);
 assert.match(load(full,'#help',session).html(),/Revised draft/);
 assert.match(load(profile,'#help',session).html(),/Revised draft/);
 assert.match(load(profile).html(),/Revised draft/);
});
