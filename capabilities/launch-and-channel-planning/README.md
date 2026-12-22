# Launch Planning Launchpad

[Open editor](https://powerchords.lazo.tools/editor.html#launch-and-channel-planning) · Try the example and edit the inputs in your browser.

> **Power Chords 44** · Marketing & Go-to-Market · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Plan a measurable product launch. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Plan a measurable product launch. Use it to produce: launch plan; messaging matrix; go/no-go checklist.

## Before you start

Provide the following information or explicitly mark it unknown:

- Target segment
- product promise
- launch constraints
- channels

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install launch-and-channel-planning --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-launch-and-channel-planning` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Launch Planning Launchpad** skill. Plan a regional launch for a healthcare scheduling API. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Define launch goals and offer
2. Map audiences and channels
3. Sequence rollout workstreams
4. Define go/no-go checklist and owner
5. Specify success and rollback metrics

## Expected deliverables

- Launch plan
- messaging matrix
- go/no-go checklist

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] No externally committed dates without owner sign-off
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Launch Planning Launchpad**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `native_assistive`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Launch Planning Launchpad illustrative workflow](../../assets/capability-demos/launch-and-channel-planning.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/launch-and-channel-planning/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Define launch goals and offer"]
  step1["Map audiences and channels"]
  step2["Sequence rollout workstreams"]
  step3["Define go/no-go checklist and owner"]
  step4["Specify success and rollback metrics"]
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
- [feitangyuan/onetake at 10ca725efa17](https://github.com/feitangyuan/onetake/blob/10ca725efa17697e31fd48394df0921b18509d97/README.md) — catalog license: NOASSERTION; reference only, adapter execution not verified.
- [ethanplusai/sellbird at b9787e43dd06](https://github.com/ethanplusai/sellbird/blob/b9787e43dd06f75fb000b42aab8cd611fd93abb4/README.md) — catalog license: AGPL-3.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- Review the marketing source migration from product-marketing-context to product-marketing and its .agents/product-marketing.md context location. Request authorized product, audience and positioning evidence before channel or conversion recommendations.
- onetake: Treat the public continuous-camera launch-film reference as PolyForm Noncommercial 1.0.0 material. Check separately granted commercial rights before using it for a client or business, and retain its required notices. Demo music and film assets do not establish reuse rights. Verify continuity and rendering claims with the selected tool rather than promising an installed Power Chords renderer.
- harvey: The current original is Sellbird, formerly Harvey, and declares AGPL-3.0. Review configuration and data-home migration and license requirements before reuse. Account research and drafting do not authorize outreach or mailbox access. Sending messages or accessing mail requires explicit authorization.
- marketingskills: Keep public marketing observations, experiment evidence and judgment calls distinct. Verify access to the intended account and the tools actually exposed. An integration guide or registry label does not establish a working connection or permission to contact audiences. Review planned recurring actions before activation. Check decision-relevant vendor claims against the provider’s primary documentation, disclose relevant commercial relationships, and distinguish tool fit from a recommendation. For marketing tools with send-on-create behavior, review the actual operation before creating a campaign. Keep pre-approval content in a non-sending template, and do not schedule or activate delivery without approval.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
