#!/usr/bin/env node
import {portableDesktopSection} from './desktop-launch.mjs';
import {publishedEditor} from './editor-links.mjs';
import {skillCatalog} from './skill-catalog.mjs';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {join, resolve} from 'node:path';
const root=resolve(import.meta.dirname, '..');
const {capabilities,skills}=await skillCatalog(root);
const q = text => String(text).replaceAll('|','\\|');
const bullet = arr => arr.map((value,i)=>`${i+1}. ${value}`).join('\n');
const list = arr => arr.map(value=>`- ${value}`).join('\n');
const evidenceRules = {
  '10':'Name the success metric and separate its measured baseline from the proposed target. If the baseline is unknown, say so and explain how to measure it. List excluded behavior as a non-goal.',
  '12':'State the planning horizon and headcount by role in the written roadmap. Explain how available capacity and named dependencies affect sequencing. Flag missing estimates and unapproved commitments.'
};
if(!process.argv.includes('--index-only'))for (const c of capabilities) {
  const path=join(root,'capabilities',c.slug);
  await mkdir(join(path,'examples'),{recursive:true});
  const folderName = `power-chords-${c.slug}`;
  const direct=`Run this capability in the private Codex workspace with \`npm run preview:runtime\`, after completing \`npm run setup:runtime\`. Select **${c.name}**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.`;
  const status='**Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.';
  const readme=`# ${c.name}\n\n[Open editor](${publishedEditor(c.slug)}) · Try the example and edit the inputs in your browser.\n\n> **Power Chords ${c.id}/52** · ${c.family} · ${status}\n\n${c.outcome}. This guide is a standalone, function-named skill with a repeatable operating procedure.\n\n## What you can accomplish\n\n${c.outcome}. Use it to produce: ${c.outputs.join('; ').toLowerCase()}.\n\n## Before you start\n\nProvide the following information or explicitly mark it unknown:\n\n${list(c.inputs)}\n\nYour agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.\n\n## Install in an AI agent\n\nFrom the root of the Power Chords repository:\n\n\`\`\`bash\nnode scripts/capabilities-cli.mjs install ${c.slug} --agent codex --project .\n# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills\n\`\`\`\n\nThis copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; \`--dest\` is available for other compatible agents.\n\n## How to use it\n\n1. Open a project in your supported AI agent.\n2. Ensure the \`${folderName}\` skill appears in the agent's available skills; otherwise reference its \`SKILL.md\` manually.\n3. Give the agent your source material and the request below.\n4. Review the generated artifact against the acceptance checklist; approve any external writes separately.\n\n### Example request\n\n> Use the Power Chords **${c.name}** skill. ${c.example} Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.\n\n### Operating procedure\n\n${bullet(c.steps)}\n\n## Expected deliverables\n\n${list(c.outputs)}\n\n## Acceptance checklist\n\n- [ ] Output is relevant to the supplied objective and audience.\n- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.\n- [ ] The specified deliverables above are present and readable.\n- [ ] ${c.validation}\n- [ ] No external send, write, billing change or deployment was made without approval.\n\n## Current implementation\n\n${direct}\n\n**Legacy Workroom classification:** \`${c.implementation}\`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.\n\n## Permissions and safety\n\nRead only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.\n\n## Extend this power\n\nA first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).\n\n[← All 52 capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)\n`;
  const skill=`---\nname: ${folderName}\ndescription: "${c.outcome.replaceAll('"','\\\\"')}. Use for ${c.name.toLowerCase()} tasks, with evidence and approval controls."\n---\n\n# ${c.name}\n\n${portableDesktopSection(c.slug)}You are performing the **Power Chords ${c.name}** function, not claiming to execute unavailable tools. Your responsibility is to deliver ${c.outputs.join(', ').toLowerCase()}.\n\n## Required inputs\n\n${list(c.inputs)}\n\n## Steps\n\n${bullet(c.steps)}\n\n## Output contract\n\nReturn sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **${c.outputs[0]}**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: ${c.outputs.join('; ')}.\n\n## Evidence and correctness\n\n- ${c.validation}${evidenceRules[c.id] ? "\n- " + evidenceRules[c.id] : ""}\n- Never invent citations, numeric results, user approvals, actions taken or generated files.\n- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.\n- Get explicit approval for external writes, payments, publication, deletion, or deployment.\n\n## Example invocation\n\n${c.example}\n\nRead [README.md](README.md) for complete instructions, compatibility and a review checklist.\n`;
  const replaceEscapes = text => text.replaceAll('\\\n','\n').replaceAll('\\\`','`');
  const references=(c.upstream_sources||[]).map(source=>`- [${source.repository} at ${source.revision.slice(0,12)}](${source.reference_url}) — catalog license: ${source.license}; reference only, adapter execution not verified.`).join('\n');
  const refresh=c.upstream_sources?.length?`\n## Reviewed upstream references\n\nReviewed: ${c.source_reviewed_at}. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.\n\n${references}\n\n### Source-aware operating guidance\n\n${list(c.source_guidance||[])}\n\nKeep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.\n`:'';
  const visuals=`\n## Visual walkthrough\n\n![${c.name} illustrative workflow](../../assets/capability-demos/${c.slug}.gif)\n\nIllustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/${c.slug}/) for motion controls and the complete workflow diagram.\n\n## Workflow diagram\n\n\`\`\`mermaid\nflowchart TD\n  input["Your context and required inputs"]\n${c.steps.map((step,i)=>`  step${i}["${step.replaceAll('"',"'")}"]`).join('\n')}\n  review["Review evidence and validate deliverables"]\n  approval{"External action approved?"}\n  finish["Deliver or publish approved result"]\n  input --> step0\n${c.steps.slice(1).map((_,i)=>`  step${i} --> step${i+1}`).join('\n')}\n  step${c.steps.length-1} --> review\n  review --> approval\n  approval -- Yes --> finish\n  approval -- Revise --> step0\n\`\`\`\n`;
  await writeFile(join(path,'README.md'),readme.replace(`Power Chords ${c.id}/52`,`Power Chords ${c.id}`).replace('All 52 capabilities','All capabilities')+visuals+refresh,'utf8');
  await writeFile(join(path,'SKILL.md'),(skill+refresh).replaceAll('../../docs/UPSTREAM_REFRESH.md','https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md'),'utf8');
  await writeFile(join(path,'capability.json'),JSON.stringify({schema_version:1,id:c.id,name:c.name,function_name:c.function_name,core_name:c.core_name,brand_word:c.brand_word,publisher:'Power Chords',slug:c.slug,family:c.family,implementation:c.implementation,execution:{local_runtime:'codex-workspace',portable_instructions:true,runtime_guide:'../../docs/CODEX_RUNTIME.md'},inputs:c.inputs,outputs:c.outputs,permissions:c.permissions,workflows:c.workflows,source_reviewed_at:c.source_reviewed_at,upstream_sources:c.upstream_sources,source_guidance:c.source_guidance},null,2)+'\n','utf8');
  await writeFile(join(path,'examples','example-request.md'),`# ${c.name}: Example request\n\n> ${c.example}\n\nInputs to supply: ${c.inputs.join(', ')}.\n\nExpected outputs: ${c.outputs.join(', ')}.\n\nVerification: ${c.validation}\n`,'utf8');
}

