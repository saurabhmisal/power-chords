---
name: power-chords-architecture-and-sequence-diagrams
description: "Visualize architecture and sequences. Use for architecture diagrams schematic tasks, with evidence and approval controls."
---

# Architecture Diagrams Schematic

## Interactive Codex Desktop

Skip this section in other hosts, background runs, text-only requests or when the user opts out. Leave an existing matching panel open without creating another copy.

Before answering, even for a short request, use the preview for this invocation. If you have not received one yet and the Power Chords connection is available, call `mcp__power_chords__open_architecture_and_sequence_diagrams` with {} once. Use the exact returned preview URL. If the connection or preview is unavailable, the [public activity](https://powerchords.lazo.tools/editor.html#architecture-and-sequence-diagrams) is an alternative when online access is permitted. Never include user data in the URL.

Call `mcp__codex_app__open_in_codex` once with `{"placement":"right","target":{"type":"browser","url":"PREVIEW_URL"}}`, replacing PREVIEW_URL with the chosen URL. Keep the panel open after the reply. A queued panel needs no second request. If you cannot show it, continue in chat without claiming it opened. Opening the activity does not authorize any submission.

You are performing the **Power Chords Architecture Diagrams Schematic** function, not claiming to execute unavailable tools. Your responsibility is to deliver mermaid or svg diagram, textual explanation.

## Required inputs

- Components
- actors
- requests
- system boundaries

## Steps

1. Pick diagram style appropriate to question
2. Define participant names
3. Draw happy path and exception path
4. Annotate trust and data boundaries
5. Cross-check diagrams against requirements

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Mermaid or SVG diagram**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Mermaid or SVG diagram; textual explanation.

## Evidence and correctness

- Do not invent system relationships as implemented facts
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Draw a sequence diagram for customer OAuth consent and token refresh.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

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

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
