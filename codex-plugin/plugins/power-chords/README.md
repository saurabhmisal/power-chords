# Power Chords for Codex

A standalone Codex plugin with the existing 52 capability guides, 52 reusable prompts, 15 tools, four native Workroom workflows, ReverseReel, product judgement, deterministic artifact renderers and the existing bounded native processing operators.

Use `power_chords_status` to inspect the exact pinned source and available local tools. Use `power_chords_catalog` and `power_chords_guide` to select a capability. `power_chords_prepare` supplies instructions and evidence to the current Codex conversation. Preparation is recorded separately from actual execution. Save the completed output and host receipts only after the work happened. Host receipts remain explicitly host-reported; native operator receipts record processing performed by the plugin.

The native Workroom can generate a real source-linked document without a model. Native renderers produce graph SVG, dashboard HTML, invoice HTML and CAD STL files. Python operators use selected staged files and bounded structured inputs. Outputs are encrypted after processing and temporary plaintext is removed. Export is explicit and hash checked.

The plugin works without Pencil. When both are enabled, obtain a selected source packet from Pencil, use it for a capability or native workflow, then send a user-reviewed result back. The original source IDs and versions are retained. This plugin cannot open a Pencil workspace or access its accounts.

The first-party source is pinned in `source-lock.json`. Original IDs/slugs and all three earlier dated capability reviews remain intact. The 3 December review describes this plugin packaging and preserves the existing instruction/execution distinction. Original first-party MIT licensing and reference provenance are retained. Referenced third-party repositories are not installed or executed.

Node.js 22.13+ is required. Python, ffmpeg/ffprobe, Tesseract, document libraries and local model packages are optional runtime dependencies. Missing dependencies are reported rather than treated as successful capability execution. Public ReverseReel downloads and local model downloads require explicit opt-in. Neither an API key nor a second Codex process is required for host-assisted work.

Created by **Saurabh Misal**. Add the public marketplace with `codex plugin marketplace add saurabhmisal/power-chords --ref codex-plugins`, then run `codex plugin add power-chords@saurabhmisal`. A downloaded copy also includes the local `lazo-local` marketplace. See the parent README for setup, privacy and verification limits. OpenAI's public directory listing is separate and remains pending approval.
