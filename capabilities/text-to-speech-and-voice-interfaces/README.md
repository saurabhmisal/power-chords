# Voice Generation Chorus

[Open editor](https://powerchords.lazo.tools/editor.html#text-to-speech-and-voice-interfaces) · Try the example and edit the inputs in your browser.

> **Power Chords 40** · Voice & Media · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Generate natural speech. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Generate natural speech. Use it to produce: audio file; pronunciation notes; generation metadata.

## Before you start

Provide the following information or explicitly mark it unknown:

- Approved text
- voice selection
- language
- output format

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install text-to-speech-and-voice-interfaces --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-text-to-speech-and-voice-interfaces` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Voice Generation Chorus** skill. Narrate a product onboarding guide in English with a neutral voice. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Check rights to use voice and content
2. Select a supported TTS runtime
3. Generate and inspect audio
4. Normalize pacing and pronunciation
5. Export the requested format

## Expected deliverables

- Audio file
- pronunciation notes
- generation metadata

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Voice cloning must have appropriate authorization and privacy controls
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Voice Generation Chorus**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Voice Generation Chorus illustrative workflow](../../assets/capability-demos/text-to-speech-and-voice-interfaces.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/text-to-speech-and-voice-interfaces/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Check rights to use voice and content"]
  step1["Select a supported TTS runtime"]
  step2["Generate and inspect audio"]
  step3["Normalize pacing and pronunciation"]
  step4["Export the requested format"]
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

- [k2-fsa/OmniVoice at e3c7218c3b4e](https://github.com/k2-fsa/OmniVoice/blob/e3c7218c3b4ed7271d712a47f88085bda802bada/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [OpenBMB/VoxCPM at 300e4260b509](https://github.com/OpenBMB/VoxCPM/blob/300e4260b509066151d623dc9c0aa922cf82232b/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [debpalash/VoiceStudio at 646edb39c73a](https://github.com/debpalash/VoiceStudio/blob/646edb39c73abb4498e54049a0ef33689c6153c1/README.md) — catalog license: AGPL-3.0; reference only, adapter execution not verified.
- [moonshine-ai/moonshine at d8d8fa29d05c](https://github.com/moonshine-ai/moonshine/blob/d8d8fa29d05ca67441a7719e70099f9f48917a93/README.md) — catalog license: NOASSERTION; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- moonshine: Low-latency voice toolkit reference; model and code licenses may differ and require separate review.
- VoxCPM: Check voice-model language, licensing and device requirements before selecting an external generation path. Obtain permission for source voices and do not imply that model weights are bundled with Power Chords.
- VoiceStudio: Check current device, operating-system and model requirements for an external voice workflow. Report the actual processing engine and output validation performed. Current source compatibility claims do not upgrade the local speech or transcription engine. Review the application and selected model weights separately. For the exact model revision and conversion, distinguish model-use rights, output-use rights, redistribution and voice/recording consent. Keep unknown assessments unresolved and preserve required attribution. The reviewed default OmniVoice weights are non-commercial and are not covered by the application’s commercial license. A local notice acknowledgement does not accept provider agreements, grant rights or verify consent. Do not download weights or infer client-use permission from an app subscription.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
