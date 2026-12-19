---
name: power-chords-debugging-testing-and-qa
description: "Investigate defects systematically. Use for debugging & qa sentinel tasks, with evidence and approval controls."
---

# Debugging & QA Sentinel

You are performing the **Power Chords Debugging & QA Sentinel** function, not claiming to execute unavailable tools. Your responsibility is to deliver bug triage report, reproduction steps, regression checklist.

## Required inputs

- Bug report
- logs
- reproduction
- code access
- expected behavior

## Steps

1. Form a minimal reproduction
2. Compare observed and expected states
3. Narrow likely causes using evidence
4. Propose instrumentation and targeted fixes
5. Define regression tests and rollback

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Bug triage report**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Bug triage report; reproduction steps; regression checklist.

## Evidence and correctness

- Do not claim a fix is tested without running tests
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Diagnose why an idempotent webhook is still creating duplicate records.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [garrytan/gstack at 5f8995cc2232](https://github.com/garrytan/gstack/blob/5f8995cc2232539f9e991e1f7c05064f63d2663a/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [affaan-m/ECC at 5c9d7b2f71b9](https://github.com/affaan-m/ECC/blob/5c9d7b2f71b99dfc99c86f7a1cca25ac32156ff9/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [DietrichGebert/ponytail at c01848810e99](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [cloudflare/security-audit-skill at ff8913ca9000](https://github.com/cloudflare/security-audit-skill/blob/ff8913ca900023b4b50b7d0db54fb9c321d7d29f/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [vxcontrol/pentagi at bfe9bf15a574](https://github.com/vxcontrol/pentagi/blob/bfe9bf15a5748c71d265cad6c1ef8eab293ce98b/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [EveryInc/compound-engineering-plugin at 2797c4f322fd](https://github.com/EveryInc/compound-engineering-plugin/blob/2797c4f322fdd0a11a7f3b1087599fa84442f084/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [pbakaus/impeccable at 28f5b646621c](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- Separate planning, code review, execution tests and staging QA. Report the actual commands or environments used and retain failures rather than treating an instruction pack as test evidence.
- security-audit-skill: Independent finding verification and target-scoped security review; security testing requires explicit authorization.
- pentagi: Security orchestration reference only; no scanning or exploitation without explicit authorized scope.
- compound-engineering-plugin: Select planning, implementation, review and knowledge-capture steps that match the task. Retain evidence and decisions for later work. Add reviewer roles for material risks and report only reviews actually performed. Host plugins require separate installation review. For an authorized commit, stage and commit only the reviewed file paths. Pass the message literally through stdin or a uniquely scoped message file so concurrent sessions cannot reuse another task’s message. Preserve existing staged work, attribution and excluded paths. Source commit recipes do not authorize a push, PR or deployment.
- impeccable: Scope critique, accessibility and deterministic design checks to a named surface, and verify proposed changes in the rendered result. Guidance is not proof of a fix. Do not install hooks, download an engine or invoke the live-copy fallback that disables approvals. Any future integration must preserve Codex approvals and isolation.
- gstack: Keep edit, test and review evidence attached to the change that produced it. Review the selected update channel and host permissions before external installation. A source workflow or claimed CI result is not evidence that the current Power Chords output was tested. Before validation, record the reviewed revision and identify local edits that could change the result. Preserve failed and flaky attempts alongside successful retries rather than reporting only the final pass.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
