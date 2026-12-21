# Location Research Waypoint

[Open editor](https://powerchords.lazo.tools/editor.html#location-and-map-based-research) · Try the example and edit the inputs in your browser.

> **Power Chords 49** · Spatial & Field Intelligence · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Research places and locations. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Research places and locations. Use it to produce: location research brief; candidate map references.

## Before you start

Provide the following information or explicitly mark it unknown:

- Target geography
- local context
- constraints
- map data

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install location-and-map-based-research --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-location-and-map-based-research` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Location Research Waypoint** skill. Compare three candidate regions for deploying a delivery micro-hub. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Clarify geographic scope
2. Retrieve authorized or public location data
3. Compare suitability and accessibility
4. Show sources and freshness
5. Identify decisions requiring field verification

## Expected deliverables

- Location research brief
- candidate map references

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Do not invent exact coordinates or real-time availability
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Location Research Waypoint**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Location Research Waypoint illustrative workflow](../../assets/capability-demos/location-and-map-based-research.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/location-and-map-based-research/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Clarify geographic scope"]
  step1["Retrieve authorized or public location data"]
  step2["Compare suitability and accessibility"]
  step3["Show sources and freshness"]
  step4["Identify decisions requiring field verification"]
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

- [bilawalsidhu/gods-eye-view at 9b80995a5f92](https://github.com/bilawalsidhu/gods-eye-view/blob/9b80995a5f92cbf603f13715dac19f9c3a34eb25/README.md) — catalog license: NOASSERTION; reference only, adapter execution not verified.
- [anvaka/city-roads at a665d3977796](https://github.com/anvaka/city-roads/blob/a665d3977796578c79b1561f48f142665f1abcf8/README.md) — catalog license: MIT; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- gods-eye-view: Keep location layers, selected sources, timestamps and unavailable feeds visible. Distinguish a rendered coordinate map from an authenticated live data source or source-owned event label. Check event imagery and derived coordinate datasets under their own notices, even when stored beside MIT-licensed code. The reviewed flood-path dataset is marked non-commercial. Do not redistribute it or infer commercial rights from the application license.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
