# OCR Extraction Lens

[Open editor](https://powerchords.lazo.tools/editor.html#ocr-and-structured-extraction) · Try the example and edit the inputs in your browser.

> **Power Chords 07** · Document Intelligence · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Extract structured data from scans. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Extract structured data from scans. Use it to produce: structured extraction json; field-confidence report.

## Before you start

Provide the following information or explicitly mark it unknown:

- Scans
- image files
- expected fields
- sample schema

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install ocr-and-structured-extraction --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-ocr-and-structured-extraction` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **OCR Extraction Lens** skill. Extract invoice number, supplier, totals and tax from scanned invoices. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Check image quality and language support
2. Use available OCR tools only with permission
3. Extract target fields and coordinates when supported
4. Validate formats and low-confidence values
5. Route uncertain fields to manual review

## Expected deliverables

- Structured extraction JSON
- field-confidence report

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Do not silently fabricate fields that OCR missed
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **OCR Extraction Lens**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![OCR Extraction Lens illustrative workflow](../../assets/capability-demos/ocr-and-structured-extraction.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/ocr-and-structured-extraction/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Check image quality and language support"]
  step1["Use available OCR tools only with permission"]
  step2["Extract target fields and coordinates when supported"]
  step3["Validate formats and low-confidence values"]
  step4["Route uncertain fields to manual review"]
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

- [baidu/Unlimited-OCR at 8dd699a59e36](https://github.com/baidu/Unlimited-OCR/blob/8dd699a59e36ed1eba6c28ba7d6f17e73fb0f925/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [datalab-to/indra at 94bc666fdfd4](https://github.com/datalab-to/indra/blob/94bc666fdfd418a26e4008afc7897bf2cd6e37dc/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- indra: Document intelligence adapter candidate; code license does not establish rights to all model weights. Check the code and model-weight licenses separately before selecting this OCR reference. The reviewed README changes the stated model commercial-use threshold and enables math recognition by default. Confirm the exact installed version, model permissions and math settings before use, and compare benchmark claims only with matching versions and settings. This does not change the Power Chords OCR engine or authorize a model download.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
