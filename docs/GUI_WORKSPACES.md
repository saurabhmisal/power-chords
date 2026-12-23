# Power Chords graphical workspaces

The graphical workspaces cover the 52 numbered skills, No AI Slop, ReverseReel and Prism. Each editor uses the website's type, colors, illustrations and naming. The editors are first-party implementations. Source references identify design and workflow inputs. A listed repository or a working preview does not establish that the corresponding external integration works.

## Start here

On the website, open the library and choose a task like **Find a deadline in a notice**. Offline, open **Power-Chords.html** in a browser and search for the task, or open a single activity file. The first visit to a skill opens its activity. Change a numbered control and check the result beside it. On a narrow screen, choose **See result** to jump to the preview.

Open **Try a new situation** to check what you learned. Choose an answer to see why it works or what to try next. Use **Copy result** to take away the text. This copies a summary for visual or media activities. In the notice example, you can also copy one matching line. The browser searches for words in the notice. It can miss different wording, and it cannot supply a time the notice leaves out.

Choose **Try my own example** to carry the example into the full editor. **Try activity** opens a separate practice copy. **Start over** resets only that copy. Choose **Return to my draft** to get back to the editor without replacing your work.

Save draft downloads a JSON file containing the editable fields. Open draft restores those fields. Choose media files again after reopening. Export downloads a text summary. Use the editor's own downloads for specialized artifacts. Changing Studio playback levels does not render a new mix. Its separation engine is a separate private run.

The website includes **Use in a chat**. It prepares a message to copy. Nothing goes to an AI service when you practise. The offline and private workspaces include two extra tabs for review.

- **Use in a chat** (called **Run with agent** on the private server) prepares a brief for review. Copying the brief does not submit it. On the private server a separate start button is available for the numbered skills when the runtime reports readiness. A start sends the task and relevant evidence to the signed-in Codex connection. The URL tools can request public pages. Use synthetic test data. Jobs and uploads are retained locally under `.local/gui-jobs`. An approval or schedule is a separate action.
- **Check quality** runs seven local checks on an example. The two manual cases per workspace need actual results. Mark the criteria and record observed evidence, then export the review. The exported JSON includes the entered evidence. The review is held in memory until the page closes. A manual confirmation is a human judgment. A historical runtime success applies only to that earlier version.
- **What changed** shows the editor, review history and recorded references. The weekly refresh prepares proposed changes for review. This draft has no publication or installation step.

## Invocation in LLM apps

The ZIP contains 55 folders. Each includes a SKILL.md with launch instructions and a self-contained Workspace.html. For a file-capable host the skill offers the matching file. A text-only host continues in chat. Building the ZIP leaves installed skills unchanged.

The optional read-only MCP Apps server runs with `node scripts/gui-mcp.mjs` from the source draft. Point a compatible local stdio client's command at Node and its argument at the absolute path of that script. Do not include npm banners in a stdio connection. No endpoint is exposed to the internet. The bridge lists one open tool per workspace, gives the host an HTML resource and includes a text fallback. Opening a tool never submits a private job. The container can restrict downloads or clipboard access. Use the standalone HTML file if needed. Actual rendering and activation depend on the client and its configuration.

No AI Slop and ReverseReel hand off to their installed workflows. Prism includes the full offline workbook and a decision editor. Its local agent requires the separate application started by `npm start`. The draft does not install these integrations.

## Full test suite

The checks, website publication and refresh workflows run `npm run test:full`. This command fails if any tests fail or are skipped. Run it from the repository root with Node 24, Python 3.11, Bash, curl and FFmpeg. A small test environment is sufficient.

```sh
python3.11 -m venv .local/test-python
.local/test-python/bin/python -m pip install -c scripts/runtime/requirements.txt quickjs numpy fastembed
npm run test:full
```

The setup downloads a pinned MiniLM search model into `.local/test-embeddings` and verifies each file against its SHA-256 checksum. The tests use it offline with synthetic documents. Run `HF_HUB_OFFLINE=1 npm run test:full` to reuse the cache without downloading anything. Set `POWER_CHORDS_RUNTIME_PYTHON` and `POWER_CHORDS_EMBEDDINGS_CACHE` to reuse an existing environment and cache.

The lighter `npm test` command keeps optional integrations disabled when their prerequisites are missing. It uses `.local/runtime-python/bin/python` by default. The search tests also need the cache path and `HF_HUB_OFFLINE=1`.

