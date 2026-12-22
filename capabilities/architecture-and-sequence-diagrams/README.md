# Architecture Diagrams Schematic

[Open editor](https://powerchords.lazo.tools/editor.html#architecture-and-sequence-diagrams) · Try the example and edit the inputs in your browser.

> **Power Chords 23** · Design & Creation · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Visualize architecture and sequences. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Visualize architecture and sequences. Use it to produce: mermaid or svg diagram; textual explanation.

## Before you start

Provide the following information or explicitly mark it unknown:

- Components
- actors
- requests
- system boundaries

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install architecture-and-sequence-diagrams --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-architecture-and-sequence-diagrams` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Architecture Diagrams Schematic** skill. Draw a sequence diagram for customer OAuth consent and token refresh. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Pick diagram style appropriate to question
2. Define participant names
3. Draw happy path and exception path
4. Annotate trust and data boundaries
5. Cross-check diagrams against requirements

## Expected deliverables

- Mermaid or SVG diagram
- textual explanation

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Do not invent system relationships as implemented facts
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Architecture Diagrams Schematic**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Architecture Diagrams Schematic illustrative workflow](../../assets/capability-demos/architecture-and-sequence-diagrams.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/architecture-and-sequence-diagrams/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Pick diagram style appropriate to question"]
  step1["Define participant names"]
  step2["Draw happy path and exception path"]
  step3["Annotate trust and data boundaries"]
  step4["Cross-check diagrams against requirements"]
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

- [tt-a1i/archify at 7c60afd49a38](https://github.com/tt-a1i/archify/blob/7c60afd49a38c8b3475acd426df907494669e956/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [Graphify-Labs/graphify at 05849b4d4fca](https://github.com/Graphify-Labs/graphify/blob/05849b4d4fca94a4cba8b70501346720246106ed/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- Distinguish extracted relationships from inferred graph edges; graph traversal is not vector similarity. Record the parsing or model-backed ingestion path used for each source.
- archify: Check host-specific integration support and exact workspace paths before mapping architecture. The current source declares Apache-2.0 rather than the earlier MIT catalog value. Do not copy promotional API or pricing claims into a recommendation.
- graphify: Separate local graph extraction from the external cloud product, its connectors and advertised savings or verification claims. Track source coverage and inferred edges, and require actual evidence before describing a relationship or correctness check as verified.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
