import {readFile,writeFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import descriptions from './search-descriptions.json' with {type:'json'};

const origin='https://powerchords.lazo.tools';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const pages=new Map([
 ['/', ['Free AI skills for everyday tasks | Power Chords by Lazo']],
 ['/library.html',['AI skill library by task | Power Chords']],
 ['/workflows/prism/learn.html',['Prism | Thinking and decision making','Learn practical thinking frameworks through illustrated lessons and real-world stories; practice decisions or work through a problem at your own pace.']],
 ['/workflows/prism/',['Prism product sense agent | Power Chords','Compare product decisions, critique proposals and practice interviews. Search evidence and prepare Prism commands for Claude Code, Codex, Cursor and Gemini CLI.']],
 ['/workflows/no-ai-slop/',['No AI Slop, an editing workflow | Power Chords','Edit AI drafts for clarity while keeping the facts and voice intact. Review a passage for vague claims, repetitive phrasing and unnecessary filler.']],
 ['/workflows/reel-to-knowledge/',['ReverseReel video to notes workflow | Power Chords','Turn a short video into a searchable note with timestamps. Trace each observation back to the moment it appears in the clip.']],
 ['/updates/',['AI skill updates and release notes | Power Chords','Browse dated Power Chords releases and review the changes to each AI skill before updating your installed workflows.']]
]);
const utilities=new Set(['/404.html','/workspace.html','/editor.html','/third-party-notices.html','/workroom.html','/agents/prism.html']);

function decorate(head,path,skills){
 const url=origin+path;
 if(!head.includes('<link rel="canonical" href="'+url+'">'))throw Error('Check canonical for '+path);
 const skill=skills.get(path);
 let [title,summary]=pages.get(path)??[];
 if(skill){
   title=skill.name+' AI skill | Power Chords';
   summary=descriptions[skill.id]??skill.outcome+'.';
 }
 if(/^\/updates\/\d{4}-\d\d-\d\d\/$/.test(path)){
   const date=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(path.split('/')[2]));
   title='Skill changes for '+date+' | Power Chords';
   summary='Review the '+date+' release by skill. See which instructions changed and which skills stayed the same.';
 }
 if(!title)throw Error('Missing search metadata for '+path);
 const desc=summary?escape(summary):head.match(/<meta name="description" content="([^"]+)"/)[1];
 const replace=(pattern,value)=>{
   if(head.match(pattern)?.length!==1)throw Error('Check metadata for '+path);
   head=head.replace(pattern,()=>value);
 };
 replace(/<title>[^<]*<\/title>/g,'<title>'+escape(title)+'</title>');
 replace(/<meta name="description" content="[^"]*">/g,'<meta name="description" content="'+desc+'">');
 for(const [key,value] of [['title',escape(title)],['description',desc],['url',url]]){
   replace(new RegExp('<meta property="og:'+key+'" content="[^"]*">','g'),'<meta property="og:'+key+'" content="'+value+'">');
 }
 const crumbs=[['Power Chords','/']];
 if(skill||path.startsWith('/workflows/'))crumbs.push(['Skill library','/library.html']);
 if(path.startsWith('/updates/')&&path!=='/updates/')crumbs.push(['Updates','/updates/']);
 if(path!=='/')crumbs.push([skill?.name??title.split(' | ')[0],path]);
 const data=path==='/'?{'@type':'WebSite',name:'Power Chords',url}:
  {'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:origin+p}))};
 const json=JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
 return head+'<meta name="twitter:card" content="summary"><script type="application/ld+json">'+json+'</script>';
}

export async function searchMetadata(directory,capabilities,canonicalLinks){
 const skills=new Map(capabilities.map(c=>['/capabilities/'+c.slug+'/',c]));
 const urls=[];
 const pagesOnDisk=(await readdir(directory,{recursive:true})).filter(f=>f.endsWith('.html')).sort();
 // A second private-server build shares its output folder with the previous GUI.
 // Leave those local documents alone while still validating every public page.
 const privateGui=pagesOnDisk.includes('workspaces.html')&&
   (await readFile(join(directory,'workspaces.html'),'utf8')).includes('<html data-private-runtime ');
 for(const file of pagesOnDisk){
   if(privateGui&&(file==='workspaces.html'||file==='Prism.html'))continue;
   // Preserve the exact standalone document and omit workbook pages from search.
   if(file==='workflows/prism/Prism.html'||file==='workflows/prism/metrics.html')continue;
   const path='/'+file.replace(/(^|\/)index\.html$/,'$1');
   const filename=join(directory,file);
   const html=await readFile(filename,'utf8');
   const end=html.indexOf('</head>');
   if(end<0)throw Error('Missing head in '+file);
   const head=html.slice(0,end);
   let next;
   if(utilities.has(path)){
     next=head+'<meta name="robots" content="noindex,follow">';
   }else{
     next=decorate(head,path,skills);
     urls.push(origin+path);
   }
   // Portable previews opened via file: need explicit filenames. On the web,
   // link straight to the canonical directory and retain setup parameters.
   const body=html.slice(end);
   const links=canonicalLinks?body.replace(/(<a\b[^>]*?\bhref=")((?:[.\w-]+\/)*)index\.html(?=["?#])/g,
     (_,start,folder)=>start+(folder||'./')):body;
   await writeFile(filename,next+links);
 }
 const rows=urls.sort().map(url=>'  <url><loc>'+escape(url)+'</loc></url>');
 await writeFile(join(directory,'sitemap.xml'),['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...rows,'</urlset>',''].join('\n'));
 await writeFile(join(directory,'robots.txt'),'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
}
