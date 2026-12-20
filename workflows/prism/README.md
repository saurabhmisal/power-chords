# Prism

[Try Prism on Power Chords](https://powerchords.lazo.tools/workflows/prism/) to search the bundled evidence and prepare a command for your AI app.

From the Power Chords checkout, run `node scripts/capabilities-cli.mjs install prism --agent claude --project ../my-project`. Replace the project path with an existing folder. Choose `claude`, `cursor`, `codex` or `gemini`. The Gemini CLI installer includes the command definition.

Try `/prism sources AI evaluation` in Claude Code, Cursor Agent or Gemini CLI. In Codex, select Prism using `/skills` or enter `$prism sources AI evaluation`. Check that the result distinguishes a reviewed passage from a full source review.

See the [host guide](../../docs/PRISM_HOST_COMMANDS.md), [agent guide](../../docs/PRISM_AGENT.md) and [portable instructions](../../skills/prism/SKILL.md). The public page looks up evidence locally. Your chosen host runs the model and controls its permissions.
