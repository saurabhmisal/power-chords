import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {buildLanding} from './landing.mjs';
// Only the local server exposes the agent API. Keep its old hosted URL usable.
await cp('public','dist',{recursive:true,filter:path=>path!=='public/agents'});
await mkdir('dist/agents',{recursive:true});
await writeFile('dist/agents/prism.html',`<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Prism editor · Power Chords</title><meta http-equiv="refresh" content="0;url=../editor.html#prism">
</head><body><a href="../editor.html#prism">Open Prism editor</a></body></html>`);
const html=await readFile('public/index.html','utf8');
const workroom = html.replace('<head>','<head><meta name="power-chords-hosted" content="true">')
  .replace('href="/agents/prism"','href="workflows/prism/"')
  .replace('https://powerchords.lazo.tools/editor.html#prism','editor.html#prism')
  .replace('content="dark"', 'content="light"')
  .replace('<link rel="stylesheet" href="/styles.css">', [
    '<link rel="stylesheet" href="brand-type.css">',
    '<link rel="stylesheet" href="brand-theme.css">',
    '<link rel="stylesheet" href="workroom.css">',
  ].join(''));
await cp('landing/workroom.css', 'dist/workroom.css');
await writeFile('dist/workroom.html', workroom);
await buildLanding('dist',{hosted:true});
