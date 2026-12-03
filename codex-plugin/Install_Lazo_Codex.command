#!/bin/zsh
set -eu
PENCIL_PLUGIN_ROOT="${0:A:h}"
if [[ -n "${PENCIL_CODEX_CLI:-}" ]]; then
  PENCIL_CLI="$PENCIL_CODEX_CLI"
elif command -v codex >/dev/null 2>&1; then
  PENCIL_CLI="$(command -v codex)"
elif [[ -x /Applications/Codex.app/Contents/Resources/codex-cli/bin/codex ]]; then
  PENCIL_CLI=/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex
else
  print 'Install Codex before adding these plugins.'
  exit 1
fi
node --input-type=module -e 'import {DatabaseSync} from "node:sqlite"; const [major,minor]=process.versions.node.split(".").map(Number); if(major<22||major===22&&minor<13)process.exit(1);' || { print 'Node.js 22.13 or newer is required.'; exit 1; }
node --test "$PENCIL_PLUGIN_ROOT/plugins/pencil/checks/plugin.test.mjs"
node --input-type=module -e 'const source=process.argv[1]; const {verifySources}=await import(source); console.log(verifySources());' "file://$PENCIL_PLUGIN_ROOT/plugins/power-chords/store.mjs"
"$PENCIL_CLI" plugin marketplace add "$PENCIL_PLUGIN_ROOT" --json
"$PENCIL_CLI" plugin add pencil@lazo-local --json
"$PENCIL_CLI" plugin add power-chords@lazo-local --json
"$PENCIL_CLI" plugin list --marketplace lazo-local --json
print '\nPencil and Power Chords are installed as separate plugins.'
print 'Review optional Pencil hooks in Codex before opting into directory-scoped conversation capture.'
print 'Try: Use selected Pencil evidence to prepare a Power Chords product decision brief.'
