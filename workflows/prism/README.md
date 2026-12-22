# Prism

[Open editor](https://powerchords.lazo.tools/editor.html#prism) · Try the example and edit the inputs in your browser.

[Try Prism on Power Chords](https://powerchords.lazo.tools/workflows/prism/) to search the bundled evidence and prepare a command for your AI app.

From the Power Chords checkout, run `node scripts/capabilities-cli.mjs install prism --agent claude --project ../my-project`. Replace the project path with an existing folder. Choose `claude`, `cursor`, `codex` or `gemini`. The Gemini CLI installer includes the command definition.

Try `/prism sources AI evaluation` in Claude Code, Cursor Agent or Gemini CLI. In Codex, select Prism using `/skills` or enter `$prism sources AI evaluation`. Check that the result distinguishes a reviewed passage from a full source review.

See the [host guide](../../docs/PRISM_HOST_COMMANDS.md), [agent guide](../../docs/PRISM_AGENT.md) and [portable instructions](../../skills/prism/SKILL.md). The public page looks up evidence locally. Your chosen host runs the model and controls its permissions.

## Standalone workspace

Open Prism.html beside SKILL.md or use `/prism ui` (`$prism ui` in Codex) to locate it. The installer reports the path. You can move the HTML to any folder. It needs JavaScript in a modern browser. No app-specific extension, server or API key is needed. In a text-only host, choose a task in chat if the file is unavailable.

Learn connects a reading to a writing exercise. Practice gives feedback criteria and lets you transfer your attempt to a decision. Decide searches sources, checks gaps and prepares a brief. Test records observed outcomes for ten people. For AI feedback, copy the command into a host with Prism installed. Notes stay in memory until you save a plain-text JSON workbook. Load the workbook to resume later. External reading links need an internet connection.

Developers can edit scripts/prism-ui and rebuild with `npm run prism:bundle` followed by `npm run build:site`. The site build checks that the standalone file matches its sources.

## Study and apply

Use `/prism study list` to see all 27 readings and 12 practical drills. Try `/prism study S07` for the Duolingo experiment or `/prism practice D08` to compare models on cost per accepted outcome. Use `$prism` in Codex.

Start with `/prism build A weekly meal planner for shift workers`. After observing real users, enter anonymous statuses, for example `/prism build results paid declined:cost pending unoffered`. The tool only counts supplied outcomes. It keeps no participant registry and performs no transactions.
