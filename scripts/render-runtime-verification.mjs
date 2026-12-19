import {writeFile} from 'node:fs/promises';
import guides from '../data/capability-guides.json' with {type:'json'};
import snapshot from '../data/skill-live-results.json' with {type:'json'};
import {loadResults,loadLatest,loadPrevious,stages,outcomeDetail} from './live-results.mjs';
import {liveChecks} from './live-checks.mjs';

const time=iso=>iso.replace('T',' ').slice(0,19);
const results=await loadResults();
const latest=await loadLatest(snapshot);
const previous=await loadPrevious(snapshot);
const before=new Map(previous?.results.map(r=>[r.id,stages[r.stage][0]]));
const rows=[],review=[],changes=[],rechecks=[];
const totals={Passed:0,Failed:0,Blocked:0};
for(const {id,slug,name} of guides.capabilities) {
  const r=results.get(id);
  const [status]=stages[r.stage];
  totals[status]++;
  const page=`[${name}](../site/capabilities/${slug}/index.html#live-eval)`;
  const check=liveChecks.get(id);
  const current=latest.get(id);
  if(current.original){
    rechecks.push(`- **${page} · ${stages[current.stage][0]}** at ${time(current.completed)} UTC with ${current.files} verified files. ${outcomeDetail(r)}`);
  }
  const earlier=before.get(id);
  if(earlier && earlier!==status && !current.original){
    changes.push(`- **${page}** moved from ${earlier} to ${status}. ${outcomeDetail(r)}`);
  }
  rows.push(`| ${id} | ${page} | ${status} | The test ${check.description}. | ${r.files} | ${r.modelCalls} | ${r.toolCalls} |`);
  if(current.stage!=='complete')review.push(`- **${id} · ${page} · ${stages[current.stage][0]}**\n  ${outcomeDetail(current)}`);
}

const verified=snapshot.results.reduce((sum,r)=>sum+r.files,0);
const comparison=previous ? `## Comparison with the previous run

The [previous full run](../data/skill-live-previous.json) finished at ${time(previous.finished)} UTC with ${[...before.values()].filter(s=>s==='Passed').length} passes. Both runs used the same examples and stated criteria. The runtime instructions or matching rules may differ.

${changes.join('\n')||'All skills retained their previous verdicts.'}

` : '';
const latestCount=[...latest.values()].filter(r=>r.stage==='complete').length;
const followup=rechecks.length ? `## Live follow-ups

[Separate follow-up runs](../data/skill-live-followup.json) used fresh Codex responses for the same examples. Each skill page shows its most recent outcome. The table below preserves the full run.

${rechecks.join('\n')}

` : '';
const markdown=`# Live skill evaluation

**${totals.Passed}/${results.size} skills passed in one full run.**${rechecks.length?` Including ${rechecks.length} separate follow-ups, ${latestCount}/${latest.size} skills passed their latest check.`:' Every result on the individual skill pages comes from this run.'}

## Full run

**${totals.Passed} passed · ${totals.Failed} failed · ${totals.Blocked} blocked** across ${results.size} skills. The run started at ${time(snapshot.started)} UTC and finished at ${time(snapshot.finished)} UTC. The verifier checked ${verified} files across the main jobs.

Each skill received one fresh synthetic case through the private Power Chords runtime. The [verifier](../scripts/verify-runtime.mjs) checked the skill ID, completion, absence of external writes, a completed Codex receipt, all required output headings and every returned file’s size and SHA-256 hash. It then applied the [skill-specific test](../scripts/live-checks.mjs). A failure records where verification stopped. A blocked case lacks enough evidence for a verdict.

${followup}${comparison}## Outstanding cases

${review.join('\n')||'No outstanding cases remain after the latest checks.'}

## Full-run results by skill

Follow a skill link to see the pipeline, commands, result and manual review cases. Counts cover the main job. Nested jobs can produce additional outputs. Only files that passed the shared checks count here.

| ID | Skill | Result | Skill-specific requirement | Files | Codex calls | Tool steps |
|---|---|---|---|---:|---:|---:|
${rows.join('\n')}

## How to interpret this run

A pass covers the listed example. Text checks can miss alternate wording or accept a matching phrase out of context. Static checks on generated interfaces inspect markup and data. Review the interaction in a browser before relying on it. These tests do not establish production accuracy, third-party integrations or invocation in every supported agent. The two separately installed workflows remain outside the 52-skill runtime suite.

## Reproduce

1. Follow [local runtime setup](CODEX_RUNTIME.md) and start the private preview. Run \`npm run verify:runtime\` in another terminal. This uses the signed-in Codex plan. The runner skips no skills and returns a nonzero exit status for failures.
2. Inspect the private verification page and receipts. A targeted command such as \`npm run verify:runtime -- 10 12\` creates its own report and leaves the full sweep intact.
3. Run \`npm run record:live\` after the complete sweep to update the [public-safe results](../data/skill-live-results.json), this report and the individual pages. The importer checks the fixture and verifier version and excludes job identifiers, prompts, raw errors and generated outputs.
4. To record a follow-up, rerun all IDs missed in the full run together. Pass the resulting private report filename to \`node scripts/live-results.mjs --follow-up <filename>\`.\n5. Use \`npm run render:live\` to rebuild from a saved snapshot without a model call. Run \`npm test\` and review the changes locally. Keep the private runtime directory out of the site and source control.

Evaluation suite SHA-256 fingerprint \`${snapshot.suite}\`.
`;
await writeFile(new URL('../docs/RUNTIME_VERIFICATION.md',import.meta.url),markdown);
console.log(`Rendered ${rows.length} results, including ${review.length} cases for review.`);
