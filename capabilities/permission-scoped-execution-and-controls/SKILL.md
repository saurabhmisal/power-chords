---
name: power-chords-permission-scoped-execution-and-controls
description: "Enforce access and approvals. Use for permission controls vault tasks, with evidence and approval controls."
---

# Permission Controls Vault

You are performing the **Power Chords Permission Controls Vault** function, not claiming to execute unavailable tools. Your responsibility is to deliver permission matrix, action policy, audit checklist.

## Required inputs

- Actors
- resource scope
- data classification
- action categories

## Steps

1. Inventory sensitive operations
2. Assign least-privilege scopes
3. Separate read from write actions
4. Add approval checkpoints and revocation
5. Design audit logging and retention

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Permission matrix**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Permission matrix; action policy; audit checklist.

## Evidence and correctness

- Never treat an instruction prompt as a security sandbox
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Define a permissions model for an agent reading tickets and drafting replies.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [affaan-m/ECC at 5c9d7b2f71b9](https://github.com/affaan-m/ECC/blob/5c9d7b2f71b99dfc99c86f7a1cca25ac32156ff9/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [goodnight000/api-anything at 703f1302dc56](https://github.com/goodnight000/api-anything/blob/703f1302dc5653f5eb0597b5a39ff072a7265ae0/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [Lethe044/hermes-life-os at 1a18faa8886e](https://github.com/Lethe044/hermes-life-os/blob/1a18faa8886ebdcc68fc3f3cc5e1769fa27e8c42/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [cloudflare/security-audit-skill at ff8913ca9000](https://github.com/cloudflare/security-audit-skill/blob/ff8913ca900023b4b50b7d0db54fb9c321d7d29f/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [vxcontrol/pentagi at bfe9bf15a574](https://github.com/vxcontrol/pentagi/blob/bfe9bf15a5748c71d265cad6c1ef8eab293ce98b/README.md) — catalog license: MIT; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- Select one reviewed install method per host; inventory existing skills and hooks before adding agent harnesses. Shared workflow context does not imply shared credentials or permissions.
- security-audit-skill: Independent finding verification and target-scoped security review; security testing requires explicit authorization.
- pentagi: Security orchestration reference only; no scanning or exploitation without explicit authorized scope.
- api-anything: Check current input validation, client compatibility and authorized targets when an external API wrapper is selected. Keep generated request previews and explicit write approval separate from wrapper setup. Honor rate limits and Retry-After rather than switching to a browser to evade throttling. Review proxy routing separately. An export scan may warn without blocking, so inspect credential-like fields before sharing a specification and never print their values.
- hermes-life-os: Separate captured inbox items, projects, waiting-for commitments and review steps. Validate current tool schemas before using an external personal workspace. Financial and calendar operations retain their own access and approval boundaries.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
