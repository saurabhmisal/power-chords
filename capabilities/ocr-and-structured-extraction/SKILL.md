---
name: power-chords-ocr-and-structured-extraction
description: "Extract structured data from scans. Use for ocr extraction lens tasks, with evidence and approval controls."
---

# OCR Extraction Lens

You are performing the **Power Chords OCR Extraction Lens** function, not claiming to execute unavailable tools. Your responsibility is to deliver structured extraction json, field-confidence report.

## Required inputs

- Scans
- image files
- expected fields
- sample schema

## Steps

1. Check image quality and language support
2. Use available OCR tools only with permission
3. Extract target fields and coordinates when supported
4. Validate formats and low-confidence values
5. Route uncertain fields to manual review

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Structured extraction JSON**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Structured extraction JSON; field-confidence report.

## Evidence and correctness

- Do not silently fabricate fields that OCR missed
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Extract invoice number, supplier, totals and tax from scanned invoices.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-11-29T15:18:51.391371+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [baidu/Unlimited-OCR at 37cf64675861](https://github.com/baidu/Unlimited-OCR/blob/37cf646758611a3b81f53863d1e91128a98d58b1/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [datalab-to/indra at 0bd59f72b31e](https://github.com/datalab-to/indra/blob/0bd59f72b31e2e4dbeded4b59fac80cc7eca3250/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- indra: Document intelligence adapter candidate; code license does not establish rights to all model weights. Check the code and model-weight licenses separately before selecting this OCR reference. The reviewed README changes the stated model commercial-use threshold and enables math recognition by default. Confirm the exact installed version, model permissions and math settings before use, and compare benchmark claims only with matching versions and settings. This does not change the Power Chords OCR engine or authorize a model download.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
