# Prism: Product Sense agent

Prism is a dedicated Power Chords agent with its own identity, command router, evidence tools, model output contracts, per-user controls and local artifacts. It builds on the existing Product Judgement pack. The stable agent ID is `product-sense`. No existing capability ID or install slug changes.

## Use it locally

Run `npm start`, then open `http://127.0.0.1:4327/agents/prism`. The existing Workroom homepage also links to Prism. Analysis uses the existing Codex CLI connection. Source inspection does not require a model. No API key is read or copied.

| Command | Behavior | Model required |
|---|---|---|
| `/prism ui` | Show the installed workspace path. The local server also serves the browser UI at /agents/prism/workspace | No |
| `/prism decide <question>` | Provisional recommendation, alternatives, counterargument, validation plan and revisit trigger | Yes |
| `/prism critique <draft>` | Specific findings, effective reasoning, corrections and verification steps | Yes |
| `/prism practice <topic>` | Fictional case, exercise, rubric and worked approach | Yes |
| `/prism sources [topic]` | Pack coverage and matching evidence with source limits | No |
| `/prism gaps [topic]` | Coverage report, missing source families and any named-work gap | No |
| `/prism study [topic or ID]` | Find a reading or drill, its limits and a testable exercise | No |
| `/prism build [idea]` | Plan a ten-user field test or tally anonymous results | No |
| `/prism refresh` | Unpublished research backlog for the current pack | No |

`/product-sense` is an equivalent alias inside the Power Chords app. A bare `/prism <question>` selects `decide`. These commands work in Prism's interface and CLI. They are not registered as global ChatGPT slash commands. A self-contained [portable skill and host-specific installer](PRISM_HOST_COMMANDS.md) make Prism available to compatible external hosts without the Power Chords runtime.

```sh
npm run agents -- list
npm run agents -- prepare '/prism decide How should we evaluate an AI product?'
npm run agents -- run '/prism sources'
```

`prepare` returns an evidence packet and the host prompt without calling a model or retaining the query. `run` calls the Codex connection for analysis modes and returns the result only after structure, citation IDs and the completion receipt pass validation. Failure does not produce a successful run record. The CLI prints JSON. The local UI saves completed runs and provides Markdown downloads.

## Knowledge and boundaries

The current pack contains 23 research cards with three separately attributed annotations, 26 competencies and 120 author pointers. Its review date is 19 December 2026. Every card is a research candidate. HBR, MIT Sloan, Stanford and INSEAD currently have no reviewed cards in this pack. Stanford has a roster pointer. Author pointers and show notes do not establish full source review.

The agent has no automatic cross-run memory. Explicitly supplied context and up to four selected history messages are used only for that run. Completed UI runs are persisted locally, including their supplied context, in user-scoped artifacts. These artifacts are not automatically retrieved as memory. Model analysis sends the selected run data to the existing Codex connection.

Agent enablement and required native capability controls are per user. Model analysis requires all declared capabilities to be enabled. Local source inspection remains available when an analysis capability is disabled. Agent revocation blocks all operations. Saved artifact downloads remain available to their owning user after revocation.

The agent does not browse, ingest new sources, modify the canonical pack, schedule a reminder, send messages or publish. Existing scheduler configuration is not inspected by this implementation. Source-derived claims use supplied citation IDs. The host adds source URLs and scope. Output validation cannot establish that a recommendation is sound or that every claim is supported. Expert evaluation remains required.

## Integration

The manifest and instructions live in `agents/product-sense`. The implementation lives in `src/agents`. `src/server.mjs` registers the UI and these authenticated endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/agents` | Agent state, pack coverage and recent runs |
| GET | `/api/agents/connection` | Existing Codex connection status |
| POST | `/api/agents/prepare` | Prepare local evidence and a model request |
| POST | `/api/agents/run` | Run the selected operation |
| POST | `/api/agents/product-sense/toggle` | Enable or disable Prism for the current user |
| GET | `/api/agents/artifacts/:id` | Download an ownership- and integrity-checked result |

POST bodies accept `agentId`, `operation`, `question`, `context` and `history`. Default agent ID: `product-sense`. The server retains its session, Host and Origin checks. Model execution uses the existing restricted Codex adapter with research disabled. Prism is not yet exposed through the separate 4333 capability runtime or hosted Workroom. Publishing the code does not install it in Pencil or register a host-specific agent automatically.

## Verify

```sh
npm run test:agents
node --test test/product-sense-agent.test.mjs test/agents-routes.test.mjs test/prism-client.test.mjs test/judgement.test.mjs test/workroom.test.mjs
```

The route test invokes the real HTTP handler in process, without binding a port. The client test exercises the actual browser script against a minimal DOM fixture. Neither is a real browser or network transport test. Model contract tests use a labelled synthetic adapter, not an evaluation of live model judgment.