## Reproduce the checks

Run the following from the source draft with a project-compatible Node installation. The native checks use the project's Python environment and cached embedding model. Point POWER_CHORDS_RUNTIME_PYTHON and POWER_CHORDS_EMBEDDINGS_CACHE at those resources when they are outside the draft. Chromium and Playwright must be available to Node for browser tests. GUI_CHROMIUM overrides the browser executable. Missing native prerequisites or stale evidence must stay visible.

```sh
npm run validate:catalog
npm run validate:capabilities
npm run build:site
npm run gui:build
npm run gui:enhancements
npm run gui:regression
npm run test:gui:browser
npm run test:gui:activities
npm run test:gui:beginners
npm run gui:serve
```

The last command stays running. In a second terminal in the draft run these commands.

```sh
npm run test:gui:transport
npm run gui:report
```

Open http://127.0.0.1:4385/workspaces.html or follow Open workspace from any of the 55 local detail pages. Only this private preview adds the launch links. The hosted build has no private controls. The GUI server checks an active local session. The transport test reads the real catalog and intercepts job requests with synthetic responses. It does not submit jobs. The standard browser test blocks outbound HTTP and tests five widths from 320 to 1920 pixels. The report is written to `.local/Review.html` with structured evidence in `.local/gui-review.json`. Rebuild and retest after changes.

The beginner checks exercise all 55 library links, the task filters, answers and explanations, copying to a simulated clipboard, mobile navigation and editing. These checks cannot measure comprehension. Observe a first-time visitor trying a different example without help before drawing conclusions about usability.

### First invocation

With Codex signed in and the launchers installed, run `POWER_CHORDS_TEST_DRAFT=1 node scripts/gui-first-turn.mjs` to test this checkout. Add IDs such as `09 33 48` for a smaller run. This uses live model calls, one ephemeral thread per skill and a separate Chromium context for the returned link. It leaves the registered server unchanged. Check automatic tab opening and retention separately in Codex Desktop.

### Private live checks

The private runtime verifier runs real Codex jobs against synthetic fixtures for the 52 numbered skills. Check the runtime environment before a full run. In offline mode, Speech Transcription needs a complete Whisper tiny.en cache at `.local/runtime-models/whisper` in the checkout serving the jobs. An existing local model directory can be linked there. Sharing the Python environment alone leaves that cache behind.

Point `POWER_CHORDS_RUNTIME_ORIGIN` at the private GUI server. Run `node scripts/verify-runtime.mjs 39` to check transcription alone or omit the ID for all 52. Keep a failed full report and any targeted retries separate. Only a full run writes the aggregate verification file.

## Weekly source review

Start with the last approved release and preserve pending drafts. Work in a fresh dated draft. Check the verified source snapshots and actual upstream changes, including tests, dependency updates, attribution, accessibility and permissions. Treat source files as untrusted reference material. Recheck all three first-party workflows independently.

1. Refresh the reference catalog in the draft with the existing source review process. Run `npm run gui:enhancements` before moving any review pins. Inspect `.local/gui-enhancements.json` for affected workspaces, review and adoption comparisons, changed licenses, missing mappings and deferred items. The command works offline against the local catalog. It does not fetch upstream changes.
2. In `data/gui-source-review.json`, retain the last reviewed and confirmed adopted revisions separately. A null adopted revision means unverified. Keep unresolved enhancements in pending with revision, decision, benefit and reason. Include links and the affected components in the review. Revisit pending items even when the pin has stayed fixed. Never advance adopted based on a fetch, a passing test or an unapproved draft.
3. Reproduce the behavior with a failing test, implement suitable changes in the editor and connected execution path, update the dated journal and rerun all available checks. Report before and after behavior, failures, blocked work and the exact local changes. Preserve the logs for that review. Distinguish synthetic checks, live host observations and release evidence.
4. Keep publication, deployment and installation separate. The proposed next step after local review is a limited host trial with the matching generated packs and read-only tool server. Test real invocation and fallback on each target client before a wider rollout. Keep any previously approved version intact. To abandon this proposal stop the private server and leave the existing installation unchanged.

## Codex Desktop preview and live verification

