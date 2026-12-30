# Power Chords first-visit clarity

Local branch: `feat/power-chords-first-visit-clarity`, based on `bdd160a` from GitHub main.

Preview: http://127.0.0.1:4195/

## Result

The homepage now explains what Power Chords is before asking the reader to choose an activity. It defines a skill as step-by-step instructions for an AI app, shows a familiar shop-feedback example and offers three clear entry paths. A task chooser recommends one of four skills, explains what information to bring and links to that skill's real graphical example and usage guide.

Prism's published learning homepage supplied the reference for the benefit-first explanation, clear starting choices, consistent spacing and readable cards. Its learning document is unchanged.

The library explains the difference between a prepared browser exercise and using a skill in an AI app. Card actions now say Try example, Read guide and Get skill. Mobile descriptions span the card width beside a smaller illustration. Shared skill-page guidance and navigation use the same terminology. All 55 graphical activities and existing download destinations remain available.

The site uses white paper, near-black text and orange marks, with the existing Work Sans font. The hero's worked example has a black notebook edge; cards use square corners, thin rules and restrained orange highlights. The green/sage surfaces and light/dark experiment have been removed. There are no appearance controls or preference scripts, so a previous dark-mode choice cannot recolour the page.

The styling covers the homepage, library, shared skill guides and public browser editor. Prism's standalone learning document and workbook retain their own appearance. There are no decorative animation controls or paid-help promotions. The business-help contact uses connect@lazo.tools in the production build.

Current previews are saved beside this checkout in `power-chords-clarity-preview/notebook-desktop.jpg`, `notebook-mobile.jpg` and `notebook-mobile-cards.jpg`. Earlier light/dark images are historical drafts.

## Verification

- Built with Node 24.24.0.
- 22 relevant automated tests passed with zero failures and zero skips after restoring the notebook style.
- Appearance tests cover CSS-only asset generation, removal of obsolete preference scripts, no mode controls, nested asset paths and text contrast of at least 4.5:1 on the notebook surfaces and actions.
- No deprecation or experimental warnings appeared in those test logs.
- Desktop and 390px/320px mobile homepage layouts checked in the browser without horizontal overflow or clipped text.
- Guided choices update the recommendation, input requirements and destination links. The primary starting-point button reaches the chooser directly.
- Followed the customer-feedback recommendation into its working graphical exercise. Filtering Timing and adding the midnight interview changed the matching count from one to two.
- Library search showed the empty state, recovered with Reset, and returned one skill for Customer Discovery Compass on mobile.
- Source and generated Prism learning pages remain unchanged from the base revision.
- `git diff --check` passed.

The restored notebook preview was checked at 1280px, 390px and 320px. The previously reported card stays readable with keyboard focus, the library has no horizontal overflow at 320px, and the customer-feedback exercise still updates from one Timing quote to two after adding the midnight interview. An embedded-frame click failed through browser automation; the equivalent full-editor interaction succeeded.

These are functional and design checks, not a study with first-time AI users. The existing complete GUI suite was not rerun as part of this presentation change.

## Approved publication

Publish the homepage, library, shared guide wording, navigation, fixed notebook palette, generated assets and the dated presentation-only review notes from this branch. Skill IDs, install slugs, underlying instructions and activity behavior are preserved.

The owner explicitly approved pushing this restored notebook design to GitHub and deploying Power Chords to production on 30 December 2026, after reviewing the local preview. Publication and live desktop/mobile verification are authorized for this scope. Follow the existing manually approved GitHub Pages workflow; preserve all other product sites.
