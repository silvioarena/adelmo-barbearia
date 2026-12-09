(() => {
  const details = document.querySelector('.article-toc details');
  if (!details) return;

  const links = [...details.querySelectorAll('a[href^="#"]')];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
  const mobile = window.matchMedia('(max-width: 800px)');

  const syncMenu = () => { details.open = !mobile.matches; };
  mobile.addEventListener('change', syncMenu);
  syncMenu();

  links.forEach((link) => link.addEventListener('click', () => {
    if (mobile.matches) details.open = false;
  }));

  const markCurrent = () => {
    let current = -1;
    targets.forEach((target, index) => {
      if (target && target.getBoundingClientRect().top <= 150) current = index;
    });
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', markCurrent, { passive: true });
  window.addEventListener('resize', markCurrent);
  markCurrent();
})();
