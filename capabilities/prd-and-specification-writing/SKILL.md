---
name: power-chords-prd-and-specification-writing
description: "Draft a product requirements document. Use for prd blueprint tasks, with evidence and approval controls."
---

# PRD Blueprint

You are performing the **Power Chords PRD Blueprint** function, not claiming to execute unavailable tools. Your responsibility is to deliver prd, acceptance criteria, measurement plan.

## Required inputs

- Customer notes
- constraints
- desired outcome
- baseline metrics

## Steps

1. State problem and target users
2. Convert observations into evidence-backed requirements
3. Define non-goals and dependencies
4. Specify success metrics and acceptance criteria
5. List decisions and gaps for review

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **PRD**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: PRD; acceptance criteria; measurement plan.

## Evidence and correctness

- No unverifiable metrics or fake stakeholder approvals
- Name the success metric and separate its measured baseline from the proposed target. If the baseline is unknown, say so and explain how to measure it. List excluded behavior as a non-goal.
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Write a PRD for reducing duplicate order submissions from partner retries.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [garrytan/gstack at 5f8995cc2232](https://github.com/garrytan/gstack/blob/5f8995cc2232539f9e991e1f7c05064f63d2663a/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [anthropics/knowledge-work-plugins at cda82fc85302](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- gstack: Keep edit, test and review evidence attached to the change that produced it. Review the selected update channel and host permissions before external installation. A source workflow or claimed CI result is not evidence that the current Power Chords output was tested.
- knowledge-work-plugins: Treat newly available role workflows and invoice-follow-up guidance as host-specific references. Review connector and recipient scope before any external action. Loading a specialist procedure does not grant its plugins access.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
