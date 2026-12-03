# Codex plugin publication

Publication ID: codex-plugin-suite-2026-12-03

The user approved installation and public distribution on 3 December 2026: “install these two and also publish it on my name in marketplace for people to see and download”. This extends the earlier review-only proposal to public distribution. Both plugins identify Saurabh Misal as author and developer.

## Concrete distribution

- Pencil 0.2.0 and Power Chords 0.1.0 remain separate plugins with separate encrypted workspaces.
- Publish the verified suite at `codex-plugin/` on the `codex-plugins` branch of the public `saurabhmisal/power-chords` repository. The existing public source revision is `2c8b72088f5aaf50f720471a15db9d9ef0857fb2`. Preserve existing application files and prior capability reviews.
- Add a root `.agents/plugins/marketplace.json` named `saurabhmisal` with both plugin entries and update the root README with public installation and download instructions. Keep the bundled `lazo-local` marketplace for local ZIP installation.
- Provide downloadable plugin ZIPs, checksums, verification evidence and a publication manifest. These are initial versions with the limitations below. A public GitHub marketplace is separate from OpenAI's public directory.
- Update the existing Pencil PR #35 with the verified suite only. Preserve unrelated application changes and the daily production desktop application.
- Check OpenAI publishing access and submit only through its supported local MCP submission flow when the account has the required identity verification and organization allowlisting. Publication in the official directory additionally requires OpenAI review and approval.

## Verification and limits

The runtime candidate previously passed 49 tests and a clean isolated Codex installation, both MCP handshakes, every installed-file hash and selected-evidence/result transfer. Recheck the final publisher metadata and public package layout before moving the public branch. Record final file hashes in `review-manifest.json`.

Live provider account authorization, real browser capture, actual host widget rendering and voice remain unverified. Optional specialist dependencies are reported explicitly. Capability guidance does not imply every referenced adapter is installed. No hook trust, provider credentials, personal background job or desktop migration is enabled by installation.

The active-profile CLI install currently fails because the task cannot write Codex configuration. The app automation service also refuses access to the Codex app. Do not bypass either restriction or claim active-profile installation. Supply the concrete local installer for execution outside this restricted session.

OpenAI's submission portal currently requires the user's passkey sign-in. Local MCP public submissions also require an eligible allowlisted organization and a verified publisher identity. These are submission prerequisites, not reasons to label a GitHub upload as an official listing.
