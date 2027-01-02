import test from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {searchMetadata} from '../scripts/search-metadata.mjs';
import {readFile,readdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import descriptions from '../scripts/search-descriptions.json' with {type:'json'};
const root=join(import.meta.dirname,'../site');
const get=file=>readFile(join(root,file),'utf8');
const origin='https://powerchords.lazo.tools';
test('sitemap and crawl rules agree with canonical URLs and utility exclusions',async()=>{
 const map=await get('sitemap.xml');
 assert.equal(await get('robots.txt'),'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
 const urls=Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
 const expected=[],titles=new Set(),snippets=new Set();
 const utilities=['workflows/prism/Prism.html','workflows/prism/metrics.html','404.html','workspace.html','editor.html','third-party-notices.html'];
 for(const file of (await readdir(root,{recursive:true})).filter(f=>f.endsWith('.html'))){
   const head=(await get(file)).split('</head>')[0];
   if(utilities.includes(file)){
     assert.match(head,/name="robots" content="noindex,follow"/); continue;
   }
   assert(!head.includes('noindex'));
   const url=origin+'/'+file.replace(/(^|\/)index\.html$/,'$1');
   expected.push(url);
   assert.deepEqual([...head.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
   const title=head.match(/<title>(.*?)<\/title>/)[1];
   const desc=head.match(/name="description" content="([^"]+)"/)[1];
   assert(desc.length>=80&&desc.length<=170, file);
   assert(!titles.has(title)&&!snippets.has(desc),file);
   titles.add(title);snippets.add(desc);
   for(const [key,value] of [['url',url],['title',title],['description',desc]])assert(head.includes('property="og:'+key+'" content="'+value+'"'));
   const data=JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
   if(url===origin+'/'){assert.equal(data['@type'],'WebSite');assert.equal(data.url,url)}
   else{
     assert.equal(data['@type'],'BreadcrumbList');
     assert.equal(data.itemListElement.at(-1).item,url);
     data.itemListElement.forEach((item,i)=>{assert.equal(item.position,i+1);assert(urls.includes(item.item))});
   }
 }
 assert.deepEqual(urls,expected.sort());
 assert.equal(urls.filter(u=>u.includes('/capabilities/')).length,Object.keys(descriptions).length);
});
test('public links reach every listed page without an index alias',async()=>{
 const sitemap=await get('sitemap.xml');
 const urls=Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
 const reached=new Set([origin+'/']);
 for(const url of reached){
   const file=url.slice(origin.length+1)+(url.endsWith('/')?'index.html':'');
   for(const [,href] of (await get(file)).matchAll(/<a\b[^>]*?href="([^"]+)"/g)){
     const target=new URL(href,url);
     if(target.origin!==origin)continue;
     assert(!target.pathname.endsWith('/index.html'),file+' links to '+href);
     const dest=origin+target.pathname;
     if(urls.includes(dest))reached.add(dest);
   }
 }
 assert.deepEqual([...reached].sort(),urls);
 const library=await get('library.html');
 assert(library.includes('href="capabilities/customer-problem-discovery/#story-title"'));
});

test('a private preview restart keeps prior GUI files out of the public sitemap',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'pc-preview-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const pages={'Prism.html':'<html><head></head></html>','workspaces.html':'<html data-private-runtime lang="en"><head></head></html>'};
 for(const [file,html] of Object.entries(pages))await writeFile(join(dir,file),html);
 await searchMetadata(dir,[],false);
 assert.doesNotMatch(await readFile(join(dir,'sitemap.xml'),'utf8'),/Prism|workspaces/);
 for(const [file,html] of Object.entries(pages))assert.equal(await readFile(join(dir,file),'utf8'),html);
 await rm(join(dir,'workspaces.html'));
 await assert.rejects(searchMetadata(dir,[],false),/Check canonical/);
});
