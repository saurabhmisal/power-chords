# Document Ingestion Intake

[Open editor](https://powerchords.lazo.tools/editor.html#multi-format-document-ingestion) · Try the example and edit the inputs in your browser.

> **Power Chords 06** · Document Intelligence · **Codex workspace** — first-party local input-to-artifact execution with Codex reasoning and specialist processing where needed. Portable instructions require the host agent’s own tools.

Normalize mixed-format documents. This guide is a standalone, function-named skill with a repeatable operating procedure.

## What you can accomplish

Normalize mixed-format documents. Use it to produce: normalized document index; section summaries; source map.

## Before you start

Provide the following information or explicitly mark it unknown:

- PDFs
- spreadsheets
- text files
- contracts
- authorized document access

Your agent also needs access to the relevant files, tools or services. If a tool isn't available, request missing inputs or provide a clearly labeled plan instead of pretending execution happened.

## Install in an AI agent

From the root of the Power Chords repository:

```bash
node scripts/capabilities-cli.mjs install multi-format-document-ingestion --agent codex --project .
# Alternatives: --agent claude | cursor | gemini; or --dest /your/agent/skills
```

This copies portable instructions into the selected project's agent skill directory. No source code is executed during installation. Directory support varies by agent version; `--dest` is available for other compatible agents.

## How to use it

1. Open a project in your supported AI agent.
2. Ensure the `power-chords-multi-format-document-ingestion` skill appears in the agent's available skills; otherwise reference its `SKILL.md` manually.
3. Give the agent your source material and the request below.
4. Review the generated artifact against the acceptance checklist; approve any external writes separately.

### Example request

> Use the Power Chords **Document Ingestion Intake** skill. Create a source-indexed digest of these SOP PDFs and a pricing spreadsheet. Show your evidence, assumptions, next actions and clearly distinguish verified output from proposals.

### Operating procedure

1. Inventory files and provenance
2. Extract accessible text and structure
3. Normalize sections and metadata
4. Preserve source references and version dates
5. Flag inaccessible scanned or password-protected files

## Expected deliverables

- Normalized document index
- section summaries
- source map

## Acceptance checklist

- [ ] Output is relevant to the supplied objective and audience.
- [ ] Claims are tied to supplied or authorized evidence, or are labeled assumptions.
- [ ] The specified deliverables above are present and readable.
- [ ] Never imply unsupported files were read; verify extraction completeness
- [ ] No external send, write, billing change or deployment was made without approval.

## Current implementation

Run this capability in the private Codex workspace with `npm run preview:runtime`, after completing `npm run setup:runtime`. Select **Document Ingestion Intake**, load its synthetic working example or supply your own evidence, and inspect files and execution receipts. See [runtime guide](../../docs/CODEX_RUNTIME.md) for inputs, limits and verification. The optional older Workroom drafting flows remain separate.

**Legacy Workroom classification:** `adapter_required`. This field describes the older drafting engine, not availability in the Codex workspace. The agent-portable SKILL.md is immediately usable as an instruction pack. It does not guarantee that the chosen agent has OCR, browser, code, audio, geospatial or other specialist execution tools.

## Permissions and safety

Read only files and services authorized by the operator; request confirmation for external writes or irreversible actions. Don't hide missing access, invent data, claim unrun tests passed, or characterize draft work as verified production behavior.

## Extend this power

A first-party executable adapter must implement the stable input/output contract, dependency checks, permission enforcement, and positive/negative evaluation cases before the capability can be marked operational. See [adapter SDK](../../docs/ADAPTER_SDK.md).

[← All capabilities](../../docs/CAPABILITY_GUIDES.md) · [Main README](../../README.md)

## Visual walkthrough

![Document Ingestion Intake illustrative workflow](../../assets/capability-demos/multi-format-document-ingestion.gif)

Illustrative process animation, not recorded runtime execution. [Open the Power Chords capability page](https://powerchords.lazo.tools/capabilities/multi-format-document-ingestion/) for motion controls and the complete workflow diagram.

## Workflow diagram

```mermaid
flowchart TD
  input["Your context and required inputs"]
  step0["Inventory files and provenance"]
  step1["Extract accessible text and structure"]
  step2["Normalize sections and metadata"]
  step3["Preserve source references and version dates"]
  step4["Flag inaccessible scanned or password-protected files"]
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

- [virgiliojr94/book-to-skill at 47ebe3b06f74](https://github.com/virgiliojr94/book-to-skill/blob/47ebe3b06f741a4c751766adc3bb3ebf34a546ff/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [DozenTwelve/Papermorph at 7ccacb929cc2](https://github.com/DozenTwelve/Papermorph/blob/7ccacb929cc2f17868aa71e9d4f8dba087cf6bf4/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [spacedriveapp/spacedrive at 538dc3b19de0](https://github.com/spacedriveapp/spacedrive/blob/538dc3b19de06f5bab890bc521591a7e71e9ddcc/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [datalab-to/indra at 94bc666fdfd4](https://github.com/datalab-to/indra/blob/94bc666fdfd418a26e4008afc7897bf2cd6e37dc/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- indra: Document intelligence adapter candidate; code license does not establish rights to all model weights. Check the code and model-weight licenses separately before selecting this OCR reference. The reviewed README changes the stated model commercial-use threshold and enables math recognition by default. Confirm the exact installed version, model permissions and math settings before use, and compare benchmark claims only with matching versions and settings. This does not change the Power Chords OCR engine or authorize a model download.
- book-to-skill: Preserve page evidence and paragraph boundaries inside table cells, and check for stale extraction output or missing chapters before using a document. Remote search/read needs a separately authorized provider and permission to access the selected edition. Do not configure a provider or publish a generated skill from a conversion request alone. Do not repeat token-saving ratios or hallucination-free claims without measurements for the actual input and host. Keep source citations and uncertainty in the output.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](../../docs/UPSTREAM_REFRESH.md) for scope and reproduction.
