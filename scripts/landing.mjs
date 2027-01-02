import {valueDemo} from './value-demos.mjs';
import {lessons} from '../gui/lessons.js';
import {buildSiteEditors} from './gui-build.mjs';
import {withPrismEditorAnalytics} from './prism-sync.mjs';
import {editorHref} from './editor-links.mjs';
import {searchMetadata} from './search-metadata.mjs';
import {skillCatalog} from './skill-catalog.mjs';
import {getSkill} from './get-skill.mjs';
import {buildAppearance,withAppearance} from './appearance.mjs';
import {readFile,writeFile,mkdir,copyFile,readdir,rm,cp} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {illustration,libraryArt} from './skill-art.mjs';
import {setupArt,setupScenes,gifControl} from './setup-art.mjs';
import {buildCapabilityPages,footer,guideView} from './capability-pages.mjs';
import {createHash} from 'node:crypto';
import {experiences,symbol,accountOrigin as checkedAccountOrigin} from './workflow-experience.mjs';

const root=resolve(import.meta.dirname,'..');
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const featured=['customer-problem-discovery','prd-and-specification-writing','rapid-application-prototyping','sql-and-structured-data-analysis','campaigns-and-content-production','launch-and-channel-planning'];


export async function buildLanding(destination,{hosted=false,accountOrigin,canonicalLinks=hosted}={}){
  accountOrigin=checkedAccountOrigin(accountOrigin);
  const catalog=await skillCatalog(root);
  const {capabilities,skills}=catalog;
  const intros=JSON.parse(await readFile(join(root,'data/skill-intros.json'),'utf8'));
  for(const item of skills){
    const intro=intros[item.id||item.slug];
    if(!intro?.lead || intro.uses?.length!==2)throw Error('Missing introduction for '+item.slug);
  }
  const highlights=featured.map(slug=>skills.find(item=>item.slug===slug));
  // Preserve the featured order and surface new entries in the first batch.
  const ordered=[...highlights,...skills.filter(item=>!highlights.includes(item))
    .sort((a,b)=>(b.listedOn||'').localeCompare(a.listedOn||''))];
  const guidePath=item=>(item.id?'capabilities/':'workflows/')+item.slug+'/index.html';
  const directory=resolve(destination);
  await mkdir(join(directory,'assets'),{recursive:true});
  await cp(join(root,'assets/demos'),join(directory,'assets/demos'),{recursive:true});
  await mkdir(join(directory,'downloads'),{recursive:true});
  await mkdir(join(directory,'assets/fonts'),{recursive:true});
  const appearance=await buildAppearance(root,directory);
  for(const font of ['work-sans-latin.woff2', 'work-sans-latin-ext.woff2', 'work-sans-OFL.txt', 'oswald-latin.woff2', 'oswald-OFL.txt', 'jetbrains-mono-latin.woff2', 'jetbrains-mono-OFL.txt', 'commissioner-cyrillic-ext.woff2', 'commissioner-cyrillic.woff2', 'commissioner-greek.woff2', 'commissioner-vietnamese.woff2', 'commissioner-latin-ext.woff2', 'commissioner-latin.woff2', 'Commissioner-OFL.txt'])await copyFile(join(root,'assets/fonts',font),join(directory,'assets/fonts',font));
  const styles={};
  for(const filename of ['landing.css','capabilities.css','workflow.css','workflow-icons.css','app-demo.css','catalog.css','first-visit.css']){
    const css=await readFile(join(root,'landing',filename),'utf8')+(filename==='workflow.css'?await readFile(join(root,'landing/get-skill.css'),'utf8')+await readFile(join(root,'landing/skill-review.css'),'utf8'):'');
    styles[filename]=filename.replace('.css',`-${createHash('sha256').update(css).digest('hex').slice(0,12)}.css`);
    await writeFile(join(directory,styles[filename]),css);
  }
  for(const filename of await readdir(directory))if(/^(?:landing|capabilities|workflow|workflow-icons|app-demo|catalog)-[a-f0-9]{12}\.css$/.test(filename)&&!Object.values(styles).includes(filename))await rm(join(directory,filename));
  await mkdir(join(directory,'assets/setup'),{recursive:true});
  for(const scene of setupScenes)for(const type of ['gif','png']){
    const file='assets/setup/'+scene+'.'+type;
    await copyFile(join(root,file),join(directory,file));
  }
  const workflows=await experiences(root,capabilities);
  function card(item){
    const view=guideView(item);
    const intro=intros[item.id||item.slug];
    const name=escape(item.name);
    const path=guidePath(item);
    const setup=item.id?'#pc-setup':path+'#use-it';
    const lesson=lessons[item.id||item.slug];
    const keywords=[item.name,intro.lead,lesson.group,lesson.title,lesson.story,...intro.uses,view.outcome,item.function_name,item.keywords,item.slug,...(item.aliases||[]),...item.inputs,...item.outputs,...view.inputs,...view.outputs].filter(Boolean);
    const preview=item.id
      ?`<a href="${path}#demo" aria-label="Read the ${name} guide">${symbol('book-open')} Read guide</a>`
      :`<a href="${path}#workflow" aria-label="See steps for ${name}">${symbol('workflow')} See steps</a>`;
    return `<article class="capability-card" data-goal="${escape(lesson.group)}" data-family="${escape(item.family)}" data-keywords="${escape([...new Set(keywords)].join(' '))}">
      ${illustration(item)}
      <div class="catalog-info">
        <p class="catalog-family">${symbol(item.icon||workflows[item.slug].icon)}${escape(item.family)}</p>
        <h3><a href="${path}">${escape(lesson.title)} ${symbol('arrow-right')}</a></h3>
        <p>${escape(lesson.story)}</p><p class="catalog-result"><strong>Take away:</strong> ${escape(view.outputs[0])}</p><small class="task-name">Skill: ${name}</small>
      </div>
      <div class="catalog-tools"><a class="catalog-editor" href="${editorHref(item.slug)}" aria-label="Try the ${name} example">${symbol('play')} Try example</a>${preview}<a href="${setup}" data-install="${escape(item.slug)}" aria-label="Use ${name} in your AI app">${symbol('plug')} Get skill</a></div>
    </article>`;
  }
  const hero=await readFile(join(root,'assets/power-chords-builder.webp'));
  const heroFile=`power-chords-builder-${createHash('sha256').update(hero).digest('hex').slice(0,12)}.webp`;
  await writeFile(join(directory,'assets',heroFile),hero);
  const replacements={
    VALUE_DEMO:valueDemo('skill'), STORY_FOOTER:footer(''), GET_SKILL:getSkill(accountOrigin,undefined,{guided:true,home:true}),
    DOWNLOAD:symbol('download'),PORTABLE_COUNT:capabilities.length,
    HOME_ART:`assets/${heroFile}`,LIBRARY_ART:libraryArt(),COUNT:skills.length,
    SEARCH:symbol('search'),PLAY:symbol('play'),PLUG:symbol('plug'),NEXT:symbol('arrow-right'),
    COMMENTS:symbol('messages-square'),SKILL:symbol('workflow'),REVIEW:symbol('clipboard-check'),
    LEARN:symbol('book-open'),CHAT:symbol('messages-square'),BUILD:symbol('code'),
    HUMAN_HELP:process.env.LAZO_SUPPORT_EMAIL?`<p class="pc-human-help">Not sure how this fits your business? Tell us what you’re trying to do at <a href="mailto:${escape(process.env.LAZO_SUPPORT_EMAIL)}">${escape(process.env.LAZO_SUPPORT_EMAIL)}</a>. We can help you work through where AI could fit.</p>`:'',
    FILTER:symbol('filter'),DOWN:symbol('chevron-down'),
    FEATURED_CARDS:highlights.map(card).join('\n'),
    CAPABILITY_CARDS:ordered.map(card).join('\n'),
    FAMILY_OPTIONS:[...new Set(skills.map(item=>item.family))].map(family=>`<option value="${escape(family)}">${escape(family)}</option>`).join(''),
    HOW_PICK:setupArt('pick'),HOW_CHAT:setupArt('chat'),HOW_REVIEW:setupArt('review'),GIF_CONTROL:gifControl,
    ACCOUNT_ORIGIN:accountOrigin,
    INSTALL_OPTIONS:skills.map(item=>`<option data-editor="${editorHref(item.slug)}" value="${escape(item.slug)}"${item.id?'':` data-setup="${guidePath(item)}#use-it"`}${item.slug==='prd-and-specification-writing'?' selected':''}>${escape(item.name)}</option>`).join(''),
    WORKROOM_URL:hosted?'workroom.html':'downloads/power-chords-agent-guide.md',
    WORKROOM_LABEL:hosted?'Open the Workroom':'Read about the Workroom'
  };
  const template=await readFile(join(root,'landing/template.html'),'utf8');
  const browserScript=await readFile(join(root,'landing/landing.js'),'utf8');
  const scriptName=`landing-${createHash('sha256').update(browserScript).digest('hex').slice(0,12)}.js`;
  for(const filename of await readdir(directory))if(/^(?:landing|capability|verification)-[a-f0-9]{12}\.js$/.test(filename)&&filename!==scriptName)await rm(join(directory,filename));
  await writeFile(join(directory,scriptName),browserScript);
  const firstVisitScript=await readFile(join(root,'landing/first-visit.js'),'utf8');
  const firstVisitName=`first-visit-${createHash('sha256').update(firstVisitScript).digest('hex').slice(0,12)}.js`;
  await writeFile(join(directory,firstVisitName),firstVisitScript);
  for(const filename of await readdir(directory))if(/^first-visit-[a-f0-9]{12}\.(css|js)$/.test(filename)&&filename!==firstVisitName&&filename!==styles['first-visit.css'])await rm(join(directory,filename));
  for (const name of await readdir(directory)) {
    if (/^cover-motion-[a-f0-9]{12}\.js$/.test(name)) await rm(join(directory, name));
  }
  for (const asset of await readdir(join(directory,'assets'))) {
    const oldHero=/^power-chords-builder-[a-f0-9]{12}\.webp$/.test(asset) && asset!==heroFile;
    if (oldHero || asset === 'power-chords-cover-clean.jpg' || /^power-chords-rockstar-(hero|poster)/.test(asset)) {
      await rm(join(directory,'assets',asset),{force:true});
    }
  }
  let html=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>replacements[key]).replace('src="landing.js"',`src="${scriptName}"`).replace('src="first-visit.js"',`src="${firstVisitName}"`);
  for(const [filename,versioned] of Object.entries(styles))html=html.replace(`href="${filename}"`,`href="${versioned}"`);
  await writeFile(join(directory,'index.html'),html);
  const libraryTemplate=await readFile(join(root,'landing/library.html'),'utf8');
  let library=html.replace(/<main id="main">[\s\S]*?<\/main>/, '<main id="main">'+libraryTemplate+'</main>')
    .replace('<title>Power Chords | Lazo</title>','<title>Skill library | Power Chords</title>')
    .replace('rel="canonical" href="https://powerchords.lazo.tools/"','rel="canonical" href="https://powerchords.lazo.tools/library.html"');
  library=library.replace('property="og:title" content="Power Chords | Lazo"', 'property="og:title" content="Skill library | Power Chords"')
    .replace('property="og:url" content="https://powerchords.lazo.tools/"','property="og:url" content="https://powerchords.lazo.tools/library.html"')
    .replace(/<meta (name="description"|property="og:description") content="[^"]*">/g, '<meta $1 content="Find free, step-by-step instructions for your AI app. Explore each skill through a browser example and see what information it needs.">');
  library=library.replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>replacements[key]);
  library=library.replaceAll('href="#pc-setup"','href="index.html#pc-setup"').replaceAll('data-install=','data-library-install=');
  library=library.replaceAll('href="#pc-how"','href="index.html#pc-how"').replace('class="pc-brand" href="#"','class="pc-brand" href="index.html"');
  library=library.replace(/href="index.html#pc-setup" data-library-install="([^"]+)"/g,(_,slug)=>`href="index.html?capability=${slug}#pc-setup" data-library-install="${slug}"`);
  await writeFile(join(directory,'library.html'),library);
  for(const filename of ['brand-theme.css','brand-type.css','landing.css','theme.css','capabilities.css','landing.js','analytics.js'])await copyFile(join(root,'landing',filename),join(directory,filename));
  let workspace=await readFile(join(root,'landing/workspace.html'),'utf8');
  for(const filename of ['workspace.css','workspace.js']){
    const content=await readFile(join(root,'landing',filename),'utf8');
    const versioned=filename.replace(/\.(css|js)$/,(_,ext)=>`-${createHash('sha256').update(content).digest('hex').slice(0,12)}.${ext}`);
    await writeFile(join(directory,versioned),content);
    workspace=workspace.replace(filename,versioned);
  }
  await writeFile(join(directory,'workspace.html'),workspace);
  // Verification belongs only to the private runtime preview.
  await rm(join(directory,'verification.html'),{force:true});
  for(const file of await readdir(directory)){
    if(/^workspace-[a-f0-9]{12}\.js$/.test(file)&&!workspace.includes(file))await rm(join(directory,file));
  }
  for(const filename of ['lazo-mark.svg','discord-symbol-white.svg','power-chords-loop-pc-icon.png','power-chords-loop-pc-logo.png','power-chords-favicon-32.png','power-chords-favicon-16.png','power-chords-apple-touch-icon.png'])await copyFile(join(root,'assets',filename),join(directory,'assets',filename));
  for(const filename of await readdir(join(directory,'downloads')))if(filename.endsWith('.md')&&filename!=='power-chords-agent-guide.md')await rm(join(directory,'downloads',filename));
  const agentGuide=await readFile(join(root,'docs/PORTABLE_AGENT_GUIDE.md'),'utf8');
  const portableGuide=agentGuide;
  await writeFile(join(directory,'downloads/power-chords-agent-guide.md'),portableGuide);
  await mkdir(join(directory,'assets/workflow-icons'),{recursive:true});
  for(const filename of await readdir(join(root,'assets/workflow-icons')))await copyFile(join(root,'assets/workflow-icons',filename),join(directory,'assets/workflow-icons',filename));
  await buildSiteEditors(directory,intros,new Map(skills.map(skill=>[skill.slug,guideView(skill).outputs])));
  await buildCapabilityPages(root,directory,catalog,styles,{accountOrigin,intros});
  // Fingerprint consent assets so a cached pre-consent tag can never survive a new page release.
  const familyAssets = {};
  for (const filename of ['analytics.js', 'brand-theme.css', 'brand-type.css', 'stories.css', 'stories.js']) {
    const content = await readFile(join(root,'landing',filename),'utf8')+(filename==='stories.js'?await readFile(join(root,'landing/get-skill.js'),'utf8'):'');
    const versioned = filename.replace(/\.(js|css)$/,(_,ext)=>`-${createHash('sha256').update(content).digest('hex').slice(0,12)}.${ext}`);
    familyAssets[filename] = versioned;
    await writeFile(join(directory,versioned),content);
  }
  for (const file of await readdir(directory)) {
    if (/^stories-[a-f0-9]{12}\.(css|js)$/.test(file) && !Object.values(familyAssets).includes(file)) await rm(join(directory,file));
  }
  async function updatePages(folder) {
    for (const entry of await readdir(folder,{withFileTypes:true})) {
      const file = join(folder,entry.name);
      if (entry.isDirectory()) await updatePages(file);
      else if (entry.name.endsWith('.html')) {
        let page = await readFile(file,'utf8');
        if(file===join(directory,'editor.html'))page=await withPrismEditorAnalytics(root,page);
        const standalone=/[\\/]workflows[\\/]prism[\\/](?:learn|Prism|metrics)\.html$/.test(file);
        const demoPrefix='../'.repeat(file.slice(directory.length+1).split(/[\\/]/).length-1);
        if(!standalone&&!page.includes('assets/demos/player.css'))page=page.replace('</head>',`<link rel="stylesheet" href="${demoPrefix}assets/demos/player.css"><script type="module" src="${demoPrefix}assets/demos/player.js"></script></head>`);
        for (const [filename,versioned] of Object.entries(familyAssets)) page = page.replaceAll(filename,versioned);
        if(!standalone&&(page.includes('<body id="pc-site"')||entry.name==='editor.html')){
          const prefix='../'.repeat(file.slice(directory.length+1).split(/[\\/]/).length-1);
          page=withAppearance(page,prefix,appearance,{editor:entry.name==='editor.html'});
        }
        await writeFile(file,page);
      }
    }
  }
  const legacyScript=`(()=>{const known=${JSON.stringify(skills.map(c=>c.slug))},match=location.pathname.match(/\\/downloads\\/([a-z0-9-]+)[.]md$/);if(!match||!known.includes(match[1]))return;document.documentElement.dataset.redirecting='true';const target=new URL('/signup',${JSON.stringify(accountOrigin)});target.searchParams.set('product','power-chords');target.searchParams.set('workflow',match[1]);const analytics=new URLSearchParams(location.search).get('analytics');if(analytics)target.searchParams.set('analytics',analytics);location.replace(target.href);})();`;
  const legacyName='legacy-download-'+createHash('sha256').update(legacyScript).digest('hex').slice(0,12)+'.js';
  await writeFile(join(directory,legacyName),legacyScript);
  await writeFile(join(directory,'404.html'),`<!doctype html><html data-brand="power-chords" data-page="missing" lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Get your Power Chords workflows with your Lazo account."><title>Find your workflow · Power Chords</title><link rel="stylesheet" href="/${styles['landing.css']}"><link rel="stylesheet" href="/brand-type.css"><link rel="stylesheet" href="/brand-theme.css"><script src="/${legacyName}" defer></script><script src="/analytics.js" defer></script></head><body id="pc-site"><main class="pc-wrap pc-detail"><h1>Find your workflow.</h1><p>Use your Lazo account to download Power Chords workflows.</p><a class="pc-button pc-primary" href="${accountOrigin}/download?product=power-chords">Your Lazo downloads</a><p><a href="/library.html">Browse all workflows</a></p><p><a href="${accountOrigin}/privacy#analytics">Privacy and analytics choices</a></p></main></body></html>`);
  await updatePages(directory);
  await searchMetadata(directory,capabilities,canonicalLinks);
  // Retain only the family theme version referenced by this build's pages.
  const usedTheme=familyAssets['brand-theme.css'];
  for(const name of await readdir(directory)){
    if(/^brand-theme-[a-f0-9]{12}\.css$/.test(name)&&name!==usedTheme)await rm(join(directory,name));
  }
}
