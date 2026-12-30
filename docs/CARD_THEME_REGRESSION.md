# Result

Historical theme-defect record: the owner subsequently replaced the light/dark experiment with one white, orange and black notebook palette. Current review: `FIRST_VISIT_CLARITY.md`.

Corrected the unreadable homepage card shown in the owner's screenshot. The card and action area now retain theme-appropriate backgrounds during hover and keyboard focus.

# Supporting evidence

Reviewed local branch `feat/power-chords-first-visit-clarity`, based on `bdd160a`, with the existing unpublished clarity and appearance changes. Reproduced before editing in the local preview: in dark mode, focusing a link in the PRD Blueprint card produced background `rgb(255, 250, 244)` with description text `rgb(176, 189, 176)`. After the fix, the focused background is `rgb(53, 45, 34)` with the same readable description colour.

# Assumptions and unknowns

This report covers the local preview at http://127.0.0.1:4195/. No production changes or participant testing occurred.

# Bug triage report

An older `stories.css` hover/focus rule had greater specificity than the appearance rule. Its hardcoded cream background overrode the dark card surface. A separate translucent cream action background in `brand-theme.css` also carried over from the light-only design.

Reproduction: select dark mode, move onto a homepage skill card or tab into one of its links. Before correction, the whole card becomes cream while its text retains dark-theme colours.

The legacy rules now use shared palette tokens. Appearance CSS explicitly covers the card's hover/focus state, uses an opaque theme surface for actions, and lets the example icon inherit the button's active text colour. Existing routes, card copy and activity behavior are unchanged. To roll back only this correction, revert the card-state/action-background changes in `landing/stories.css`, `landing/brand-theme.css`, and `landing/appearance.css`, and rebuild the site; preserve the other unpublished work.

# Validation

- Built the site with Node 24; 12 affected appearance, first-visit, landing and library tests passed, with zero failures and skips.
- Extended palette contrast checks to card surfaces and active-card tints in both modes.
- Verified desktop hover and keyboard focus, and mobile keyboard focus at 390px, in both themes.
- Rendered contrast checks across all six homepage cards covered 36 text/link elements per mode and viewport. Lowest observed ratio: 5.10:1 light, 6.93:1 dark, above 4.5:1. No horizontal overflow.
- Verified the library's initial 12 visible cards: 72 text/link checks per theme; lowest observed ratio 5.69:1 light and 7.86:1 dark, with no failures or horizontal overflow.
- Saved desktop and mobile screenshots in the adjacent `power-chords-clarity-preview` directory, named `cards-{desktop,mobile}-{light,dark}.jpg`.
- Restored the browser viewport after checking. `git diff --check` passed.

# Next actions

The corrected preview is available locally. Nothing was pushed or deployed.
