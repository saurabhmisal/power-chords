import { samples } from './sample-inputs.mjs';
import { appScreen, sampleScreen, escape } from './app-screens.mjs';
import { symbol } from './workflow-experience.mjs';

// Original cable character. The face and hands animate independently.
const guide = `<svg class="sd-guide" aria-hidden="true" viewBox="0 0 150 117" width="150" height="117" fill="none" stroke="#090908" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <path d="M65 30Q55 1 79 11Q92 16 85 26"/><circle cx="66" cy="9" r="6" fill="#fd5904"/>
 <path d="M46 78Q31 82 30 94Q30 102 43 103M104 78Q112 93 127 75"/>
 <rect x="45" y="72" width="60" height="35" rx="15" fill="#fd5904"/>
 <path d="M68 90h14m-7-7v14" stroke-width="4"/>
 <path d="M61 107v4H46M88 107v4h14" stroke-width="6"/>
 <g class="sd-face">
 <rect x="21" y="42" width="106" height="25" rx="9" fill="#fd5904"/>
 <rect x="28" y="23" width="92" height="58" rx="23" fill="#fffaf2"/>
 <rect x="35" y="31" width="78" height="42" rx="17" fill="#090908"/>
 <g class="sd-eyes" fill="#fffaf2" stroke="none"><rect x="52" y="42" width="9" height="15" rx="5"/><rect x="87" y="42" width="9" height="15" rx="5"/></g>
 <path d="M68 60q6 6 12 0" stroke="#fd5904"/>
 </g>
 <circle cx="32" cy="96" r="8" fill="#fffaf2"/>
 <g class="sd-hand"><path d="M122 80q-6-3-5-10t6-1l2-9q2-6 6-2l-1 8q11-2 8 7t-16 7Z" fill="#fffaf2"/>
 <path d="M132 45l3-8m4 15 7-3" stroke="#fd5904"/></g>
</svg>`;

export function appDemo(c, app, icon) {
  const { name, work, results, choices } = app;
  const task = c.id === '45' ? 'Write an email and a WhatsApp message for my flower shop. Orders by 2 pm arrive today.' : app.task;
  if (app.slug !== c.slug || choices.length !== results.length || choices.length < 2)
    throw Error('Invalid app demo for ' + c.id);
  const labels = ['The task', 'In progress', 'The result'];
  return `<section class="sd" id="comparison" aria-labelledby="demo-name" data-app="${c.id}" data-phase="2">
    <div class="sd-host">
      <div class="sd-kicker">${symbol('play')} Interactive demo</div>
      <div class="sd-profile">${guide}<div><strong>Power Chords</strong><span>Sample conversation</span></div></div>
      <div class="sd-script" aria-live="polite" aria-atomic="true">
        ${[task, work, ...results].map((text, i) => `<div data-line="${i}" ${i === 2 || i === 0 ? '' : 'hidden'}><span>${labels[Math.min(2, i)]}</span><p>${escape(text)}</p></div>`).join('')}
      </div>
      <p class="sd-invite" data-invite hidden>Switch between “${escape(choices[0])}” and “${escape(choices[1])}” to compare results.</p>
      <div class="sd-playback" hidden>
        <div class="sd-progress" aria-hidden="true"><i></i><i></i><i></i></div>
        <button type="button" data-toggle>${symbol('pause')}<span>Pause</span></button>
        <button type="button" data-restart><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10a8 8 0 1 1 1 7M4 4v7h7"/></svg>Replay</button>
      </div>
    </div>
    <div class="sd-stage">
      <div class="sd-window">
        <div class="sd-toolbar"><div class="sd-logo">${symbol(icon)}</div><div><h2 id="demo-name">${escape(name)}</h2><small>${escape(app.app)}</small></div><span>Simulation</span></div>
        <div class="sd-frames"><div data-sample hidden>${sampleScreen(samples[c.id])}</div>${choices.map((_, i) => `<div data-view="${i}" ${i ? 'hidden' : ''}>${appScreen(c.id, i)}</div>`).join('')}</div>
        <div class="sd-actions" hidden><span>Try it</span><div role="group" aria-label="Change the ${escape(name)} example">${choices.map((s, i) => `<button type="button" data-choice="${i}" aria-pressed="${!i}" ${i > 1 ? 'hidden' : ''}>${escape(s)}</button>`).join('')}</div></div>
        <noscript><p>Enable JavaScript to change the sample.</p></noscript>
      </div>
    </div>
  </section>`;
}
