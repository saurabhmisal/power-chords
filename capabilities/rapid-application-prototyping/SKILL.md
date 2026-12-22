---
name: power-chords-rapid-application-prototyping
description: "Prototype an application. Use for app prototyping foundry tasks, with evidence and approval controls."
---

# App Prototyping Foundry

Build the smallest prototype that demonstrates the requested behavior. Check the happy path and at least one failure case. State which integrations are simulated.

## When the activity is open

Leave the interactive checkout activity and its controls visible in the current Codex panel when you reply. Test a separate HTML artifact in an isolated browser and link it in your reply. A second call to open_in_codex can replace the activity. If the user asks for no separate files, keep the example inline.

- Use the quantities, pickup and delivery controls in the activity to check the basket. Use the full editor only if the task needs additional fields.
- If you use **Edit these inputs**, finish your checks and select **Try activity** before your final reply. This keeps your edited draft available through **Return to my draft**. Leave the draft intact.
- Before finishing, check that the activity heading, controls and result are visible in the original tab. If the user requests a different view or opts out, follow their request.

## Required inputs

- Problem statement
- users
- preferred stack
- feature scope

## Steps

1. Constrain the smallest useful slice
2. Draft UI and data entities
3. Generate runnable scaffolding when coding tools are available
4. Implement representative happy and error paths
5. Explain setup, test and missing integrations

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Prototype source**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Prototype source; run instructions; known limitations.

## Evidence and correctness

- Do not call mock data a production backend
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Create a minimal dashboard for viewing delivery exceptions by partner.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [addyosmani/agent-skills at 57d90c8b288b](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [KonstantinKai/reelkit at 02f69d0e28a3](https://github.com/KonstantinKai/reelkit/blob/02f69d0e28a3db02f8c0b91e49dccfe6f37957dd/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [EveryInc/compound-engineering-plugin at 2797c4f322fd](https://github.com/EveryInc/compound-engineering-plugin/blob/2797c4f322fdd0a11a7f3b1087599fa84442f084/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [meta/astryx at c753a1b4cc8f](https://github.com/meta/astryx/blob/c753a1b4cc8fb148c75d2b0c530cdf74f165629b/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [pbakaus/impeccable at 28f5b646621c](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- reelkit: Touch-first slider reference. Check core, framework binding and overlay requirements separately. Test keyboard, touch, accessibility, input behavior and responsive states in the rendered target rather than assuming framework parity.
- compound-engineering-plugin: Select planning, implementation, review and knowledge-capture steps that match the task. Retain evidence and decisions for later work. Add reviewer roles for material risks and report only reviews actually performed. Host plugins require separate installation review. For an authorized commit, stage and commit only the reviewed file paths. Pass the message literally through stdin or a uniquely scoped message file so concurrent sessions cannot reuse another task’s message. Preserve existing staged work, attribution and excluded paths. Source commit recipes do not authorize a push, PR or deployment.
- astryx: For a requested React interface, check React 19 compatibility, the scoped @astryxdesign/cli package and component documentation before using components or templates. Verify theming, keyboard interaction, rendered states and template output. The isolated HTML preview does not install React or Astryx.
- impeccable: Scope critique, accessibility and deterministic interface checks to a named surface. Verify proposed fixes in the rendered result. Installing hooks or downloading its engine requires separate review. Do not invoke the live-copy fallback that disables approvals. Preserve Codex approval and isolation.
- agent-skills: Use the project’s own verification tools for interface work. Pair automated accessibility findings with keyboard, focus, reduced-motion and screen-reader checks, and do not report conformance from an automated scan alone. Before recommending a CLI, check the supported version, non-interactive output format and documented exit semantics. Distinguish a successful empty result from an execution failure and preserve stderr. Prefer existing project tools, and keep optional tools optional until their host support is verified.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
