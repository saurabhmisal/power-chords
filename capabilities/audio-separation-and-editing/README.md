# Audio Separation Studio

[Open editor](https://powerchords.lazo.tools/editor.html#audio-separation-and-editing) · Try the example and edit the inputs in your browser.

> **Power Chords 41** · Voice & Media · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Separate audio sources. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Separate audio sources. Use it to produce: isolated stems; mix notes; processing metadata.

## Before you start

Provide the following information or explicitly mark it unknown:

- Audio source
- desired stems
- quality and usage rights

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install audio-separation-and-editing --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-audio-separation-and-editing` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Audio Separation Studio** skill. Separate speech and background music in an authorized webinar recording. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Verify permissions for audio use
2. Choose a compatible stem-separation runtime
3. Identify target stems
4. Render and compare audible artifacts
5. Export stems with quality caveats

## Expected deliverables

- Isolated stems
- mix notes
- processing metadata

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Do not claim isolated tracks exist without processing the audio
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Audio Separation Studio**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Audio Separation Studio illustrative workflow](../../assets/capability-demos/audio-separation-and-editing.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/audio-separation-and-editing/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Verify permissions for audio use"]
  step1["Choose a compatible stem-separation runtime"]
  step2["Identify target stems"]
  step3["Render and compare audible artifacts"]
  step4["Export stems with quality caveats"]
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

- [adefossez/demucs at 829d21890023](https://github.com/adefossez/demucs/blob/829d21890023800713e5dd231c67e43ecc06069b/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [danielravina/stemkit at 8ba74209755a](https://github.com/danielravina/stemkit/blob/8ba74209755a6c9756ca156e7d52f3b9b97577d3/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [debpalash/VoiceStudio at 646edb39c73a](https://github.com/debpalash/VoiceStudio/blob/646edb39c73abb4498e54049a0ef33689c6153c1/README.md) — catalog license: AGPL-3.0; reference only, adapter execution not verified.
- [Ka1-S/LYNX-SHARE at cc1cc5187b5d](https://github.com/Ka1-S/LYNX-SHARE/blob/cc1cc5187b5db03494d1b2b63d1635169497d6ab/README.md) — catalog license: AGPL-3.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- LYNX-SHARE: Desktop DAW adapter candidate; AGPL obligations and native build dependencies require review.
- stemkit: Keep separation/editing inputs and exported session or stem formats explicit. Validate duration, channel layout and output files with the selected installed tool. A desktop editor reference is not an installed editing integration.
- VoiceStudio: Check current device, operating-system and model requirements for an external voice workflow. Report the actual processing engine and output validation performed. Current source compatibility claims do not upgrade the local speech or transcription engine. Review the application and selected model weights separately. For the exact model revision and conversion, distinguish model-use rights, output-use rights, redistribution and voice/recording consent. Keep unknown assessments unresolved and preserve required attribution. The reviewed default OmniVoice weights are non-commercial and are not covered by the application’s commercial license. A local notice acknowledgement does not accept provider agreements, grant rights or verify consent. Do not download weights or infer client-use permission from an app subscription.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
