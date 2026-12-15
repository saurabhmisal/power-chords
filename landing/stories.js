// Leave all icons in place on older browsers and when reduced motion is enabled.
;(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.35});
  document.querySelectorAll('.wf-journey, .skill-art, .spot, .pc-icon, .wf-results li .wf-symbol, .wf-method li .wf-symbol, .wf-family-mark, .wf-file-icon, .pc-sample .wf-symbol, .wf-input-icon, .wf-page .pc-eyebrow .wf-symbol, .wf-related-icon, summary .wf-symbol:first-child, .pc-update-icon svg, #related-heading .wf-symbol').forEach(node => observer.observe(node));
})();
// Replay only on request. Motion preference changes take effect without a reload.
;(() => {
  const scene = document.querySelector('.story-art');
  if (!scene || !window.matchMedia || !scene.getAnimations) return;
  const replay = scene.querySelector('[data-replay]');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function sync() { replay.hidden = preference.matches; }
  sync();
  preference.addEventListener?.('change', sync);
  replay.addEventListener('click', () => {
    if (preference.matches) return;
    for (const animation of scene.getAnimations({subtree:true})) {
      animation.currentTime = 0;
      animation.play();
    }
  });
})();

// Keep small walkthroughs still until they are visible. A stop applies to
// all the GIFs in the same row, independently of the full workflow diagram.
;(() => {
  const groups = document.querySelectorAll('[data-gif-group]');
  if (!groups.length) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const agent = document.querySelector('#pc-platform, [data-workflow-agent]');
  for (const group of groups) {
    const control = group.querySelector('.gif-control');
    const clips = group.querySelectorAll('.setup-gif');
    const visible = new Set();
    let paused = motion.matches;
    function render() {
      const project = agent && !['other','chat'].includes(agent.value);
      for (const clip of clips) {
        const scene = project && clip.dataset.project ? clip.dataset.project : clip.dataset.scene;
        const src = scene + (!paused && visible.has(clip) ? '.gif' : '.png');
        if (clip.getAttribute('src') !== src) clip.src = src;
      }
      control.classList.toggle('is-paused', paused);
      const label = clips.length === 1 ? 'GIF' : 'GIFs';
      control.textContent = (paused ? 'Play ' : 'Pause ') + label;
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        render();
      });
      clips.forEach(clip => observer.observe(clip));
    } else clips.forEach(clip => visible.add(clip));
    control.hidden = false;
    control.addEventListener('click', () => { paused = !paused; render(); });
    agent?.addEventListener('change', render);
    motion.addEventListener?.('change', () => { if (motion.matches) { paused = true; render(); } });
    render();
  }
})();
