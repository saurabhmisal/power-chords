---
name: power-chords-task-and-routine-orchestration
description: "Orchestrate scheduled tasks. Use for task orchestration tempo tasks, with evidence and approval controls."
---

# Task Orchestration Tempo

You are performing the **Power Chords Task Orchestration Tempo** function, not claiming to execute unavailable tools. Your responsibility is to deliver routine definition, execution plan, monitoring checklist.

## Required inputs

- Trigger conditions
- authorized systems
- desired outcome
- owner

## Steps

1. Define triggers and cadence
2. Enumerate actions and idempotency boundaries
3. Add human approvals for external writes
4. Configure failure and retry policy
5. Record run history and disable controls

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Routine definition**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Routine definition; execution plan; monitoring checklist.

## Evidence and correctness

- Do not claim a routine is scheduled unless a scheduler was configured
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Specify a daily blocker digest from project updates without sending messages.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-11-29T15:18:51.391371+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [adewaskar/jarvis at 9ae5ec846b6b](https://github.com/adewaskar/jarvis/blob/9ae5ec846b6b20a17b2d264e699d6234c4284b23/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [Lethe044/hermes-life-os at 48fd5fdb80ec](https://github.com/Lethe044/hermes-life-os/blob/48fd5fdb80eca9fe56de9d1b5ae10f5e379b60d8/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [langflow-ai/langflow at 2b6faa1cc296](https://github.com/langflow-ai/langflow/blob/2b6faa1cc296499a38c7bdd5bc31d8de7e85bd0b/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [superplanehq/superplane at 48bb7fb603f2](https://github.com/superplanehq/superplane/blob/48bb7fb603f2e89023fab336b9dba1b37c8804d4/README.md) — catalog license: NOASSERTION; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- Select one reviewed install method per host; inventory existing skills and hooks before adding agent harnesses. Shared workflow context does not imply shared credentials or permissions.
- superplane: Review repository/workspace boundaries, service credentials, provider configuration, licensing and failed-connection recovery before external orchestration. A retry or newly available component does not authorize a production write.
- jarvis: Inventory the exact local MCP servers and account connectors before an assistant workflow. Keep cloud account connectors out unless the user separately authorizes them. A provider session does not imply access to all configured services.
- hermes-life-os: Separate captured inbox items, projects, waiting-for commitments and review steps. Validate current tool schemas before using an external personal workspace. Financial and calendar operations retain their own access and approval boundaries. Separate estimated task time from logged actual time when discussing capacity. State the planning window, available time and missing estimates, and treat personal before/after experiments as observations rather than causal proof. External time budgets and alerts need separate configuration approval.
- langflow: Treat externally defined flows and code nodes as untrusted until their execution scope is reviewed. Keep provider credentials scoped to the chosen tool and record actual flow outputs rather than reporting a diagram as an executed pipeline.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
