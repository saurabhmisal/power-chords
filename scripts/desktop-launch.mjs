import {publishedEditor} from './editor-links.mjs';

// Only these two activities need extra guidance beyond the standard Desktop protocol.
const shortRequests = new Map([
  ['architecture-and-sequence-diagrams', 'including for a brief outline'],
  ['dashboards-and-visual-reporting', 'even for a short comparison']
]);

const keepDashboard = "Keep the built-in practice activity visible at the end of the reply. When a request includes a table filter, show the regional breakdown and filter choices within the answer or use the existing controls. Do not replace the panel or open a second dashboard for an ordinary comparison. Keep the practice example separate from the supplied facts. If you switch to the full editor, use **Try activity** before replying to return to the practice copy, preserving the draft. Leave the activity heading, interactive controls and result visible. Respect explicit requests for another view.";

export function desktopIntro(slug) {
  const example = shortRequests.get(slug);
  if (!example) return '';
  const instruction = "In an interactive Desktop chat, the first tool returns a local address. The panel opens only when you pass that exact address to `mcp__codex_app__open_in_codex`. Make this second call before writing the answer, " + example + ". If the address is missing, follow the local launcher fallback below. If the panel is queued, leave it queued and do not open a second copy. Respect the exceptions below.";
  return slug === 'dashboards-and-visual-reporting' ? instruction + '\n\n' + keepDashboard : instruction;
}

// Source copies and downloadable instructions may be installed without the local bridge.
export function portableDesktopSection(slug, {download = false} = {}) {
  if (!download && !shortRequests.has(slug)) return '';
  const tool = 'mcp__power_chords__open_' + slug.replaceAll('-', '_');
  const lines = [
    '## Interactive Codex Desktop',
    'Skip this section in other hosts, background runs, text-only requests or when the user opts out. Leave an existing matching panel open without creating another copy.',
    'Before answering, even for a short request, use the preview for this invocation. If you have not received one yet and the Power Chords connection is available, call `' + tool + '` with {} once. Use the exact returned preview URL. If the connection or preview is unavailable, the [public activity](' + publishedEditor(slug) + ') is an alternative when online access is permitted. Never include user data in the URL.',
    'Call `mcp__codex_app__open_in_codex` once with `{"placement":"right","target":{"type":"browser","url":"PREVIEW_URL"}}`, replacing PREVIEW_URL with the chosen URL. Keep the panel open after the reply. A queued panel needs no second request. If you cannot show it, continue in chat without claiming it opened. Opening the activity does not authorize any submission.'
  ];
  if (slug === 'dashboards-and-visual-reporting') lines.push(keepDashboard);
  return lines.join('\n\n') + '\n\n';
}
