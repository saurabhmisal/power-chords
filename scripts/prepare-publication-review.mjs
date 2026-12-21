// Creates a private, local review surface. Never pushes or deploys.
import {readFile,writeFile,cp,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {escape} from './capability-pages.mjs';
const root=resolve(import.meta.dirname,'..');
const {capabilities}=JSON.parse(await readFile(join(root,'data/capability-guides.json'),'utf8'));
const policy=JSON.parse(await readFile(join(root,'data/source-policy.json'),'utf8'));
const excluded=policy.sources.filter(s=>s.decision==='excluded');
const proposal=`# Power Chords publication proposal — awaiting approval

No draft code has been pushed, no release has been published, and the public website has not been changed. The legacy hourly GitHub auto-publisher has been disabled to enforce the new approval requirement. Saturday preparation remains active at 08:00 Asia/Kolkata, producing local proposals only.

## What would be published after approval

- Public capability names use a recognizable core function plus one distinctive word. All ${capabilities.length} existing capability IDs, URLs and install slugs remain compatible. The complete before/after list is in CAPABILITY_NAMES.md.
- The latest main-branch Reel-to-Knowledge CLI/MCP workflow and shared Source Sans 3 typography are preserved in the draft. Its real media-ingest/search/deduplication test passes with FFmpeg/ffprobe installed.
- All capabilities get a private Codex workspace path with working example inputs, real generated files, processing receipts and a verification gallery. This uses the existing local Codex sign-in and installed specialist tools, without copying credentials. Static hosting cannot run the local workspace; public multi-user runtime hosting is outside this proposal. See CODEX_RUNTIME.md for precise supported scope.
- Every capability gets a Power Chords page with its own original GIF that plays automatically, reduced-motion poster, workflow diagram, input/output checklist, example prompt, related capabilities and agent setup links. No GIF download option is shown.
- The homepage becomes a searchable, category-filtered Power Chords capability library. Repository cards and “Pinned upstream” wording are removed from the product pages. Attribution and technical revision records remain intact in notices and provenance files.
- ${excluded.length} unsuitable source references are excluded from the active inventory, lockfile and capability mappings, leaving ${policy.sources.length-excluded.length} documented reference sources. No repository is deleted from the GitHub account. Every removal and its reason is in SOURCE_DELIVERY_REVIEW.md.
- New or previously excluded repositories cannot be activated without a recorded delivery-path review.
- Weekly runs prepare a preview and checks, then wait for explicit approval. The proposed Pages workflow is manual and publishes only a specific approved main commit. The draft-check workflow cannot push, publish releases or deploy.
- Website scripts and styles use content hashes so a cached older asset cannot silently disable new interactions. Animation metadata prevents stale GIFs from being reused after workflow content changes. Standalone Markdown downloads link to their complete capability pages, and capability pages include the existing production-only analytics.

## What this proposal does not claim

Power Chords owns its original product experience, names, documentation, diagrams and schematic animations. Third-party projects retain their rights and licenses. A retained repository has a documented delivery path; this static source review does not prove it runs correctly or is integrated into Power Chords.

The private Codex workspace implements first-party execution paths for all capabilities, including the formerly missing specialist categories. Actual synthetic input-to-artifact runs and tool receipts are reviewable in the verification gallery. This does not certify arbitrary referenced repositories, production credentials or every external connector. Prototype apps are session-only; billing is a local state machine, browser automation covers public HTTP, and video is a rendered explainer. The old Workroom metadata remains separate for compatibility. The GIFs are clearly labelled illustrative process walkthroughs, not screen recordings of live execution. Names are editorial proposals, not trademark-clearance determinations.

## Review

- Local browser review: http://127.0.0.1:4333/review.html
- Working preview: http://127.0.0.1:4333/workspace.html
- Executed checks: http://127.0.0.1:4333/verification.html
- Product preview: http://127.0.0.1:4333/index.html#pc-capabilities
- Example capability: http://127.0.0.1:4333/capabilities/account-and-stakeholder-intelligence/index.html
- Full name mapping: docs/CAPABILITY_NAMES.md
- Source removal decisions and evidence: docs/SOURCE_DELIVERY_REVIEW.md and data/source-policy.json

## Validation

Live input-to-artifact checks for all capabilities with actual Codex calls and local processing; additional public-source and browser checks; detailed evidence in RUNTIME_VERIFICATION.md. Catalog and capability validators; complete Node test suite; static and hosted builds; internal page/download/asset checks; all ${capabilities.length} GIFs decoded as multi-frame images; browser checks for search, filtering, page navigation, motion controls, setup selection and responsive layout. The release stays unpublished until the user approves the concrete reviewed scope.

## Approval boundary

Approval of this proposal would authorize publishing these reviewed code, documentation, source-selection and website changes to saurabhmisal/power-chords and deploying the matching website. It does not authorize future refreshes, external outreach, deletion of user repositories, arbitrary source-repository execution, a public multi-user execution service or exposing the operator’s local Codex identity. Changes requested during review must be incorporated and shown again before publication. Neither silence nor an old approval authorizes publishing.
`;
await writeFile(join(root,'docs/PUBLICATION_PROPOSAL.md'),proposal);
const preview=join(root,'.local/preview');await mkdir(preview,{recursive:true});await cp(join(root,'site'),preview,{recursive:true});
// These files need the local runtime. Keep them out of the static website.
for(const file of ['verification.html','verification.js','workspace.css']){
  await cp(join(root,'landing',file),join(preview,file));
}
const nameRows=capabilities.map(c=>`<tr><td>${escape(c.function_name)}</td><td><a href="capabilities/${c.slug}/index.html">${escape(c.name)} ↗</a></td></tr>`).join('');
const removeRows=excluded.map(s=>`<tr><td>${escape(s.repository.split('/')[1])}</td><td>${escape(s.reason)}</td></tr>`).join('');
await writeFile(join(preview,'review.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Power Chords — unpublished release review</title><style>body{margin:0;background:#101511;color:#edf1e8;font:16px/1.6 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:48px 28px}a{color:#e4f778}h1{font-size:clamp(34px,5vw,58px);line-height:1.1;letter-spacing:-.035em}h2{margin:52px 0 18px;font-size:28px}p{max-width:850px;color:#c0cbbd}.badge{display:inline-block;color:#e4f778;font-size:12px;letter-spacing:.1em;border:1px solid #52623e;padding:7px 13px;border-radius:6px}.actions{display:flex;gap:14px;flex-wrap:wrap}.actions a{border:1px solid #52623e;padding:12px 18px;border-radius:9px;text-decoration:none}.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:30px 0}.cards div,.boundary{padding:24px;background:#1b251d;border:1px solid #354538;border-radius:12px}.cards b{display:block;font-size:32px;color:#e4f778}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;border-bottom:1px solid #354538;padding:15px 12px;vertical-align:top}th{color:#a9bfa9}td:first-child{width:37%}li{margin:10px 0}.boundary{border-left:3px solid #e4f778}@media(max-width:650px){main{padding:26px 18px}.cards{grid-template-columns:1fr}td,th{padding:12px 5px;font-size:12px;overflow-wrap:anywhere}}</style></head><body><main><span class="badge">LOCAL DRAFT · WAITING FOR YOUR APPROVAL</span><h1>Power Chords.<br>Your capabilities. Working privately.</h1><p>This is the proposed release for your review. No draft code or website changes have been published. Open the working workspace and verification gallery to inspect actual output files and receipts, then browse the capability library for GIFs, diagrams and portable setup.</p><div class="actions"><a href="workspace.html">Open the working workspace →</a><a href="verification.html">Inspect executed checks →</a><a href="index.html#pc-capabilities">Preview the capability library →</a><a href="capabilities/account-and-stakeholder-intelligence/index.html">Explore Sales Research Beacon →</a></div><div class="cards"><div><b>${capabilities.length}</b>named capabilities and individual pages</div><div><b>${capabilities.length}</b>original GIFs and workflow diagrams</div><div><b>${excluded.length}</b>source references proposed for removal</div></div><h2>What changes</h2><ul><li>Each name keeps the core function and adds one memorable fitting word. Install IDs and URLs stay compatible.</li><li>Every capability gets a first-party product page, illustrated animation, workflow diagram, input/output guide and portable agent setup.</li><li>The product pages lead with Power Chords capabilities. Repository browsing and “Pinned upstream” labels are removed; attribution and licenses remain in technical notices.</li><li>The Saturday 08:00 IST automation prepares drafts. Publishing requires your approval of a specific proposal and commit. The old hourly auto-publisher is disabled.</li></ul><div class="boundary"><strong>Delivery status stays honest</strong><p>All capabilities have private Codex workspace execution paths with actual output artifacts. Verification uses representative synthetic fixtures and does not certify every production connector. Local specialist tools run on this computer; static hosting cannot execute your Codex sign-in. GIFs are original process illustrations, not recordings of verified execution. Retained repositories are source references after a static delivery-path review.</p></div><h2>All proposed names</h2><p>Click a new name to inspect that capability page.</p><table><thead><tr><th>Core capability before this proposal</th><th>Proposed Power Chords name</th></tr></thead><tbody>${nameRows}</tbody></table><h2>Proposed source removals</h2><p>These references leave the active inventory and capability mappings. Your GitHub repositories, historical records and attribution notices are retained.</p><table><thead><tr><th>Repository</th><th>Why it is excluded</th></tr></thead><tbody>${removeRows}</tbody></table><h2>Checks and publication scope</h2><p>Automated tests, catalog and capability validation, website builds, page and asset links, all GIF frame checks, and browser interaction checks. Approval would cover these code, documentation, source selection and website changes only. Future weekly refreshes require a new approval.</p><p><strong>Nothing will be pushed or deployed until you approve this proposal in chat.</strong></p><div class="actions"><a href="index.html#pc-capabilities">Review the website →</a></div></main></body></html>`);
console.log('Prepared local publication proposal and preview. Nothing was pushed or deployed.');
