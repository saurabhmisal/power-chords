import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { appDemo } from '../scripts/app-demo.mjs';
import { samples } from '../scripts/sample-inputs.mjs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const script = read('landing/app-demo.js');
const apps = JSON.parse(read('data/app-demos.json'));
const { capabilities } = JSON.parse(read('data/capability-guides.json'));

test('each catalog entry has a dedicated, silent scenario with matching controls', () => {
  assert.deepEqual(Object.keys(apps).sort(), capabilities.map((c) => c.id).sort());
  assert.deepEqual(Object.keys(samples).sort(), Object.keys(apps).sort());
  assert.equal(new Set(Object.values(apps).map((d) => d.name)).size, capabilities.length);
  for (const skill of capabilities) {
    const app = apps[skill.id],
      html = appDemo(skill, app, 'bot');
    assert.equal(app.slug, skill.slug);
    assert.equal(new Set(app.choices).size, app.results.length);
    assert.equal((html.match(/data-choice="/g) || []).length, app.choices.length);
    assert.equal((html.match(/data-view="/g) || []).length, app.results.length);
    assert.doesNotMatch(html, /<(?:video|audio|iframe|script|form)\b|\b(?:undefined|NaN|autoplay)\b/i);
  }
  assert.doesNotMatch(script, /\b(?:fetch|Audio|AudioContext|XMLHttpRequest|WebSocket|sendBeacon)\b/);
});

// Simulate elapsed time, scroll boundaries and reduced motion without depending on a real clock.
function player(reduce = false, count = 2) {
  const element = () => ({
    hidden: false,
    dataset: {},
    classList: { toggle() {} },
    setAttribute(k, v) {
      this[k] = v;
    },
    addEventListener(name, handle) {
      this[name] = handle;
    },
    firstElementChild: {},
    lastElementChild: {},
  });
  const many = (n) => Array.from({ length: n }, element);
  const choices = many(count),
    views = many(count),
    lines = many(count + 2);
  const root = element(),
    toggle = element(),
    restart = element(),
    sample = element();
  root.querySelectorAll = (s) =>
    ({ '[data-choice]': choices, '[data-view]': views, '[data-line]': lines })[s];
  root.querySelector = (s) =>
    ({ '[data-toggle]': toggle, '[data-restart]': restart, '[data-sample]': sample })[s] || element();
  const document = { ...element(), hidden: false, querySelector: () => root };
  const motion = { ...element(), matches: reduce };
  let observer,
    now = 0,
    timer;
  class IntersectionObserver {
    constructor(callback) {
      observer = callback;
    }
    observe() {}
  }
  runInNewContext(script, {
    document,
    performance: { now: () => now },
    IntersectionObserver,
    window: { IntersectionObserver, matchMedia: () => motion },
    setTimeout(fn, delay) {
      timer = { fn, end: now + delay };
      return timer;
    },
    clearTimeout(handle) {
      if (handle === timer) timer = undefined;
    },
  });
  return {
    root,
    choices,
    toggle,
    restart,
    views,
    sample,
    motion,
    document,
    active: () => lines.findLastIndex((x) => !x.hidden),
    taskVisible: () => !lines[0].hidden,
    visible: (on) => observer([{ isIntersecting: on, intersectionRatio: on ? 1 : 0 }]),
    tick(ms) {
      const end = now + ms;
      while (timer && timer.end <= end) {
        const next = timer;
        timer = undefined;
        now = next.end;
        next.fn();
      }
      now = end;
    },
  };
}
test('scroll, page visibility and pause preserve remaining playback time', () => {
  const p = player();
  assert.equal(p.active(), 2);
  assert(p.taskVisible());
  p.visible(true);
  p.tick(60000);
  assert.equal(p.active(), 2);
  p.visible(false);
  p.restart.click();
  p.tick(9000);
  assert.equal(p.active(), 0);
  p.visible(true);
  p.tick(3000);
  p.toggle.click();
  p.tick(18000);
  assert.equal(p.active(), 0);
  p.toggle.click();
  p.tick(5999);
  assert.equal(p.active(), 0);
  p.tick(2);
  assert.equal(p.active(), 1);
  p.visible(false);
  p.tick(5000);
  assert.equal(p.active(), 1);
  p.visible(true);
  p.document.hidden = true;
  p.document.visibilitychange();
  p.tick(4200);
  assert.equal(p.active(), 1);
  p.document.hidden = false;
  p.document.visibilitychange();
  p.tick(11998);
  assert.equal(p.active(), 1);
  p.tick(2);
  assert.equal(p.active(), 2);
  assert.equal(p.root.dataset.mode, 'finished');
});
test('taking over at any point cancels playback until explicit replay', () => {
  for (const elapsed of [0, 1500, 3400, 7100, 10000]) {
    const p = player(false, 3);
    p.restart.click();
    p.visible(true);
    p.tick(elapsed);
    p.choices[1].click();
    assert.equal(p.choices[2].hidden, false);
    p.visible(false);
    p.tick(15000);
    p.visible(true);
    p.tick(15000);
    assert.equal(p.active(), 3);
    assert.equal(p.views[1].hidden, false);
    p.choices[2].click();
    assert.equal(p.active(), 4);
    assert(p.taskVisible());
    p.restart.click();
    assert.equal(p.active(), 0);
    assert(!p.sample.hidden);
    assert(p.choices[2].hidden);
    assert.equal(p.choices[0]['aria-pressed'], 'true');
  }
});
test('reduced motion starts on a still example and preserves manual results', () => {
  const p = player(true);
  p.visible(true);
  p.tick(9000);
  assert.equal(p.active(), 2);
  p.choices[1].click();
  p.motion.change({ matches: true });
  assert.equal(p.active(), 3);
  p.restart.click();
  p.tick(9001);
  assert.equal(p.active(), 1);
  p.motion.change({ matches: true });
  assert.equal(p.active(), 2);
});
