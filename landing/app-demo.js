// Each skill ships only its own prepared views. No model, network or account required.
(() => {
  const root = document.querySelector('[data-app]');
  if (!root) return;
  const one = (s) => root.querySelector(s);
  const all = (s) => Array.from(root.querySelectorAll(s));
  const toggle = one('[data-toggle]');
  const choices = all('[data-choice]');
  const lines = all('[data-line]');
  const views = all('[data-view]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false,
    timer,
    phase = 2,
    mode = 'finished';
  const durations = [9000, 12000];
  let remaining = durations[0],
    started = 0;

  function stop() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
  }

  function sync() {
    const running = mode === 'auto' && visible && !document.hidden;
    root.classList.toggle('sd-running', running);
    if (!running) {
      stop();
      return;
    }
    if (timer !== undefined) return;
    started = performance.now();
    timer = setTimeout(() => {
      timer = undefined;
      if (mode !== 'auto') return;
      phase++;
      if (phase === 2) mode = 'finished';
      remaining = durations[phase] || 0;
      render(0);
    }, remaining);
  }

  function render(selected) {
    root.dataset.phase = String(phase);
    root.dataset.mode = mode;
    lines.forEach((line, i) => (line.hidden = i !== 0 && i !== phase + selected));
    one('[data-sample]').hidden = phase !== 0;
    views.forEach((view, i) => (view.hidden = phase === 0 || i !== selected));
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(selected === i));
      if (i > 1) button.hidden = selected === 0;
    });
    const pause = mode === 'auto';
    if (phase === 2 && document.activeElement === toggle)
      one('[data-restart]').focus({ preventScroll: true });
    toggle.hidden = phase === 2;
    toggle.lastElementChild.textContent = pause ? 'Pause' : 'Resume';
    toggle.firstElementChild.className = 'wf-symbol wf-icon-' + (pause ? 'pause' : 'play');
    sync();
  }

  function choose(index,manual=true) {
    if(manual)try{window.lazoAnalytics?.trackEvent?.('example_changed',{product:'power-chords'});}catch{}
    stop();
    mode = 'manual';
    phase = 2;
    render(index);
  }
  choices.forEach((button, index) => button.addEventListener('click', () => choose(index)));
  toggle.addEventListener('click', () => {
    if (phase === 2) return;
    mode = mode === 'auto' ? 'paused' : 'auto';
    render(0);
  });
  one('[data-restart]').addEventListener('click', () => {
    stop();
    phase = 0;
    remaining = durations[0];
    mode = 'auto';
    render(0);
  });
  one('.sd-actions').hidden = false;
  const invite = one('[data-invite]');
  if (invite) invite.hidden = false;
  one('.sd-playback').hidden = false;
  reduced.addEventListener?.('change', (event) => {
    if (event.matches && phase !== 2) choose(0,false);
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: [0, 0.35] },
    ).observe(root);
  } else visible = true;
  render(0);
})();
