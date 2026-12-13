(() => {
  const masthead = document.querySelector('.blog-masthead');
  if (!masthead) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let previous = -1;

  const update = () => {
    frame = 0;
    const distance = Math.max(0, window.scrollY);
    const progress = reducedMotion.matches ? Number(distance >= 50) : Math.min(distance / 112, 1);
    if (progress === previous) return;
    previous = progress;
    masthead.style.setProperty('--masthead-progress', progress);
    masthead.classList.toggle('is-compact', progress >= .5);
  };

  window.addEventListener('scroll', () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  }, { passive: true });
  reducedMotion.addEventListener('change', update);
  update();
})();
