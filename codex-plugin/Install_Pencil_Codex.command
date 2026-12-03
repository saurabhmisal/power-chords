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
  print 'Install Codex before adding the Pencil plugin.'
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  print 'Node.js 22.13 or newer is required. No package installation was attempted.'
  exit 1
fi
node --input-type=module -e 'import {DatabaseSync} from "node:sqlite"; const [major,minor]=process.versions.node.split(".").map(Number); if(major<22||major===22&&minor<13)process.exit(1);' || { print 'Use Node.js 22.13 or newer.'; exit 1; }
node --test "$PENCIL_PLUGIN_ROOT/plugins/pencil/checks/plugin.test.mjs"
"$PENCIL_CLI" plugin marketplace add "$PENCIL_PLUGIN_ROOT" --json
"$PENCIL_CLI" plugin add pencil@lazo-local --json
"$PENCIL_CLI" plugin list --marketplace lazo-local --json
print '\nPencil is installed. Open a local Codex conversation and enable Pencil.'
print 'Try: Show my Pencil daily brief and open tasks.'
print 'Your desktop app and workspace have not been changed.'
