(() => {
  const grid = document.querySelector('.post-list, .blog-grid');
  if (!grid) return;

  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const layout = document.createElement('div');
  layout.className = 'finder-layout';
  grid.before(layout);

  const sidebar = document.createElement('aside');
  sidebar.className = 'finder-sidebar';
  sidebar.setAttribute('aria-label', 'Busca e assuntos');
  sidebar.innerHTML = '<form class="finder-search" role="search"><label for="finder-query">Buscar artigos</label><input id="finder-query" type="search" placeholder="Serviço ou assunto"><button type="submit">Buscar</button></form><section class="finder-topics" aria-label="Assuntos"><h2>Assuntos</h2><div class="finder-options"></div></section>';

  const content = document.createElement('div');
  content.className = 'finder-content';
  layout.append(sidebar, content);

  const topLine = document.createElement('div');
  topLine.className = 'finder-topline';
  const topSummary = document.createElement('p');
  topSummary.className = 'finder-summary';
  const topPages = document.createElement('nav');
  topPages.className = 'finder-pages';
  topPages.setAttribute('aria-label', 'Páginas dos artigos, acima da lista');
  topLine.append(topSummary, topPages);
  content.append(topLine, grid);

  const footer = document.createElement('div');
  footer.className = 'finder-results';
  const status = document.createElement('p');
  status.className = 'finder-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const bottomPages = document.createElement('nav');
  bottomPages.className = 'finder-pages';
  bottomPages.setAttribute('aria-label', 'Páginas dos artigos, abaixo da lista');
  footer.append(status, bottomPages);
  content.append(footer);

  const input = sidebar.querySelector('input');
  const options = sidebar.querySelector('.finder-options');
  let cards = [];
  let entries = [];
  let category = '';
  let page = 1;
  let loading = true;

  function readUrl() {
    const params = new URL(location.href).searchParams;
    input.value = params.get('busca') || '';
    category = params.get('assunto') || '';
    const requested = Number(params.get('pagina'));
    page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  }

  function urlFor(number) {
    const url = new URL(location.href);
    for (const [key, value] of [
      ['busca', input.value.trim()],
      ['assunto', category],
      ['pagina', number > 1 ? String(number) : '']
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = '';
    return url.href;
  }

  function addPageLinks(target, totalPages, activePage, matchCount) {
    target.replaceChildren();
    target.hidden = matchCount === 0;
    if (matchCount === 0) return;

    const add = (label, number, accessibleLabel) => {
      const link = document.createElement('a');
      link.href = urlFor(number);
      link.textContent = label;
      link.setAttribute('aria-label', accessibleLabel);
      if (label === String(activePage) && number === activePage) {
        link.setAttribute('aria-current', 'page');
      }
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (page === number) return;
        page = number;
        history.pushState(null, '', urlFor(number));
        render();
        topPages.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
        topLine.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
      target.append(link);
    };

    if (activePage > 1) add('Anterior', activePage - 1, 'Página anterior');
    for (let number = 1; number <= totalPages; number++) {
      add(String(number), number, 'Página ' + number);
    }
    if (activePage < totalPages) add('Próxima', activePage + 1, 'Próxima página');
  }

  function render() {
    const words = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry =>
      (!category || entry.category === category) &&
      words.every(word => entry.text.includes(word))
    );
    const totalPages = Math.max(1, Math.ceil(matches.length / 6));
    const activePage = Math.min(page, totalPages);
    const firstIndex = (activePage - 1) * 6;
    const visible = new Set(matches.slice(firstIndex, firstIndex + 6).map(entry => entry.card));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    options.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    });

    const summary = matches.length
      ? 'Página ' + activePage + ' de ' + totalPages + ' · Artigos ' + (firstIndex + 1) + '–' + Math.min(firstIndex + 6, matches.length) + ' de ' + matches.length
      : 'Nenhum artigo encontrado. Tente outro termo ou assunto.';
    topSummary.textContent = summary;
    status.textContent = loading && matches.length ? summary + ' · Carregando artigos recentes…' : summary;
    addPageLinks(topPages, totalPages, activePage, matches.length);
    addPageLinks(bottomPages, totalPages, activePage, matches.length);
  }

  function collect() {
    [...grid.querySelectorAll('.post-card, .blog-card')]
      .sort((a, b) => (a.querySelector('time')?.dateTime || '').localeCompare(b.querySelector('time')?.dateTime || ''))
      .forEach(card => grid.append(card));
    cards = [...grid.querySelectorAll('.post-card, .blog-card')];
    cards.forEach((card, index) => {
      const label = card.querySelector('.post-category');
      if (!label) return;
      if (!label.dataset.category) label.dataset.category = label.textContent.trim();
      label.textContent = (index + 1) + ' · ' + label.dataset.category;
    });
    entries = cards.map(card => ({
      card,
      category: card.querySelector('.post-category')?.dataset.category ||
        (card.querySelector('.journal-meta')?.textContent || 'Outros').split('·')[0].trim(),
      text: normalize(card.textContent)
    }));
    const categories = [...new Set(entries.map(entry => entry.category))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));
    options.replaceChildren();
    for (const name of ['', ...categories]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.category = name;
      button.textContent = name || 'Todos os artigos';
      button.addEventListener('click', () => {
        category = name;
        page = 1;
        history.pushState(null, '', urlFor(1));
        render();
      });
      options.append(button);
    }
    render();
  }

  sidebar.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    page = 1;
    history.pushState(null, '', urlFor(1));
    render();
  });
  input.addEventListener('input', () => { page = 1; render(); });
  window.addEventListener('popstate', () => { readUrl(); render(); });

  readUrl();
  collect();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  fetch('/blog/arena-feed', { cache: 'no-store', signal: controller.signal })
    .then(response => {
      if (!response.ok) throw new Error('Feed indisponível');
      return response.json();
    })
    .then(feed => {
      const knownUrls = new Set(cards.map(card => new URL(card.href).pathname));
      for (const article of feed.articles || []) {
        if (!article.url || knownUrls.has(new URL(article.url).pathname)) continue;
        knownUrls.add(new URL(article.url).pathname);
        const card = document.createElement('a');
        card.className = 'post-card';
        card.href = article.url;
        if (article.cover_url) {
          const image = document.createElement('img');
          image.src = article.cover_url;
          image.alt = article.cover_alt || '';
          image.loading = 'lazy';
          image.decoding = 'async';
          card.append(image);
        }
        const body = document.createElement('div');
        body.className = 'post-card-body';
        const meta = document.createElement('div');
        meta.className = 'post-meta';
        const categoryLabel = document.createElement('span');
        categoryLabel.className = 'post-category';
        categoryLabel.textContent = article.category || 'Dicas e orientações';
        const date = document.createElement('time');
        date.dateTime = article.published_at.slice(0, 10);
        date.textContent = new Date(article.published_at).toLocaleDateString('pt-BR');
        const title = document.createElement('h2');
        title.textContent = article.title;
        const summary = document.createElement('p');
        summary.textContent = article.excerpt;
        const read = document.createElement('span');
        read.className = 'post-read';
        read.textContent = 'Ler artigo →';
        meta.append(categoryLabel, date);
        body.append(meta, title, summary, read);
        card.append(body);
        grid.append(card);
      }
      collect();
    })
    .catch(error => console.error('Não foi possível carregar novos artigos do blog.', error))
    .finally(() => {
      clearTimeout(timeout);
      loading = false;
      render();
    });
})();
