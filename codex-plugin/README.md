# Pencil and Power Chords for Codex

Use Pencil inside Codex without installing the Pencil desktop app. Codex provides the conversation and reasoning; the plugin runs Pencil's own memory, task and continuity engines locally.

Pencil 0.2.0 and Power Chords 0.1.0 are separate local plugins by **Saurabh Misal**. Neither requires the Pencil desktop app. These initial downloadable versions have passed the checks below. Live account connections, browser capture and host widget rendering still have the verification limits documented here. They are not listed in OpenAI's public plugin directory.

| Plugin | Responsibility | Entry points |
| --- | --- | --- |
| Pencil | Persistent memory, sources, tasks, calendar, meeting notes, journal and documents | 64 MCP tools and an optional dashboard/graph component |
| Power Chords | Capability guidance, native processing, drafting and product judgement | 52 capability prompts, 15 MCP tools, four native Workroom workflows and ReverseReel |

Use either independently. To combine them, select evidence with `pencil_prepare_handoff`, pass that packet to `power_chords_prepare`, execute the capability in the current Codex conversation, complete the actual output, then return a user-reviewed result through `power_chords_result_for_pencil` and `pencil_accept_result`. Pencil rejects a result if its source versions changed. The plugins never open each other's database or inherit each other's credentials.

## Install

Requires a local Codex installation with plugin support and Node.js 22.13 or newer. The plugin includes its engine and runtime dependencies; no npm install, Electron, Ollama, separate model account or API key is needed. Codex account limits still apply to conversations.

Install from Saurabh Misal's public GitHub marketplace:

```sh
codex plugin marketplace add saurabhmisal/power-chords --ref codex-plugins
codex plugin add pencil@saurabhmisal
codex plugin add power-chords@saurabhmisal
```

Alternatively, download the repository ZIP from that branch, extract it, and on macOS open `codex-plugin/Install_Lazo_Codex.command` for both plugins or `Install_Pencil_Codex.command` for Pencil alone. These local installers use the bundled marketplace:

```sh
codex plugin marketplace add /absolute/path/to/codex-plugin
codex plugin add pencil@lazo-local
codex plugin add power-chords@lazo-local
```

Open a local Codex conversation, enable Pencil and ask:

- “Show my Pencil daily brief and open tasks.”
- “Create a project called Greenlight.”
- “Save these meeting notes in the Greenlight project.”
- “What did we decide about the launch? Show the sources.”
- “Save the decisions and next steps from this conversation in Pencil.”
- “Write today's Pencil recap.”
- “Import this ICS calendar and find a focus slot for my task.”
- “Open the Pencil dashboard and inspect the sources in the memory graph.”
- “Use selected Pencil evidence to prepare a Power Chords product decision brief.”

The combined installer registers both plugins. It does not replace Pencil, import personal data, enable paid services or restart either app. The verified source and tests must pass before installation.

## Included workflows

| Workflow | Tools |
| --- | --- |
| Orientation | Status, list projects, create project |
| Knowledge | Capture notes, search bounded evidence, read versioned sources |
| Continuity | Save authorized exchanges, recall history, preserve user and assistant roles |
| Decisions | Save source-backed proposals and explicitly confirmed decisions |
| Daily work | List, create and safely update tasks; due dates sorted ascending |
| Daily journal | Briefs and reference-linked recaps, on request |
| Portability | Preview/apply a Pencil backup, export a Pencil-compatible backup |
| Calendar and focus | ICS imports/subscriptions, Google OAuth, selected calendars, event preview/commit, conflict checks and local focus blocks |
| Meetings and writing | Private meeting notes, bounded briefing context, versioned journal editing and document edits |
| Connections | Existing Slack, Gmail, Outlook, Teams, Jira, Confluence, GitHub, GitLab, analytics and engineering routes with explicit account/scope checks |
| Background work | Opt-in persistent refresh worker and closed-day recap catch-up, independent of the desktop app |
| Conversation capture | Reviewed hooks for exact selected directories; user prompts and final assistant replies only |
| Visual workspace | Responsive dashboard, task controls, calendar list, journal and source-linked graph in compatible MCP Apps hosts |

## Data and privacy

The plugin has its own persistent workspace at `~/.pencil/codex`. Set `PENCIL_CODEX_DATA_DIR` before launching Codex to choose an empty alternative directory. It refuses existing desktop databases. Plugin versions and cache directories do not own the workspace, so upgrading or removing the plugin does not delete saved work.

The workspace database is encrypted using Pencil's AES-256-GCM codec. The key is a local file protected with owner-only filesystem permissions; it is not held in an OS keychain. Back up the whole workspace, including the key. Losing the key prevents recovery of the database and local sealed recovery exports. Readable exports are intentionally plaintext and should be shared only with the intended audience.

