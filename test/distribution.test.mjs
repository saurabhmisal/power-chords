import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,mkdir,readdir,writeFile,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {exportDistribution} from '../scripts/export-distribution.mjs';

const verify=String.raw`
import sys, pathlib, zipfile, hashlib, json, re
root=pathlib.Path(sys.argv[1])
files=json.loads((root/'manifest.json').read_bytes())['files']
assert len(files)==159 and len(set(x['filename'] for x in files))==159
for item in files:
    raw=(root/item['filename']).read_bytes()
    assert len(raw)==item['size'] and hashlib.sha256(raw).hexdigest()==item['sha256']
    if item['filename'].endswith('.zip'):
        with zipfile.ZipFile(root/item['filename']) as z:
            assert z.testzip() is None
            assert len(z.namelist())==len(set(z.namelist()))
            for path in z.namelist():
                assert not path.startswith('/') and '..' not in path.split('/') and chr(92) not in path
                assert z.getinfo(path).external_attr>>16==0o100644
with zipfile.ZipFile(root/'power-chords-all.zip') as pack, zipfile.ZipFile(root/'power-chords-claude.zip') as claude, zipfile.ZipFile(root/'power-chords-openai.zip') as openai:
    market=json.loads(openai.read('Power-Chords-OpenAI/.agents/plugins/marketplace.json'))
    assert market['name']=='lazo' and market['plugins'][0]['source']=={'source':'local','path':'./plugins/power-chords'}
    base='Power-Chords-OpenAI/plugins/power-chords/'
    assert json.loads(openai.read(base+'plugin.json'))['name']==json.loads(claude.read('.claude-plugin/plugin.json'))['name']=='power-chords'
    assert json.loads(openai.read(base+'.codex-plugin/plugin.json'))['skills']=='./skills/'
    for z in [pack,claude,openai]:
        assert len([s for s in z.namelist() if s.endswith('/SKILL.md')])==52
    for md in root.glob('*.md'):
        content=md.read_bytes()
        assert len(md.stem)<=64 and content.startswith(('---\nname: '+md.stem+'\ndescription: ').encode())
        path='skills/'+md.stem+'/SKILL.md'
        assert content==pack.read('Power-Chords/'+path)==claude.read(path)==openai.read(base+path)
        with zipfile.ZipFile(md.with_suffix('.zip')) as gemini,zipfile.ZipFile(root/(md.stem+'-claude.zip')) as individual:
            assert content==gemini.read('SKILL.md')==individual.read(md.stem+'/SKILL.md')
            assert len(gemini.namelist())==len(individual.namelist())==2
    pack.extractall(root)
`;

test('159 reproducible downloads and all offline installer operations',async t=>{
 const root=await mkdtemp(join(tmpdir(),'lazo-distribution-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const options={sourceRevision:'1'.repeat(40)};
 const first=await exportDistribution(root,options);
 const second=await exportDistribution(root,options);
 assert.deepEqual(first,second);
 const result=spawnSync('python3',['-c',verify,root],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 const cwd=join(root,'Power-Chords');
 const run=(...args)=>spawnSync(process.execPath,['install.mjs',...args],{cwd,env:{HOME:root},encoding:'utf8'});
 const ok=(...args)=>{const p=run(...args);assert.equal(p.status,0,p.stderr);return p.stdout};
 const listing=ok('list').trim().split('\n');
 assert.equal(listing.length,52);
 for(const line of listing){
  const [,slug,url]=line.split(' ');
  assert.equal(url,'https://powerchords.lazo.tools/editor.html#'+slug);
 }
 for(const [agent,folder] of Object.entries({codex:'.agents',antigravity:'.agents',claude:'.claude',gemini:'.gemini',cursor:'.cursor'})){
  const project=join(root,agent+' project'),base=join(project,folder,'skills');
  await mkdir(project);
  const args=['--agent',agent,'--project',project];
  const slug='prd-and-specification-writing';
  assert.notEqual(run('verify',slug,...args).status,0);
  assert.match(ok('install',slug,...args),/Installed 1\./);
  assert.match(ok('install','10',...args),/Unchanged 1\./);
  assert.match(ok('remove',slug,...args),/Removed 1\./);
  assert.match(ok('install','--all',...args),/Installed 52\./);
  assert.equal((await readdir(base)).length,52);
  if(agent==='codex'){
   for(const target of ['architecture-and-sequence-diagrams','dashboards-and-visual-reporting']){
    const doc=await readFile(join(base,'power-chords-'+target,'SKILL.md'),'utf8');
    assert(doc.includes('mcp__power_chords__open_'+target.replaceAll('-','_')));
    assert(doc.includes('mcp__codex_app__open_in_codex'));
    assert(doc.includes('editor.html#'+target));
    assert(!doc.includes('127.0.0.1')&&!doc.includes('gui-launch.mjs'));
    if(target==='dashboards-and-visual-reporting')assert(doc.includes('**Try activity** before replying'));
   }
  }
  const result=ok('verify','--all',...args);
  assert.equal(result.includes(project),false);
  assert.deepEqual(JSON.parse(result),{check:'project_skill_files',sourceRevision:options.sourceRevision,agent,scope:'all',checked:52,matched:52});
  assert.match(ok('install','--all',...args),/Unchanged 52\./);
  assert.match(ok('remove','--all',...args),/Removed 52\./);
  assert.equal((await readdir(base)).length,0);
  assert.match(ok('remove','--all',...args),/Unchanged 52\./);
 }
 const args=['--agent','codex','--project',root];
 const edited=join(root,'.agents','skills','power-chords-prd-and-specification-writing','SKILL.md');
 ok('install','10',...args);
 await writeFile(edited,'local changes');
 assert.match(run('install','--all',...args).stderr,/Protecting/);
 assert.match(run('remove','--all',...args).stderr,/Protecting/);
 assert.match(run('verify','10',...args).stderr,/Protecting/);
 assert.equal(await readFile(edited,'utf8'),'local changes');
 assert.equal((await readdir(join(root,'.agents','skills'))).length,1);
 assert.notEqual(run('install','--all','10',...args).status,0);
 assert.notEqual(run('install','../outside',...args).status,0);
 assert.notEqual(run('install','--all','--agent','codex').status,0);
 await symlink(join(root,'.agents'),join(root,'.claude'),'junction');
 assert.match(run('remove','--all','--agent','claude','--project',root).stderr,/link/);
 await writeFile(join(cwd,'skills','power-chords-prd-and-specification-writing','SKILL.md'),'damaged');
 assert.match(run('install','10',...args).stderr,/Damaged/);
});
