(() => {
  const grid = document.querySelector('.blog-grid');
  const pager = document.querySelector('.blog-pager');
  const status = document.querySelector('.blog-page-status');
  if (!grid || !pager || !status) return;

  const posts = [...grid.querySelectorAll('.blog-card')];
  const perPage = 3;
  const pages = Math.ceil(posts.length / perPage);

  function pageFromUrl() {
    const raw = new URL(location.href).searchParams.get('pagina');
    const number = Number(raw);
    return raw && Number.isSafeInteger(number) && number > 0
      ? Math.min(number, Math.max(pages, 1))
      : 1;
  }

  function urlFor(page) {
    const url = new URL(location.href);
    if (page === 1) url.searchParams.delete('pagina');
    else url.searchParams.set('pagina', String(page));
    url.hash = '';
    return url.href;
  }

  function render(page) {
    posts.forEach((post, index) => {
      post.hidden = index < (page - 1) * perPage || index >= page * perPage;
    });

    const first = (page - 1) * perPage + 1;
    const last = Math.min(page * perPage, posts.length);
    status.textContent = posts.length
      ? `Artigos ${first} a ${last} de ${posts.length} · Página ${page} de ${pages}`
      : 'Nenhum artigo disponível';

    pager.replaceChildren();
    pager.hidden = pages <= 1;
    if (pages <= 1) return;

    function add(label, target, accessibleLabel) {
      const link = document.createElement('a');
      link.href = urlFor(target);
      link.dataset.page = String(target);
      link.textContent = label;
      link.setAttribute('aria-label', accessibleLabel);
      if (target === page && label === String(page)) link.setAttribute('aria-current', 'page');
      pager.append(link);
    }

    if (page > 1) add('Anterior', page - 1, 'Página anterior');
    for (let number = 1; number <= pages; number++) {
      add(String(number), number, `Página ${number}`);
    }
    if (page < pages) add('Próxima', page + 1, 'Próxima página');
  }

  pager.addEventListener('click', event => {
    const link = event.target.closest('a[data-page]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const page = Number(link.dataset.page);
    if (page === pageFromUrl()) return;
    history.pushState(null, '', urlFor(page));
    render(page);
    pager.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    grid.scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  window.addEventListener('popstate', () => render(pageFromUrl()));
  render(pageFromUrl());
})();