Local retrieval itself makes no external requests. Evidence returned to Codex enters the current conversation and is handled under that account's settings. Provider content is excluded from Codex retrieval when its connection does not allow AI sharing. Imported provider caches do not establish current account authorization. No second model is started.

Source connections are explicit. Supply approved credentials through the documented `PENCIL_*_TOKEN` environment variables listed in `.mcp.json`, or use the provider's OAuth sign-in flow. Configure Google with an approved Google Desktop OAuth client ID, then sign in, select calendars and refresh. Credentials use the plugin's encrypted local store with its local key, not the macOS keychain. Calendar writes require an exact preview and explicit confirmation. Calendar content disabled for assistant context is excluded from tool-returned context.

Dedicated browser capture uses an installed free Chromium browser and a separate profile. The user opens that profile for sign-in and closes it before collection. Captures use bounded read-view DOM adapters, verify account and scope, and do not use personal browser profiles, hidden application state or access-control bypasses. Page visits can mark messages read. API denials do not automatically switch to browser capture. The current session's real Chromium startup probe timed out, so live browser collection is not verified here.

Automatic capture is off by default. Review and trust the bundled hooks in Codex, then explicitly enable a selected absolute directory and its Pencil project with `pencil_session_capture`. The hooks retain user prompts and final assistant replies only. They never parse all transcripts or collect tool/system traffic. Encrypted events wait in a private inbox and are drained on the next tool call or background tick. Events missing the current hook's required session/turn fields are skipped.

Background refresh is off by default. Configure it with `pencil_background_settings` and start the optional independent worker with `pencil_background_control`. Its private nonce-protected file controls do not require a listening port. It refreshes only existing permitted connections and catches up closed-day recaps without a model. The host computer must remain awake. It does not install a login service or reboot persistence automatically.

Desktop and Codex are alternate routes. They do not continuously synchronize. Users can start with an empty Codex workspace, or explicitly import a Pencil v0.9 runtime JSON backup. Preview returns a digest, counts and current revision. Applying replaces only the plugin workspace, preserves a sealed recovery export and requires the exact reviewed digest and revision. The original file and desktop workspace are untouched. Legacy v0.8 backups need consolidation in Pencil first. A sealed local recovery export can be previewed and applied through the same import tool while the original local key is present.

The visual component is a Codex-native presentation of the workflows, not the Electron window. Tool workflows remain usable when a host does not render MCP Apps. Plugin voice input and read-aloud depend on host support; the component uses on-device speech only when that API is available and otherwise directs users to the Codex composer microphone/read-aloud controls. Real host rendering, microphone access, hook trust and live company/Google account operations still require user-environment verification.

Power Chords keeps its own encrypted workspace at `~/.power-chords/codex`, configurable with `POWER_CHORDS_CODEX_DATA_DIR`. Its original 52 IDs, slugs, reference attribution and earlier capability update notes are preserved at the pinned source revision. The four deterministic Workroom workflows and the native calculation/rendering tools do real processing. Capability prompts guide the current host's execution and do not make every specialist adapter available automatically.

Set `POWER_CHORDS_PYTHON` to a free local Python runtime for native processing. OCR, scanned PDFs, embeddings, local speech recognition, audio separation and video rendering have optional dependencies that `power_chords_status` reports. ReverseReel needs ffmpeg/ffprobe and supplied captions or an explicitly allowed local speech model. Public URL downloads additionally require yt-dlp and explicit network approval. No model download or dependency installation occurs simply by installing either plugin.

## Verification and rebuilding

```sh
node codex-plugin/scripts/build.mjs
node --test codex-plugin/plugins/pencil/checks/*.test.mjs codex-plugin/plugins/power-chords/checks/*.test.mjs
node codex-plugin/scripts/verify-install.mjs
```

Builds use `../product` by default. Set `PENCIL_ENGINE_SOURCE` to the reviewed Pencil 0.9.6 source tree for this release. The distributed engine records source hashes, dependency licenses and its bundle hash in `dist/provenance.json`. The inherited legacy calendar transport is replaced by Pencil's native Google adapter and canonical calendar engine. Desktop source is untouched.

The install verifier uses an isolated Codex configuration and two fictional workspaces, installs both copied plugins through the actual CLI, verifies every installed file, checks both MCP servers, then exercises the selected-evidence and reviewed-result round trip without starting a model or opening the desktop app.

See `publication-proposal.md` and `verification.json` for the approved publication scope and verification limits. A GitHub marketplace is a public installation source. OpenAI's shared plugin directory has a separate submission and approval process. Local MCP submissions require an eligible allowlisted publishing organization and a verified developer identity.

The manifest format matches the Codex version verified on this Mac. The server uses a plugin-relative working directory because this version does not expand `${PLUGIN_ROOT}` in MCP arguments.

Official format reference: https://developers.openai.com/plugins/build/plugins
