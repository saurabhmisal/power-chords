import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildAppearance,withAppearance} from '../scripts/appearance.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
test('public pages use the fixed notebook stylesheet without a theme control or preference script',()=>{
  const original='<html lang="en"><head><meta charset="utf-8"><meta name="theme-color" content="#151b18"><title>Skill</title></head><body id="pc-site"><header class="pc-nav pc-wrap"><a>Home</a></header></body></html>';
  const assets={css:'appearance-abc.css'};
  const html=withAppearance(original,'../../',assets);
  assert(html.includes('href="../../appearance-abc.css"'));
  assert(html.includes('content="#ffffff"'));
  assert(!html.includes('data-theme-toggle'));
  assert(!html.includes('<script'));
  assert.equal(withAppearance(html,'../../',assets),html);
  const editor=withAppearance(original,'',assets,{editor:true});
  assert(editor.includes('data-pc-editor'));
});

test('appearance build emits only CSS and removes obsolete preference scripts',async()=>{
  const directory=mkdtempSync(join(tmpdir(),'pc-notebook-'));
  try{
    const {writeFile}=await import('node:fs/promises');
    await writeFile(join(directory,'appearance-123456789abc.js'),'old theme preference');
    const assets=await buildAppearance(root,directory);
    assert.deepEqual(Object.keys(assets),['css']);
    assert.deepEqual(readdirSync(directory),[assets.css]);
  }finally{rmSync(directory,{recursive:true,force:true});}
});

test('notebook text, cards, links and actions retain normal-text contrast',()=>{
  const css=readFileSync(new URL('../landing/appearance.css',import.meta.url),'utf8');
  assert(!css.includes('data-theme=dark'));
  assert(css.includes('color-scheme:only light'));
  const palette=css.match(/:root\{([\s\S]*?)\n\}/)[1];
  const colors=Object.fromEntries([...palette.matchAll(/(--[\w-]+):\s*(#[a-f\d]{6})/gi)].map(m=>[m[1],m[2]]));
  const luminance=hex=>{
    const rgb=[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return rgb.reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
  };
  for(const [foreground,background] of [['pc-ink','pc-page'],['ui-muted','pc-page'],['pc-link','pc-page'],['pc-action-text','pc-action'],['pc-action-text','pc-action-hover'],['pc-note-ink','pc-note'],['pc-ink','pc-surface'],['ui-muted','pc-surface'],['pc-link','pc-surface'],['pc-ink','pc-tint'],['ui-muted','pc-tint'],['pc-link','pc-tint']]){
    const [low,high]=[luminance(colors['--'+foreground]),luminance(colors['--'+background])].sort((a,b)=>a-b);
    assert((high+.05)/(low+.05)>=4.5,foreground+' on '+background);
  }
});
