# Power Chords release instructions

The user requires a concrete preview and explicit approval before publication.

- Prepare changes, local previews, tests and a publication proposal first.
- Do not push any branch, create public review artifacts, publish a release, or deploy a website without approval of that exact proposal.
- Weekly Saturday refreshes produce unpublished drafts. Previous approvals do not authorize future refreshes.
- Preserve stable capability IDs and install slugs when changing public names.
- Keep third-party attribution and licenses in technical notices. Power Chords branding does not transfer ownership of third-party code.
- Exclude sources without a coherent input-to-output delivery path under `data/source-policy.json`. Never infer that a source reference is an installed or tested adapter.
- Capability GIFs are illustrative walkthroughs unless they are recordings of real verified execution. Respect reduced motion and include a static workflow diagram.
- Decorative animation must never have visible Play, Pause or Replay controls. Use static workflow diagrams by default. Any decorative motion must be brief, settle automatically and honor reduced motion. Do not reintroduce automatic looping GIFs or playback buttons. This is the owner’s standing interface rule.

## Writing quality

For prose generation, review and editing, load `workflows/no-ai-slop/editorial-policy.md` and apply only the relevant rules. Preserve the requested operation and leave effective writing unchanged. The portable workflow is `workflows/no-ai-slop/SKILL.md`. Existing publication approval requirements still apply.

## Weekly capability notes

Append a dated review to data/capability-updates.json for every stable capability ID. Explain the change from the last published version in one short sentence. Label instruction-only changes and no-change reviews honestly. Preserve earlier dated reviews and do not imply that an unpublished review was deployed. The build must validate dates, known IDs, coverage and note length.