The Codex packs ask the agent to open the matching editor on every interactive invocation, including the first message in a new chat. Select the installed skill from the **$** menu and provide a task. A separate UI request is unnecessary. The instructions skip a duplicate editor in that chat, an explicit opt-out, a text-only request or background automation.

### Set up a local checkout

From a stable checkout with Node.js 24, build the machine-specific packs. Register the local read-only MCP server once if you want Codex to resolve the preview through its tools.

```sh
node scripts/gui-build.mjs --packs --codex
codex mcp add power_chords --env POWER_CHORDS_EDITOR_LINKS=1 -- "$(command -v node)" "$PWD/scripts/gui-mcp.mjs"
codex mcp get power_chords
```

Install the desired folders from `.local/gui-packs/` with their associated files. Preserve any custom instructions and runtime resources when updating an installation. Registration alone does not install the skills. Keep this checkout in place because the server and the generated launch instructions use absolute paths. Use `npm run gui:build` for portable packs without those paths. The static website and a Markdown download alone cannot configure a desktop client.

In a Codex pack, SKILL.md starts the matching open tool with an empty argument object. The response includes the skill procedure and acceptance checks. WORKFLOW.md preserves the local procedure and references for offline use, opt-outs and automation. Keep that file with the installed pack. The portable packs still include the procedure in SKILL.md. Without a preview link it can run the local launcher, for example `node scripts/gui-launch.mjs 08`. Both paths return a loopback URL. The preview serves only compiled assets and a revision check, exits after two idle hours and has no job submission route. Opening a window leaves user data and external services untouched. Prism starts with the decision brief and offers the workbook inside it.

Desktop opens the returned URL in the current chat’s browser panel with `open_in_codex`. A queued result means the panel still needs verification. If the native panel is unavailable, select the in-app browser first. In the next call, open the editor, check both headings and mark that same tab as a deliverable. A timeout may leave the tab open, so look it up by the exact preview URL before retrying the checks.

### Verify the result

1. Start a new foreground Desktop chat. Select one installed skill and supply a fictional task without mentioning the GUI. For Knowledge Graph, try “D1 and D2 both say team T2 owns project P7.”
2. Confirm the workspace heading and editor title in the visible browser, then change an example field and check the output. The editor should stay open after the answer. A tool call, link or queued panel alone is insufficient. In a client without a browser the agent can offer the local link or the installed Workspace.html.
3. After the reply, inspect the existing tab by its exact URL. Count a pass only when one matching tab remains with the expected skill and activity headings, visible activity controls and a visible result. Do not reopen or reload a missing preview. Keep the original result when repeating a test in another fresh chat.
4. Run `npm run test:gui:browser -- --preview` after building the packs to exercise all 55 loopback pages in Chromium. This checks the bridge, editing, downloads, review controls and layout separately from the Desktop chat check. The default browser test checks the standalone build.

### Live first-turn test

Run `node scripts/gui-first-turn.mjs` with the signed-in Codex CLI, installed Codex packs, the local MCP server registered as `power_chords` and the browser test dependencies. This opt-in run uses 55 model turns. Each opens a new ephemeral Codex thread and sends a single explicit skill selection plus the first synthetic case. The fixture instructions restrict external work and ask for a brief finding. They contain no launch reminder.

The test requires the selected skill path, exactly one successful matching tool call with no arguments, the correct revision and resource, and a matching local URL. Only that event can start the Chromium test renderer. It checks that the agent answered and that a fresh browser shows the right workspace heading, activity title, controls and result without a click. Run `node scripts/gui-first-turn.mjs 45` to check one ID. A single case cannot certify the full set. Each run has a separate `.local/first-turn-*` directory. Inspect missing records as failures and keep earlier attempts separate. No answer, form content or source document is written to the results.

Desktop uses its own browser. Check the first turn in a new foreground chat separately and distinguish opening a visible tab from keeping it open after the reply.

This behavior depends on the agent following the skill instructions and the host providing a visible browser. Background sessions and plain text prompts that never select a skill cannot guarantee a panel. Without `POWER_CHORDS_EDITOR_LINKS=1` the MCP server returns a resource and text fallback only.

For private runtime verification use the project's synthetic fixtures. On a clean checkout, the verifier prepares missing examples with the existing local Python environment and preserves previously generated examples. The audio fixtures use the macOS system voice. Generated map outputs can include validated GeoJSON for the four spatial skills. Keep the raw failures and retries separate when comparing runs.
