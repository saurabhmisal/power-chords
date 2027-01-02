# Use Power Chords

## Start Here
1. **Describe your task.** Tell the app what you want to do and what you want back.
2. **Add your material.** Attach or paste the notes or files the app is allowed to use.
3. **Use one request.** Copy the starter prompt, fill in the brackets, and review the draft you get back.

**Example** Use these signup complaints to find what to fix first, write a short plan, and sketch the improved signup screen.

### Starter prompt

> My goal is [what I want to do]. Use [the material attached or pasted below]. Give me [the result I want].
>
> Use the Power Chords skills that fit this goal. Use each step’s result in the next step. Return one draft with the sources you used, what you completed, and anything I should check. Keep the work in draft. If a tool or source is missing, say what you could do with the material provided.
>
> If you cannot read installed skills or the attached guide, follow this sequence in the chat: find the issues and cite the notes, turn the strongest evidence into a plan with checks for success, then create the requested draft or describe it in text. Use only the steps that fit my goal.

Paste the prompt into your AI app. Attach the skill instructions or the compact guide if the app can read files. If you have already installed the skills, the app can look up the right instructions.

In Pencil with the one-request workflow, choose Documents → Create a draft → From one request. Review the steps and sources before you run it.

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
