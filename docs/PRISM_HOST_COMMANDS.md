# Install and invoke Prism

Prism has a portable Agent Skills bundle and a separate Power Chords application runtime. The portable skill uses the model and permitted tools of its host. It does not require a Codex connection. Its optional evidence helper needs Node.js 20 or later. Without Node, use the host's file reader to inspect the bundled pack. Without file access, attach the instructions and relevant evidence, and keep the evidence-access limit explicit.

## Project installation

From a Power Chords checkout, choose one command and substitute your actual project path:

```sh
npm run prism:install -- --agent claude --project /path/to/project
npm run prism:install -- --agent codex --project /path/to/project
npm run prism:install -- --agent cursor --project /path/to/project
npm run prism:install -- --agent gemini --project /path/to/project
```

The project must already exist. Quote paths containing spaces. Installers refuse an existing Prism skill or Gemini command unless you explicitly use `--force`. A forced update replaces managed files and preserves unrelated user files. The installer does not change your model, credentials, host permissions or API configuration. Review and accept any normal host permission prompts yourself.

| Host | Installed location | Invocation after discovery | Discovery check |
|---|---|---|---|
| Claude Code | `.claude/skills/prism/SKILL.md` | `/prism decide <question>` | Find Prism in the `/` menu. Restart if it has not loaded |
| Codex CLI / IDE | `.agents/skills/prism/SKILL.md` | `$prism decide <question>` | Run `/skills` or type `$` and select Prism |
| Cursor Agents Window | `.cursor/skills/prism/SKILL.md` | `/prism decide <question>` | Type `/` and select Prism in Agent chat |
| Gemini CLI | `.gemini/skills/prism/SKILL.md` plus `.gemini/commands/prism.toml` | `/prism decide <question>` | Run `/skills list`; reload commands or restart if needed |
| Claude web / desktop skill UI | Upload the supplied ZIP and enable the skill | Ask: `Use Prism to decide ...` | Check that Prism appears in your enabled skills/plugins. No universal chat slash command is promised |
| Other LLM chat | Attach `SKILL.md` and selected evidence, or import the bundle if supported | Ask: `Use Prism, mode decide, for this question: ...` | Confirm the host actually loaded the instructions and can read the selected evidence |

Slash and dollar invocations belong to the host application. The model name alone does not determine command support. Claude Code plugin installations can introduce plugin namespaces or command collisions, so check the command picker if you use a plugin instead of the direct project installer. A supported directory layout is not proof that a particular installed host version discovered it.

For another skill-aware host, point the installer at an existing skill-parent directory:

```sh
node scripts/install-prism.mjs --dest /path/to/skills
```

This creates `prism` beneath that directory. It does not create a host-specific command wrapper. For a user-wide installation, supply the actual host's user skill directory as `--dest`. Gemini's project `/prism` wrapper is created only by the `--agent gemini --project ...` installation. A generic destination does not create a Gemini slash command.

## Operations

| Task | Claude Code, Cursor or installed Gemini command | Codex |
|---|---|---|
| Open the workspace | `/prism ui` | `$prism ui` |
| Decide | `/prism decide Should we launch this feature?` | `$prism decide Should we launch this feature?` |
| Critique | `/prism critique <draft or reasoning>` | `$prism critique <draft or reasoning>` |
| Practice | `/prism practice Marketplace product sense` | `$prism practice Marketplace product sense` |
| Sources | `/prism sources AI evaluation` | `$prism sources AI evaluation` |
| Gaps | `/prism gaps <question>` | `$prism gaps <question>` |
| Study a case | `/prism study Netflix` | `$prism study Netflix` |
| Review a drill | `/prism study D08` | `$prism study D08` |
| Test an idea | `/prism build A meal planner for shift workers` | `$prism build A meal planner for shift workers` |
| Review a cohort | `/prism build results paid declined:cost pending` | `$prism build results paid declined:cost pending` |
| Research backlog | `/prism refresh` | `$prism refresh` |

`refresh` prepares a backlog. It does not retrieve new work or activate a scheduler. A bare Prism invocation should ask for your task or show its modes. `/product-sense` remains an alias inside the Power Chords application and its CLI parser. The portable installer registers only `prism`.

The portable skill produces the format requested by the user. The Power Chords app instead checks structured model output and adds its own source ledger. A host skill does not inherit the app's database, enablement controls or artifact storage.

## Build the shareable archive

```sh
npm run prism:bundle
python3 scripts/package-prism.py /path/to/Prism_Skill.zip
```

The archive contains one top-level `prism` folder with instructions, a local evidence helper, the evidence snapshot, provenance and license. It contains no account credentials, personal workspace context, model binaries or full source books/transcripts. Installing it does not establish recommendation quality.

## Official host references checked 20 December 2026

- [Claude Code skills and invocation](https://code.claude.com/docs/en/skills)
- [Codex skill loading and explicit invocation](https://developers.openai.com/codex/skills)
- [Cursor Agent Skills](https://cursor.com/docs/context/skills)
- [Gemini CLI skill discovery](https://geminicli.com/docs/cli/skills/)
- [Gemini CLI custom TOML commands](https://geminicli.com/docs/cli/custom-commands/)
- [Custom skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude)

Installation, bundle integrity and helper execution were tested locally. Claude Code, Codex, Cursor and Gemini live-session discovery and generated-answer parity have not been tested here. The host references define the expected setup, not a claim of universal compatibility.
