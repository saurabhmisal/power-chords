import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {escape} from '../scripts/skill-sections.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const data=name=>JSON.parse(read('data/'+name+'.json'));
const {capabilities}=data('capability-guides');
const stories=data('workflow-stories');
const apps=data('app-demos');

test('each illustrated story leads to the same example, comparison and prompt',()=>{
  assert.deepEqual(Object.keys(stories).sort(),capabilities.map(c=>c.id).sort());
  for(const field of ['title','start','turn','result','brief','check']){
    const values=Object.values(stories).map(s=>s[field].trim());
    assert(values.every(Boolean));
    assert.equal(new Set(values).size,capabilities.length);
  }
  for(const {id,slug} of capabilities){
    const page=read('site/capabilities/'+slug+'/index.html');
    const story=page.match(/<section class="guide-story"[^>]*>([\s\S]+?)<\/section>/)[1];
    const prompt=page.match(/id="pc-example-prompt">([\s\S]+?)<\/pre>/)[1];
    const {title,start,turn,result,brief}=stories[id];
    let last=-1;
    for(const part of [apps[id].name,title,start,turn,result]){
      const index=story.indexOf(escape(part),last+1);
      assert(index>last,slug);
      last=index;
    }
    assert(story.includes('third-party-notices.html#guide-'+id));
    assert.equal(prompt.split('\n\n').length,3,slug);
    assert(prompt.includes(escape(brief)),slug);
    if(stories[id].context)assert(prompt.includes(escape(stories[id].context)),slug);
    const review=page.split('id="outputs-heading"')[1].split('class="skill-section skill-review"')[0];
    assert(review.includes(escape(stories[id].check)) && review.includes('href="#demo"'),slug);
    for(const choice of apps[id].choices)assert(prompt.includes(escape(choice)),slug);
  }
});

test('method notes cover exactly the mapped references at the reviewed revisions',()=>{
  const notes=read('site/third-party-notices.html');
  const lessons=data('source-lessons');
  const mapping=data('capability-source-map');
  assert.deepEqual(Object.keys(lessons).sort(),[...new Set(Object.values(mapping).flat())].sort());
  for(const {id,slug,upstream_sources} of capabilities){
    const group=notes.split('id="guide-'+id+'"')[1].split('</details>')[0];
    assert(group.includes('capabilities/'+slug+'/#story-title'));
    assert.equal(group.match(/<li>/g).length,mapping[id].length);
    for(const source of upstream_sources){
      const key=source.fork_repository.split('/')[1];
      assert(mapping[id].includes(key));
      assert(group.includes(escape(lessons[key])));
      assert(group.includes(escape(source.repository)));
      assert(group.includes(source.revision.slice(0,8)));
    }
  }
});

test('companion workflows each include a worked example with three stages',()=>{
  for(const slug of ['no-ai-slop','reel-to-knowledge','prism']){
    const page=read('site/workflows/'+slug+'/index.html');
    const stages=page.match(/<ol class="companion-stages">([\s\S]+?)<\/ol>/)[1];
    assert.equal(stages.match(/<li>/g).length,3);
    assert.equal(page.match(/id="story-title"/g).length,1);
  }
});

test('each library entry leads to a plain introduction, two searchable uses and an example before setup',()=>{
  const intros=data('skill-intros');
  const {examples}=data('skill-library-copy');
  const cards=read('site/library.html').match(/<article class="capability-card"[^>]*>[\s\S]*?<\/article>/g);
  const entries=[...capabilities,...['prism','no-ai-slop','reel-to-knowledge'].map(slug=>({slug}))];
  assert.deepEqual(Object.keys(intros).sort(),entries.map(c=>c.id||c.slug).sort());
  const uniqueUses=new Set();
  for(const {id,slug} of entries){
    const {lead,uses}=intros[id||slug];
    const path=(id?'capabilities/':'workflows/')+slug+'/index.html';
    const page=read('site/'+path);
    const card=cards.find(html=>html.includes('href="'+path.replace('index.html','')+'#story-title"'));
    assert(card?.includes('<strong>Example</strong> '+escape(examples[slug])),slug);
    assert(page.includes('<p class="wf-outcome">'+escape(lead)+'</p>'),slug);
    const section=page.split('id="use-cases"')[1].split('</section>')[0];
    assert.equal(uses.length,2);
    for(const use of uses){
      assert(section.includes(escape(use)) && card.includes(escape(use)),slug);
      assert(!uniqueUses.has(use),use);
      uniqueUses.add(use);
    }
    assert.equal(page.match(/id="demo"/g).length,1,slug);
    assert(page.includes('src="../../editor.html?activity=1#'+slug+'"'),slug);
    const order=['id="workflow-title"','id="demo"','id="use-cases"','id="story-title"',...(id?['id="comparison"','href="#prompt-heading"']:[]),'id="use-it"'];
    let last=-1;
    for(const part of order){
      assert(page.indexOf(part)>last,slug+' '+part);
      last=page.indexOf(part);
    }
    if(id){
      assert(page.includes('data-invite hidden>Switch between “'+escape(apps[id].choices[0])+'” and “'+escape(apps[id].choices[1])+'”'));
      assert(page.includes('Free with your Lazo account.'));
    } else if(slug!=='prism'){
      assert.equal(page.match(/class="companion-stages"/g).length,2);
      assert(page.includes('aria-label="Compare example results"'));
    }
  }
});
