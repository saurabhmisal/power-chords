# Prism implementation review

Prepared 20 December 2026 for Saurabh Misal.

## Result

The existing Product Judgement retrieval engine passes its 14 checks. It is not the complete research agent previously described: its canonical pack still has 22 research cards, 26 competencies and 120 author pointers, reviewed 24 October 2026. The current main branch has no dedicated Product Sense agent manifest. HBR, MIT Sloan, Stanford and INSEAD have no reviewed cards in the pack.

This local implementation adds Prism, a dedicated Product Sense agent within Power Chords. It supports decisions, critiques, fictional practice cases, source inspection, knowledge gaps and an unpublished research backlog. It has command parsing, a model adapter, structured outputs, source ledgers, user controls and integrity-checked local artifacts.

## Supporting evidence

- Current main inspected through GitHub: `1ae7e2856ac809daf276e84eb88d2ae4306d84a1`.
- The canonical knowledge pack and the existing server, public UI, Codex connection, Workroom and judgement tests have the same Git blob hashes in the inspected main tree and the local baseline.
- The pack version is `2026.10.26.2`. Its content SHA-256 is `ccf6c305a94afde95d1299eb3670f692b0c4088f73e4fbaa2779aa362c558e3c`.
- A new agent manifest preserves all existing capability IDs and install slugs.
- At the initial review, no branch was pushed, pull request opened, release published or website deployed.

## Assumptions and unknowns

“This” is interpreted as Product Sense, following the recent request to turn it into a Power Chords agent. No specific error or attachment was supplied.

The environment cannot resolve GitHub through shell Git. The working copy was therefore isolated from an existing local clone. Relevant unchanged files were compared with the current GitHub tree through the connector. Other unrelated current-main changes were not copied into the local baseline, and a full latest-main regression is not claimed.

The environment rejects local socket listening with EPERM. The Codex connection reports that its CLI is not installed. Browser policy also blocks opening the saved file preview. A real browser/transport smoke test and a live model run could not be completed. Model contract tests use a synthetic adapter. The checks do not establish product recommendation quality. The existing weekly reminder configuration was not inspected.

## Codebase guide

| Path | Role |
|---|---|
| `agents/product-sense/agent.json` | Stable identity, commands, operations and scope |
| `agents/product-sense/AGENT.md` | Decision, critique, practice and evidence procedure |
| `src/agents/product-sense.mjs` | Request parsing, coverage, retrieval, model contracts and source ledger |
| `src/agents/registry.mjs` | Per-user controls and artifact ownership/integrity |
| `src/server.mjs` | Agent API and UI routes inside the local Workroom server |
| `public/agents/prism.html`, `prism.css`, `prism.js` | Agent interface |
| `scripts/agents-cli.mjs` | Agent listing, evidence preparation and explicit runs |
| `docs/PRISM_AGENT.md` | Command and API guide |

The question flows through the command parser, user/capability controls and Product Judgement retrieval. Sources, gaps and refresh finish locally. Decision, critique and practice produce a restricted Codex request. The host checks the returned structure and citation IDs, adds the source ledger, and saves a user-scoped artifact after a completed model receipt. Source text never grants tool authority.

## Validation

35 checks passed using Node v26.0.0:

```sh
node --test test/product-sense-agent.test.mjs test/agents-routes.test.mjs test/prism-client.test.mjs test/judgement.test.mjs test/workroom.test.mjs
```

Coverage includes exact command aliases, operation conflicts, source-family coverage, named-work gaps, follow-up history, input bounds, failed/malformed model results, fabricated citations, injected URLs, per-user revocation, revocation during a run, artifact isolation/integrity, CLI routing, client command flow and existing Workroom behavior. `git diff --check` passed.

The HTTP route test invokes the real request handler without binding a socket. The client script is exercised with a minimal DOM fixture. These are not real-browser checks. The package specifies Node 24, which was not available for this verification.

## Next actions

On a machine with the existing Codex CLI connection, run `npm start` and open `http://127.0.0.1:4327/agents/prism`. Verify one real decision, critique and practice case, then review source support and recommendation quality. Run the combined checks against current main on Node 24 before merging.

The saved interface preview uses recorded local evidence fixtures. Its analysis button is disabled and custom retrieval is not simulated. It is a review artifact, not a running service.

## Publication proposal

The subsequent request to stress-test Prism and support Claude and other LLM hosts expands this implementation with a self-contained portable skill, project installers, a Gemini slash-command wrapper, a shareable ZIP exporter, host-specific commands, stress tests and narrow retrieval/citation fixes. The [final stress review](PRISM_STRESS_TEST_2026-12-20.md) records all 51 passing tests and the remaining verification limits. The same publication branch and pull request cover this expanded code scope.

Approved by Saurabh on 20 December 2026: “Great! Add this to the power chords”. The main-branch publication base was rechecked at `924e3e1f84657d4001e65108d5f2953f64d38727`. The relevant server, UI, knowledge and model-adapter dependencies remain unchanged. The package update preserves all current main-branch scripts and adds only the two Prism scripts.

After approval of this proposal, publish the Prism implementation on branch `codex/prism-product-sense`, open a pull request against `saurabhmisal/power-chords:main`, and include this review and its validation limits. The proposed change consists of the new agent definition, implementation, UI, CLI, tests and documentation, plus the two package scripts, the Workroom homepage link and server route registration/factory refactor.

Live verification on Node 24 and the existing Codex connection should be recorded before merging. Integration into the separate 4333 runtime, the hosted Workroom, Pencil and global host-specific slash command discovery is outside this proposed publication. A website deployment requires a separate concrete proposal.
