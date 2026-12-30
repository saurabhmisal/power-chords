# Lazo design principles

## Power Chords direction · 30 December 2026

The owner restored the white, orange and black notebook style for Power Chords. Use white pages and cards, near-black reading text and rules, and orange accents and actions. Keep the current readable Work Sans typography, simple illustrations and clear first-visit explanations. Use square paper edges and restrained borders. Remove light/dark controls and automatic system-theme selection from this website. This product-specific direction replaces the earlier experimental charcoal/sage palettes; it does not change Prism’s standalone learning document or workbook.

## Website direction for 14 December 2026

These web rules replace earlier color, type and personal artwork guidance below. Retain the site structure, product logos and screenshots. Keep the original portrait outside the published files and sharing metadata.

- Set page backgrounds in cream `#FCF4E9` and copy in near-black `#090908`. Use orange `#FD5904` for marks and the slanted headline highlight. Reserve white on orange for large bold display type. Use `#A83600` for small accent text on cream.
- Use self-hosted Oswald 700 for headings and JetBrains Mono for text, navigation and controls. Keep sentences in mixed case. Keep both SIL licenses with the fonts.
- Center landing headlines and set one phrase in a slanted band. Leave task screens, instructions, forms and legal copy left aligned. Keep focus states clear and respect reduced motion.
- Build the common files with `npm run build:family` in lazo-tools. Copy both stylesheets, the WOFF2 files and the font licenses together.

## Previous design notes

Approved direction — 7 November 2026. Apply this standard to every Lazo landing page, supporting page, browser workspace and future app screen. Product personality comes from content, composition and illustration, with one shared visual language.

## One family, purposeful surfaces

| Product | Application |
| --- | --- |
| Lazo | Navy wordmark and navigation, generous ivory/neutral space, restrained green primary actions. |
| Pencil | Ivory writing canvas, navy reading text, green actions. Keep notes, sources and writing prominent. |
| Retired URLs | Redirect immediately to Pencil; publish no retirement landing pages. |
| Power Chords | Prominent existing PC loop mark, navy and ivory interface, green selected and interactive details. Keep identity in typography and composition. |
| Shared account pages | Calm ivory and navy, readable forms and the same green actions. |

## Palette

- Navy `#172b4d`: words, navigation and structured content on light surfaces.
- Ivory `#f7f5ee`: quiet canvas; panel white `#fffef9`.
- Green `#267057`: primary actions on light surfaces; hover `#1c5844`.
- Deep ink `#17201f`: dark utility surfaces; dark panels `#202d2a`.
- Mint `#9bd7b5`: actions on dark surfaces, paired with deep ink text.
- Supporting text `#526171` on light surfaces, `#bdc9c2` on dark surfaces.
- Decorative icon colours may vary inside illustrations. Status and meaning must also be conveyed in words/icons, not colour alone.

Use semantic variables in `brand-theme.css` / `family-theme.css`. Never recolour every surface by copying hardcoded colours between products. Do not change established character likeness or redraw a logo as an approximation.

## Typography

Use self-hosted Commissioner throughout the interface: regular 400 body, medium 500–550 headings and semibold 600 controls. Avoid synthetic styles and decorative heading italics. Self-hosted Kalam is restricted to illustration annotations; code retains a system monospace face. Both font licenses are retained.

Body text 16–18px, line height 1.6–1.7; secondary descriptions 14–16px. Form fields at least 16px to avoid mobile input zoom. Main reading columns usually 60–72 characters. Headings use fluid sizes and natural wrapping. Never shrink essential instructions to make a composition fit.

## Layout and accessibility

- Design from 320px upward; verify 320, 390, 768, 1280 and 1920px. No horizontal page overflow. Long technical strings wrap or scroll inside their own containers.
- Let grids reflow and text grow. Use stable image/canvas aspect ratios, explicit image dimensions, comfortable gutters and restrained section spacing.
- Primary control targets at least 44×44px with visible keyboard focus. Preserve native labels, semantic headings and keyboard behaviour.
- Normal reading text should achieve at least 4.5:1 contrast; essential boundaries/focus at least 3:1. Test actual pairings, not just swatches.
- Avoid broad button/style overrides that turn quiet navigation and disclosure controls into primary calls to action.

