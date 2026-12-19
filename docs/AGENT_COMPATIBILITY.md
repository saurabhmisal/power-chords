# Use Power Chords with your AI agent

ReverseReel: **Turn short videos into searchable knowledge**. Install with `npm run reversereel:install -- --agent codex --project /path/to/project` (also claude, cursor, gemini; other hosts use `--dest /path/to/skills`). Requires local terminal access or local stdio MCP, Node.js 24.x, ffmpeg/ffprobe, and captions or optional local speech recognition. Browser-only chats need a connected runtime. [Full guide and MCP setup](../workflows/reel-to-knowledge/README.md). Existing Reel → Knowledge installs, skill identifiers, `knowledge:*` commands, MCP tools and storage remain supported.

Power Chords **instruction packs** are portable. Actual abilities depend on your agent's access to tools, authorized content, and any installed runtime adapter. An SKILL.md file alone cannot perform OCR, deploy code, generate audio or retrieve live information.

The landing page provides a platform selector, capability search, install-command copying, and individual Markdown downloads. For chat-based products without project skill directories, follow the [portable agent guide](PORTABLE_AGENT_GUIDE.md). Claude Code installation is distinct from using instructions in Claude web; no automatic account integration is implied.

## Install into a repository

```bash
npm run capabilities:list
node scripts/capabilities-cli.mjs show 10
node scripts/capabilities-cli.mjs install 10 --agent codex --project ./my-project
```

## Invoke an installed skill

The [workflow library](../site/library.html) links to the commands, checks and review cases for every skill. These examples use PRD Blueprint. Replace the identifier with the exact name shown on your skill page. The installer name and the display title can differ.

| Agent | Project folder | How to start PRD Blueprint |
|---|---|---|
| [Codex CLI or IDE](https://learn.chatgpt.com/docs/build-skills) | `.agents/skills/` | Mention `$power-chords-prd-and-specification-writing` or choose it from `/skills`. |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` | Use `/power-chords-prd-and-specification-writing`. The full Claude plugin uses `/power-chords:power-chords-prd-and-specification-writing`. |
| [Cursor](https://cursor.com/changelog/2-4) | `.cursor/skills/` | Type `/power-chords-prd-and-specification-writing` and select the match in Agent chat. |
| [Antigravity](https://antigravity.google/docs/slash-commands/) | `.agents/skills/` | Use `/power-chords-prd-and-specification-writing`. The portable installer shares this folder with Codex. |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `.gemini/skills/` | Check `/skills list` and name the skill in your prompt. The page includes an optional [custom command](https://geminicli.com/docs/cli/custom-commands/) definition. |
| Other compatible agents | Custom `--dest <directory>` | Point the agent to the installed `SKILL.md`. |

For [ChatGPT](https://learn.chatgpt.com/docs/build-skills), use `@` to select an installed skill. In [Claude chat](https://support.claude.com/en/articles/13837440-use-plugins-in-claude), `/` opens the plugin menu. In [Gemini web](https://support.google.com/gemini/answer/18560919?hl=en), name the saved skill in a task. Attaching a file for a single conversation does not register commands.

Agent skill discovery can change with product versions and configuration. These default paths are provided as common layouts; if your agent uses another path, specify `--dest` and follow that agent's documentation.

## How to execute a skill

1. Provide your objective, authorized evidence, and desired output.
2. Ask your agent to invoke a Power Chords capability by functional name.
3. Allow read-only tool usage within the permissions you have granted.
4. Ask for a complete output, source citations where relevant, and explicitly flagged uncertainty.
5. Review the artifact; approve external writes, sends, billing changes, or deployments before any such actions.

## Running the native Workroom

```bash
npm start
# open http://127.0.0.1:4327
npm run demo
npm test
```

This exposes **four first-party structured document workflows**. Native assistance is not the same thing as autonomous implementation, and no external accounts are modified by these drafting flows.

## Security

The installer copies documentation and skill instructions only. It never runs arbitrary code or third-party installers and refuses existing destination folders unless `--force` is supplied. Review all instructions and permissions before giving an AI agent access to sensitive systems.

## Reference

- [52 usage guides](CAPABILITY_GUIDES.md)
- [Architecture](ARCHITECTURE.md)
- [Third-party notices](../THIRD_PARTY_NOTICES.md)
