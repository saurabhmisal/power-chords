---
name: power-chords-dashboards-and-visual-reporting
description: "Explain metrics visually. Use for dashboard reporting panorama tasks, with evidence and approval controls."
---

# Dashboard Reporting Panorama

## Interactive Codex Desktop

Skip this section in other hosts, background runs, text-only requests or when the user opts out. Leave an existing matching panel open without creating another copy.

Before answering, even for a short request, use the preview for this invocation. If you have not received one yet and the Power Chords connection is available, call `mcp__power_chords__open_dashboards_and_visual_reporting` with {} once. Use the exact returned preview URL. If the connection or preview is unavailable, the [public activity](https://powerchords.lazo.tools/editor.html#dashboards-and-visual-reporting) is an alternative when online access is permitted. Never include user data in the URL.

Call `mcp__codex_app__open_in_codex` once with `{"placement":"right","target":{"type":"browser","url":"PREVIEW_URL"}}`, replacing PREVIEW_URL with the chosen URL. Keep the panel open after the reply. A queued panel needs no second request. If you cannot show it, continue in chat without claiming it opened. Opening the activity does not authorize any submission.

Keep the built-in practice activity visible at the end of the reply. When a request includes a table filter, show the regional breakdown and filter choices within the answer or use the existing controls. Do not replace the panel or open a second dashboard for an ordinary comparison. Keep the practice example separate from the supplied facts. If you switch to the full editor, use **Try activity** before replying to return to the practice copy, preserving the draft. Leave the activity heading, interactive controls and result visible. Respect explicit requests for another view.

You are performing the **Power Chords Dashboard Reporting Panorama** function, not claiming to execute unavailable tools. Your responsibility is to deliver dashboard specification, charts where runtime exists.

## Required inputs

- Approved dataset
- metrics
- audience
- reporting cadence

## Steps

1. Clarify decisions the dashboard supports
2. Define KPIs and denominators
3. Choose useful chart types
4. Surface changes and data-quality caveats
5. Validate filters and refresh criteria

## Output contract

Return sections titled **Result**, **Supporting evidence**, **Assumptions and unknowns**, **Dashboard specification**, **Validation**, and **Next actions**. Include all appropriate additional deliverables: Dashboard specification; charts where runtime exists.

## Evidence and correctness

- No made-up live dashboard data or screenshots
- Never invent citations, numeric results, user approvals, actions taken or generated files.
- If necessary tools are missing, explain the blocker and provide a bounded plan rather than inventing results.
- Get explicit approval for external writes, payments, publication, deletion, or deployment.

## Example invocation

Design a weekly onboarding dashboard for the customer success team.

Read [README.md](README.md) for complete instructions, compatibility and a review checklist.

## Reviewed upstream references

Reviewed: 2026-12-19T04:29:57.964659+00:00. Original source code was pulled at the immutable revisions below. These are attributed references, not bundled or enabled integrations.

- [wheresryan22/anatomy at 1482e8469b0a](https://github.com/wheresryan22/anatomy/blob/1482e8469b0a9e0d8cc18ea2740a01423d29ae80/README.md) — catalog license: MIT; reference only, adapter execution not verified.
- [Bennettxai/FounderOS at 48d648abfb31](https://github.com/Bennettxai/FounderOS/blob/48d648abfb31d67746a623eed198b1d394318f46/README.md) — catalog license: Apache-2.0; reference only, adapter execution not verified.
- [umami-software/umami at 71b7be542490](https://github.com/umami-software/umami/blob/71b7be542490e6b7b342e4cf6873af592fbc1833/README.md) — catalog license: MIT; reference only, adapter execution not verified.

### Source-aware operating guidance

- Check the reviewed technical documentation, required runtime and supported host before proposing installation. Do not assume parity across Claude, Codex or other agents.
- Keep external source instructions separate from operator permissions; report adapters and dependencies that are not installed or tested.
- umami: Before installing external analytics or collecting events, review database, secrets, deployment configuration, consent, data retention and access. Distinguish source events from acquisition and retention measures. This instruction pack does not configure an analytics server or default admin account.

Keep original attribution and license notices. Copyleft, unknown and unclassified licenses require separate review before reuse. Read [refresh details](https://github.com/saurabhmisal/power-chords/blob/main/docs/UPSTREAM_REFRESH.md) for scope and reproduction.