## Character and motion

Keep the existing face, longer messy hair, glasses, baggy green shirt, gold left-ear earring and ring, yellow-strap Apple Watch, white shoes with black tick. Keep one silhouette per frame, consistent proportions and a desk behind the character. Devices and outcomes remain legible.

Use gentle motion, a stable camera and a clear thinking-to-progress story. No rapid pose-cell jumps, shaking, flashing or layered ghost characters. Reserve animation space to avoid layout shifts. Pause offscreen/when hidden, preserve manual pause, provide replay where appropriate, and show a useful still for reduced-motion users. Scale canvas backing resolution to display size and cap the live drawing rate; do not autoplay the heavyweight GIF download as the page renderer.

Illustrations are concepts, not recordings of released capabilities. Preserve those labels and all existing signup/download/consent boundaries.

## Release discipline

Review shared page templates and representative detailed pages, dialogs, forms, menus and workspace states on phones, tablets and desktop. Capture before/after evidence. Publish only after relevant tests and builds pass. A website theme update does not imply that existing downloadable native installers have been rebuilt; carry this standard into their next reviewed release.

## Shared source and reuse

The Lazo website repository owns `src/brand-type.css` and `src/family-theme.css`. Run `npm run build:family` to export the shared styles, reading font/license, aggregate analytics script and this guide. All product sites use these same exported files. Retired product routes may redirect to a maintained product without retaining their own branding. Do not independently invent another palette or font in a product site.

## Lazo identity and legal links

Use the former Pencil loop mark, preserved exactly in `brand/lazo.svg`, for Lazo navigation, the account service and supporting pages. Pencil uses the distinct pencil symbol in `brand/pencil.svg`. Both marks use a white symbol on a charcoal rounded square. Generate all Lazo favicons and both shared logo files with `build:brand`; use the Pencil mark for Pencil favicons. Preserve the existing Power Chords PC loop mark. Public footers link to the canonical Terms & Conditions and Privacy pages. Website analytics uses shared, consent-based GA4 tagging for canonical page views, UI/CTA clicks and safe campaign labels; owner/test exclusions remain. The separate anonymous daily counter is supplementary.

## Homepage and product stories

Keep “You, but amplified!” as the only Lazo tagline. Explain each tool through its job: Pencil keeps notes, sources and work connected; Power Chords gives an AI agent practical ways to research, draft and build. Address people with ideas and work to carry forward, across roles.

The homepage has three main sections and fewer than 250 main-page words. Put product choice early, use one concrete example, and explain shared access once. Show each tool’s role and the user-directed handoff. Product screenshots must identify the release or browser edition they show. Keep unreleased features separate from downloadable release claims.

Use the existing character artwork. Outcome labels stay readable during animation; motion supports comprehension. Product pages share the same font and colour tokens, with page-specific layout rules kept outside those tokens.

## Website composition refinement · 22 November 2026

Prepared for review. Retain Commissioner and the approved palette. Use medium headings, regular body text and generous line spacing. Align family header marks at 36px and keep a 1200px reading frame on wide screens.

Give the Lazo character a full 800×600 display on desktop. Reflow input and output labels below it on narrow screens. Preserve the complete 4:3 scene, stable geometry and the existing motion safeguards. Product links should be easy to find without oversized cards competing with the lead message.

The Power Chords cover uses a 1600×572 frame for the poster, canvas and responsive layout. Use contain and no height cap. Workflow diagrams span the content width, with a full-size diagram link for small screens. Keep their illustrated-workflow label.

Lead Pencil with its actual workspace. Preserve screenshots and demo behaviour. Keep unsigned-preview notices visible near download actions and place the detailed installation steps in a labelled disclosure.