const rows=skills.map(c=>{
  const folder=c.id?'capabilities':'workflows';
  return `| ${c.id||c.slug} | [${q(c.name)}](../${folder}/${c.slug}/README.md) | [Open editor](${publishedEditor(c.slug)}) | ${q(c.family)} | ${c.id?'Codex workspace':'Local agent'} |`;
});
const index=`# Power Chords capability guides

Browse all ${skills.length} skills in the [skill library](https://powerchords.lazo.tools/library.html). Open an editor to change sample inputs, preview the result and save a draft. Each guide covers setup and checks.

\`\`\`bash
node scripts/capabilities-cli.mjs list
node scripts/capabilities-cli.mjs show no-ai-slop
node scripts/capabilities-cli.mjs install 10 --agent codex --project .
\`\`\`

Use a skill’s name or slug to install it individually. The portable bundle and \`--all\` include the ${capabilities.length} numbered instruction packs. Skills with local dependencies use their own installers. See the [runtime guide](CODEX_RUNTIME.md) for supported inputs and verification limits.

| ID | Skill | Browser | Family | Current status |
|---|---|---|---|---|
${rows.join('\n')}

## User controls

Review the destination and dependencies before installation. Use \`--dest\` to target another skills folder. Only use \`--force\` when the installer supports it and you intend to replace an existing skill. Workroom controls use the local settings API.
`;
await writeFile(join(root,'docs','CAPABILITY_GUIDES.md'),index,'utf8');
console.log(`Indexed ${skills.length} skills.`);
