import {cp,readFile,writeFile} from 'node:fs/promises';
import {buildLanding} from './landing.mjs';
await cp('public','dist',{recursive:true});
const html=await readFile('public/index.html','utf8');
const workroom = html.replace('<head>','<head><meta name="power-chords-hosted" content="true">')
  .replace('href="/agents/prism"','href="workflows/prism/"')
  .replace('content="dark"', 'content="light"')
  .replace('<link rel="stylesheet" href="/styles.css">', [
    '<link rel="stylesheet" href="brand-type.css">',
    '<link rel="stylesheet" href="brand-theme.css">',
    '<link rel="stylesheet" href="workroom.css">',
  ].join(''));
await cp('landing/workroom.css', 'dist/workroom.css');
await writeFile('dist/workroom.html', workroom);
await buildLanding('dist',{hosted:true});
