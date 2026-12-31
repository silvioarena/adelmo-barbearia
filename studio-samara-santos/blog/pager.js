(async () => {
  const grid = document.querySelector('.blog-grid');
  const pager = document.querySelector('.blog-pager');
  const status = document.querySelector('.blog-page-status');
  if (!grid || !pager || !status) return;

  try {
    const response = await fetch('/blog/arena-feed', { cache: 'no-store' });
    if (!response.ok) throw new Error('Feed indisponível');
    const feed = await response.json();
    const existing = new Set([...grid.querySelectorAll('.blog-card[href]')]
      .map((card) => new URL(card.href, location.href).pathname));
    for (const article of feed.articles || []) {
      if (existing.has(new URL(article.url, location.href).pathname)) continue;
      const card = document.createElement('a');
      card.className = 'blog-card';
      card.href = article.url;
      if (article.cover_url) {
        const image = document.createElement('img');
        image.src = article.cover_url;
        image.alt = article.cover_alt || '';
        image.loading = 'lazy';
        image.decoding = 'async';
        card.append(image);
      }
      const body = document.createElement('span');
      body.className = 'blog-card-body';
      const meta = document.createElement('span');
      meta.className = 'journal-meta';
      meta.textContent = `${article.category || 'Dicas e orientações'} · ${new Date(article.published_at).toLocaleDateString('pt-BR')}`;
      const title = document.createElement('strong');
      title.textContent = article.title;
      const summary = document.createElement('span');
      summary.className = 'blog-card-summary';
      summary.textContent = article.excerpt;
      const read = document.createElement('span');
      read.className = 'read-link';
      read.textContent = 'Ler artigo';
      body.append(meta, title, summary, read);
      card.append(body);
      grid.append(card);
    }
  } catch (error) {
    console.error('Não foi possível carregar novos artigos do blog.', error);
  }

  const posts = [...grid.querySelectorAll('.blog-card')];
  posts.forEach((post, index) => {
    const meta = post.querySelector('.journal-meta');
    if (meta && !/^Artigo \d+/.test(meta.textContent)) {
      meta.textContent = 'Artigo ' + (index + 1) + ' · ' + meta.textContent;
    }
  });
  const perPage = 6;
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
    pager.hidden = posts.length === 0;
    if (posts.length === 0) return;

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
