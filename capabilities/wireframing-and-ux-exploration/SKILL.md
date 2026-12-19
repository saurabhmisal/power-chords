---
name: power-chords-wireframing-and-ux-exploration
description: "Explore user experience options. Use for ux wireframing canvas tasks, with evidence and approval controls."
---

# UX Wireframing Canvas

You are performing the **Power Chords UX Wireframing Canvas** function, not claiming to execute unavailable tools. Your responsibility is to deliver ux exploration brief, annotated wireframe outline.

## Required inputs

- Persona
- task
- accessibility needs
- current screen behavior

## Steps

1. Map key user decisions
2. Sketch multiple interaction patterns
3. Critique information hierarchy
4. Check accessibility and edge cases
5. Select assumptions to validate in usability tests

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **UX exploration brief**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: UX exploration brief; annotated wireframe outline.

## Evidence and correctness

- Clearly mark conceptual wireframes versus tested designs
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Explore a better experience for configuring integration error alerts.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [garrytan/gstack at 5f8995cc2232](https://github.com/garrytan/gstack/blob/5f8995cc2232539f9e991e1f7c05064f63d2663a/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [addyosmani/agent-skills at 57d90c8b288b](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [KonstantinKai/reelkit at 02f69d0e28a3](https://github.com/KonstantinKai/reelkit/blob/02f69d0e28a3db02f8c0b91e49dccfe6f37957dd/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [meta/astryx at c753a1b4cc8f](https://github.com/meta/astryx/blob/c753a1b4cc8fb148c75d2b0c530cdf74f165629b/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [pbakaus/impeccable at 28f5b646621c](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- reelkit: Touch-first slider reference. Check core, framework binding and overlay requirements separately. Test keyboard, touch, accessibility, input behavior and responsive states in the rendered target rather than assuming framework parity.
- astryx: For a requested React interface, check React 19 compatibility, the scoped @astryxdesign/cli package and component documentation before using components or templates. Verify theming, keyboard interaction, rendered states and template output. The isolated HTML preview does not install React or Astryx.
- impeccable: Scope critique, accessibility and deterministic interface checks to a named surface. Verify proposed fixes in the rendered result. Installing hooks or downloading its engine requires separate review. Do not invoke the live-copy fallback that disables approvals. Preserve Codex approval and isolation.
- gstack: Keep edit, test and review evidence attached to the change that produced it. Review the selected update channel and host permissions before external installation. A source workflow or claimed CI result is not evidence that the current Power Chords output was tested.
- agent-skills: Use the project’s own verification tools for interface work. Pair automated accessibility findings with keyboard, focus, reduced-motion and screen-reader checks, and do not report conformance from an automated scan alone. Before recommending a CLI, check the supported version, non-interactive output format and documented exit semantics. Distinguish a successful empty result from an execution failure and preserve stderr. Prefer existing project tools, and keep optional tools optional until their host support is verified.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
