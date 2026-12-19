# Use Power Chords

Pick a skill at [Power Chords](https://powerchords.lazo.tools/library.html) and choose your app. Sign in to Lazo to download the skill. You can use the same account as Pencil.

## Use one skill

- **ChatGPT** — Attach the Markdown file in a new chat. If your workspace supports Skills, open Plugins → Skills → Add → Upload.
- **Claude** — Under Plugins → Add → Upload plugin, choose the Claude ZIP. This requires code execution and workspace permission.
- **Gemini** — On the web, select Customize → Skills → Create → Upload. Choose the Gemini ZIP and review the instructions.
- **Codex** — Ask Codex to install the attached file in your project. Review the changes and open a new session.

If file upload is unavailable, paste the Markdown instructions in your chat. Give the app your task and the source material you are allowed to share. Review its answer before taking action. Some skills need extra tools or a connected service.

## Use the terminal

Download all 52 skills and unzip the collection. Inside Power-Chords, run the command for your project using Node.js 24. Replace ../my-project with the path to your project.

```sh
node install.mjs install campaigns-and-content-production --agent codex --project ../my-project
```

To install all skills, use --all in place of the skill name. Choose codex, claude, cursor, gemini or antigravity to match your terminal app. To uninstall, change the subcommand from install to remove. Open a new session and check the skill list.

Gemini CLI skips skills in untrusted folders. Open a project you trust and run gemini skills list --all.

For example, use the writing skill to draft a WhatsApp message and email for a flower shop. Orders placed by 2 pm qualify for delivery today. Check that both drafts keep the deadline and neither is sent.
