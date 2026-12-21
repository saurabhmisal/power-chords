# Use Power Chords

Pick a skill at [Power Chords](https://powerchords.lazo.tools/library.html) and choose your app. Sign in to Lazo to download the skill. You can use the same account as Pencil.

## Use one skill

- **ChatGPT** — Attach the Markdown file in a new chat. If your workspace supports Skills, open Plugins → Skills → Add → Upload.
- **Claude** — Under Plugins → Add → Upload plugin, choose the Claude ZIP. This requires code execution and workspace permission.
- **Gemini** — On the web, select Customize → Skills → Create → Upload. Choose the Gemini ZIP and review the instructions.
- **Codex** — Ask Codex to install the attached file in your project. Review the changes and open a new session.

If file upload is unavailable, paste the Markdown instructions in your chat. Give the app your task and the source material you are allowed to share. Review its answer before taking action. Some skills need extra tools or a connected service.

## Open a workspace in Codex Desktop

With a [local Codex GUI pack](https://github.com/saurabhmisal/power-chords/blob/main/docs/GUI_WORKSPACES.md#codex-desktop-preview-and-live-verification) installed, select the skill from the **$** menu in a new chat and describe the task. The skill asks Codex to open its editor automatically. Use “text only” to skip it. If the browser is unavailable, use the local preview link or open the accompanying Workspace.html. Opening the editor does not submit a job. The Markdown download alone does not include the editor.

## Use the terminal

Download and unzip the portable skill bundle. Inside Power-Chords, run the command for your project using Node.js 24. Replace ../my-project with the path to your project.

```sh
node install.mjs install campaigns-and-content-production --agent codex --project ../my-project
```

To install all skills, use --all in place of the skill name. Choose codex, claude, cursor, gemini or antigravity to match your terminal app. To uninstall, change the subcommand from install to remove. Open a new session and check the skill list.

Gemini CLI skips skills in untrusted folders. Open a project you trust and run gemini skills list --all.

For example, use the writing skill to draft a WhatsApp message and email for a flower shop. Orders placed by 2 pm qualify for delivery today. Check that both drafts keep the deadline and neither is sent.
