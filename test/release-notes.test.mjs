import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateRelease,renderRelease} from '../scripts/release-notes.mjs';
const release=JSON.parse(readFileSync(new URL('../data/releases/2026-12-19.json',import.meta.url),'utf8'));
test('published report accounts for all installed skills and exact cleanup evidence',()=>{
 validateRelease(release);assert.equal(release.skills.length,54);assert.equal(release.skills.filter(s=>s.guidance_changed).length,18);assert.equal(release.skills.reduce((n,s)=>n+s.duplicate_pairs,0),6);
 for(const c of release.duplicate_cleanups){const skill=release.skills.find(s=>s.id===c.id),change=skill.exact_changes.find(x=>x.source===c.source);assert(change);for(const sentence of c.before)assert(change.before.some(t=>t.includes(sentence)));assert(change.after.includes(c.after));}
});
test('unchanged skills and additional workflows remain explicit in the public report',()=>{const html=renderRelease(release);for(const skill of release.skills)assert(html.includes(`id="skill-${skill.id}"`));assert.equal((html.match(/data-release-row /g)||[]).length,54);assert(html.includes('No AI Slop'));assert(html.includes('ReverseReel'));});
test('release content escapes user-provided markup and refuses private installation paths',()=>{const a=structuredClone(release);a.skills[0].name='<img src=x onerror=alert(1)>';assert(!renderRelease(a).includes(a.skills[0].name));a.skills[0].summary='/Users/person/private';assert.throws(()=>validateRelease(a),/private staging/);});
