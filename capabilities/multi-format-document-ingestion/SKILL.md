---
name: power-chords-multi-format-document-ingestion
description: "Normalize mixed-format documents. Use for document ingestion intake tasks, with evidence and approval controls."
---

# Document Ingestion Intake

You are performing the **Power Chords Document Ingestion Intake** function, not claiming to execute unavailable tools. Your responsibility is to deliver normalized document index, section summaries, source map.

## Required inputs

- PDFs
- spreadsheets
- text files
- contracts
- authorized document access

## Steps

1. Inventory files and provenance
2. Extract accessible text and structure
3. Normalize sections and metadata
4. Preserve source references and version dates
5. Flag inaccessible scanned or password-protected files

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Normalized document index**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Normalized document index; section summaries; source map.

## Evidence and correctness

- Never imply unsupported files were read; verify extraction completeness
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Create a source-indexed digest of these SOP PDFs and a pricing spreadsheet.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [virgiliojr94/book-to-skill at 47ebe3b06f74](https://github.com/virgiliojr94/book-to-skill/blob/47ebe3b06f741a4c751766adc3bb3ebf34a546ff/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [DozenTwelve/Papermorph at 7ccacb929cc2](https://github.com/DozenTwelve/Papermorph/blob/7ccacb929cc2f17868aa71e9d4f8dba087cf6bf4/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [spacedriveapp/spacedrive at 538dc3b19de0](https://github.com/spacedriveapp/spacedrive/blob/538dc3b19de06f5bab890bc521591a7e71e9ddcc/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [datalab-to/indra at 94bc666fdfd4](https://github.com/datalab-to/indra/blob/94bc666fdfd418a26e4008afc7897bf2cd6e37dc/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- indra: Document intelligence adapter candidate; code license does not establish rights to all model weights. Check the code and model-weight licenses separately before selecting this OCR reference. The reviewed README changes the stated model commercial-use threshold and enables math recognition by default. Confirm the exact installed version, model permissions and math settings before use, and compare benchmark claims only with matching versions and settings. This does not change the Power Chords OCR engine or authorize a model download.
- book-to-skill: Preserve page evidence and paragraph boundaries inside table cells, and check for stale extraction output or missing chapters before using a document. Remote search/read needs a separately authorized provider and permission to access the selected edition. Do not configure a provider or publish a generated skill from a conversion request alone. Do not repeat token-saving ratios or hallucination-free claims without measurements for the actual input and host. Keep source citations and uncertainty in the output.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
