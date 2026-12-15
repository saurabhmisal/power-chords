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
  document.querySelectorAll('.skill-art, .spot, .pc-icon, .wf-results li .wf-symbol, .wf-method li .wf-symbol, .wf-family-mark, .wf-file-icon, .wf-start .wf-symbol, .wf-byline .wf-symbol, .pc-sample .wf-symbol, .wf-input-icon, .wf-page .pc-eyebrow .wf-symbol, .wf-related-icon, summary .wf-symbol:first-child, .pc-update-icon svg, #related-heading .wf-symbol').forEach(node => observer.observe(node));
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
