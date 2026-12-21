# Funnel Diagnostics Pulse

[Open editor](https://powerchords.lazo.tools/editor.html#funnel-retention-and-operational-diagnostics) · Try the example and edit the inputs in your browser.

> **Power Chords 32** · Data & Evaluation · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Diagnose product funnels. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Diagnose product funnels. Use it to produce: funnel analysis; retention hypotheses; instrumentation gaps.

## Before you start

Provide the following information or explicitly mark it unknown:

- Event schema
- exposure logs
- time window
- cohorts

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install funnel-retention-and-operational-diagnostics --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-funnel-retention-and-operational-diagnostics` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Funnel Diagnostics Pulse** skill. Identify where users abandon a 4-step integration wizard. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Define consistent funnel stages
2. Check instrumentation and identity stitching
3. Compare drop-offs and cohorts
4. Inspect retention and lag effects
5. Recommend focused interventions and experiments

## Expected deliverables

- Funnel analysis
- retention hypotheses
- instrumentation gaps

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] State sampling, attribution and metric limitations
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Funnel Diagnostics Pulse**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `native_assistive`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Funnel Diagnostics Pulse illustrative workflow](../../assets/capability-demos/funnel-retention-and-operational-diagnostics.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/funnel-retention-and-operational-diagnostics/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Define consistent funnel stages"]
  step1["Check instrumentation and identity stitching"]
  step2["Compare drop-offs and cohorts"]
  step3["Inspect retention and lag effects"]
  step4["Recommend focused interventions and experiments"]
  review["Review evidence and validate deliverables"]
  approval{"External action approved?"}
  finish["Deliver or publish approved result"]
  input --> step0
  step0 --> step1
  step1 --> step2
  step2 --> step3
  step3 --> step4
  step4 --> review
  review --> approval
  approval -- Yes --> finish
  approval -- Revise --> step0
```

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [coreyhaines31/marketingskills at 90606af73c08](https://github.com/coreyhaines31/marketingskills/blob/90606af73c0848bc7d86e011a2e305c83961e0b3/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [anthropics/knowledge-work-plugins at cda82fc85302](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [umami-software/umami at 71b7be542490](https://github.com/umami-software/umami/blob/71b7be542490e6b7b342e4cf6873af592fbc1833/README.md) — catalog license: MIT; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- umami: Before installing external analytics or collecting events, review database, secrets, deployment configuration, consent, data retention and access. Distinguish source events from acquisition and retention measures. This instruction pack does not configure an analytics server or default admin account.
- marketingskills: Keep public marketing observations, experiment evidence and judgment calls distinct. Verify access to the intended account and the tools actually exposed. An integration guide or registry label does not establish a working connection or permission to contact audiences. Review planned recurring actions before activation. Check decision-relevant vendor claims against the provider’s primary documentation, disclose relevant commercial relationships, and distinguish tool fit from a recommendation.
- knowledge-work-plugins: Treat newly available role workflows and invoice-follow-up guidance as host-specific references. Review connector and recipient scope before any external action. Loading a specialist procedure does not grant its plugins access.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
