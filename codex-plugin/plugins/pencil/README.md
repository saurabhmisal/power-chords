# Pencil for Codex

By **Saurabh Misal**. Use Pencil inside Codex without installing the Pencil desktop app.

Pencil 0.2.0 provides 64 local tools for persistent memory, source-linked knowledge, tasks, decisions, calendar and focus planning, meeting notes, journals and documents. A compatible MCP Apps host can render its dashboard and memory graph. Codex provides the conversation and reasoning.

Add the public marketplace, then install Pencil:

```sh
codex plugin marketplace add saurabhmisal/power-chords --ref codex-plugins
codex plugin add pencil@saurabhmisal
```

Requires Codex plugin support and Node.js 22.13 or newer. No npm install or separate model API key is required. Ask: “Show my Pencil daily brief and open tasks.”

Your plugin workspace starts empty at `~/.pencil/codex`. It is separate from the desktop workspace. Explicit import/export transfers snapshots. The local database uses AES-256-GCM with an owner-only local key file. Back up the workspace and key together. Readable exports are plaintext. Information returned to Codex enters your conversation under your account settings.

Connections, selected-directory capture hooks and background refresh are opt-in. Installation grants no provider account access and starts no background worker. Hooks need review and trust in Codex. Live calendar writes require an exact preview and confirmation. Source policies control whether connected content may be shared with Codex.

Use Power Chords independently or hand it selected Pencil evidence with `pencil_prepare_handoff`. Its reviewed output can return through `pencil_accept_result`, which rejects changed source versions. Neither plugin opens the other's workspace or credentials.

Automated engine, storage, workflow, UI DOM, calendar policy and isolated Codex installation checks passed. Live provider authorization, live browser capture, actual host widget rendering and voice are not yet verified. Missing optional browser or media dependencies are reported. These are initial downloadable versions with those limits. OpenAI's public directory listing remains pending its separate approval process.

See the suite README for the full setup and verification evidence, `dist/provenance.json` for source hashes and LICENSE.txt and THIRD_PARTY_NOTICES.txt for terms.
