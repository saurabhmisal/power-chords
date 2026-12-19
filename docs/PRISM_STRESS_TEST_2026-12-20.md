# Prism stress test and portability review

Completed 20 December 2026. The final focused suite passes all 51 tests. The shareable skill uses the host's own model and contains its evidence snapshot, so it can be installed without the Power Chords app or a Codex connection.

After publication to [PR #5](https://github.com/saurabhmisal/power-chords/pull/5), [GitHub CI on Node v24.24.0](https://github.com/saurabhmisal/power-chords/actions/runs/50528626347) passed the full repository check: 393 tests were discovered, 382 passed, 11 were skipped and none failed. Catalog validation, capability validation, the site build and reproducibility check also passed. Live host-session verification remains outstanding.

## Executed checks

| Check | Executed scope | Result |
|---|---|---|
| Retrieval load | 1,200 paired native/portable requests across 12 fixtures with case, whitespace, Unicode and quoting variations | All retained the expected card, source qualifications, budget and matching selections |
| Invalid input | 120 variants covering overlong input, history, roles, operations and command aliases | All rejected |
| Model adapter boundary | 153 injected malformed outputs, unknown or undeclared citations, duplicate citation floods, URLs and extra fields | All rejected. These were synthetic adapter responses, not live model runs |
| Concurrent persistence | 32 local source-inspection runs across four users | Unique run IDs, eight runs per user and cross-user artifact denial |
| Host installation | Fresh project layouts for Claude Code, Codex, Cursor and Gemini CLI, with spaces and Unicode in the project path | Every installed helper ran from outside the project using only bundled resources |
| Installer boundaries | Existing installation, forced update, managed-directory symlink and nested-file symlink | Collisions refused, unrelated files preserved, redirected writes refused |
| Distribution | Two ZIP exports and archive inspection | Byte-identical exports, one top-level skill, ten required files, no account credentials or user context |
| Behavioral forward test | One independent evaluator used the actual skill and helper for an AI support-assistant launch decision and an unsupported Inspired chapter request | Both exercises completed in this host with qualified evidence and an explicit source gap |
| Existing integration | Retrieval, Workroom, agent routes and client tests | Existing focused checks remained green |

The final retrieval load run measured a median of 0.864 ms, p95 of 1.508 ms and maximum of 18.167 ms for each paired native-plus-portable local retrieval. The complete 51-test command reported 1,729 ms. These are measurements on this machine under Node v26.0.0. They exclude live models, networks and production traffic and are not production latency estimates.

## Corrections supported by testing

1. A generic question such as “What should we do?” could lose the selected AI-evaluation context in the portable helper. Relevant selected context is now considered when there is no protected named-work or follow-up lookup.
2. Adding unrelated context to “Why?” could suppress the caller-selected conversation topic in the native agent. Explicit follow-ups now preserve the history-derived lookup before context augmentation.
3. The named SPACE paper lookup depended on capitalization. Its acronym reference now handles case changes while retaining source reading limits and the existing astronomy exclusion.
4. Model result validation now requires unique citation IDs from the supplied cards and rejects duplicate floods.

The initial installation assertions also needed to account for macOS resolving `/var` to `/private/var`. That was a test-path assumption, not an installer defect.

## Independent behavioral observations

For the launch exercise, the evaluator recommended continuing a supervised pilot conditionally, compared broad launch, pilot and deferral, and separated a reported synthetic score from production value. It identified review/correction effort as an unknown, proposed actual task evaluation, and preserved the C11 summary's reading scope and limits.

For the Inspired exercise, the helper returned `source_coverage_gap` with empty citation arrays. The evaluator declined to invent a chapter and distinguished a separately inspected Cagan article card from book evidence. It did not contact the original source. The evaluator read the whole short operations reference instead of only the selected sections, a deviation in test execution. No blocking skill defect surfaced in those two exercises.

This is a behavioral sample in this host, not an independently labelled quality benchmark and not proof of the same behavior on another provider.

## Reproduce

```sh
npm run prism:bundle
node --test test/product-sense-agent.test.mjs test/agents-routes.test.mjs test/prism-client.test.mjs test/prism-portability.test.mjs test/prism-stress.test.mjs test/judgement.test.mjs test/workroom.test.mjs
git diff --check
```

The source pack's metadata and content remain version `2026.10.26.2`, reviewed 24 October 2026. Retrieval code changed and the bundled receipt records the updated file hashes. No additional research sources were ingested.

## Verification limits

The tests validate local code, installation layouts, archive integrity and selected behavior. Live Claude Code, Codex, Cursor and Gemini session discovery and generated-answer parity were not executed. The optional helper's minimum supported Node version is 20, while local execution used 26 and CI used 24. The 11 CI skips are not claimed as passing tests. A real browser/transport test and a live Power Chords Codex-adapter run remain unverified in the local environment.

The bundled skill-creator quick validator could not run because its PyYAML dependency is absent. Independent tests checked the simple metadata, skill naming, supporting links and evidence hashes. No provider SDK, model binaries or dependencies were installed to manufacture a host-compatibility claim.

See [host commands](PRISM_HOST_COMMANDS.md) for the exact installation and invocation matrix. Hosts without Agent Skills or file access require explicit attachment of instructions and evidence. No slash command works universally merely because a model can read text.
