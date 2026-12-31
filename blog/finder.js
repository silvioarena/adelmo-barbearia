(async () => {
  const grid = document.querySelector('.post-list, .blog-grid');
  if (!grid) return;
  try {
    const response = await fetch('/blog/arena-feed', { cache: 'no-store' });
    if (!response.ok) throw new Error('Feed indisponível');
    const feed = await response.json();
    for (const article of feed.articles || []) {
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
      const category = document.createElement('span');
      category.className = 'post-category';
      category.textContent = article.category || 'Dicas e orientações';
      const time = document.createElement('time');
      time.dateTime = article.published_at.slice(0, 10);
      time.textContent = new Date(article.published_at).toLocaleDateString('pt-BR');
      meta.append(category, time);
      const title = document.createElement('h2');
      title.textContent = article.title;
      const summary = document.createElement('p');
      summary.textContent = article.excerpt;
      const read = document.createElement('span');
      read.className = 'post-read';
      read.textContent = 'Ler artigo →';
      body.append(meta, title, summary, read);
      card.append(body);
      grid.append(card);
    }
  } catch (error) {
    console.error('Não foi possível carregar novos artigos do blog.', error);
  }
  [...grid.querySelectorAll('.post-card, .blog-card')].sort((a, b) =>
    (a.querySelector('time')?.dateTime || '').localeCompare(b.querySelector('time')?.dateTime || '')
  ).forEach((card) => grid.append(card));
  const cards = [...grid.querySelectorAll('.post-card, .blog-card')];
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const entries = cards.map(card => ({ card, category: (card.querySelector('.post-category, .journal-meta')?.textContent || 'Outros').split('·')[0].trim(), text: normalize(card.textContent) }));
  const categories = [...new Set(entries.map(entry => entry.category))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const layout = document.createElement('div');
  layout.className = 'finder-layout';
  grid.before(layout);
  const sidebar = document.createElement('aside');
  sidebar.className = 'finder-sidebar';
  sidebar.setAttribute('aria-label', 'Busca e assuntos');
  sidebar.innerHTML = '<form class="finder-search" role="search"><label for="finder-query">Buscar artigos</label><input id="finder-query" type="search" placeholder="Serviço ou assunto"><button type="submit">Buscar</button></form><section class="finder-topics" aria-label="Assuntos"><h2>Assuntos</h2><div class="finder-options"></div></section>';
  const results = document.createElement('div');
  results.className = 'finder-content';
  layout.append(sidebar, results);
  results.append(grid);
  const footer = document.createElement('div');
  footer.className = 'finder-results';
  const status = document.createElement('p');
  status.className = 'finder-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const nav = document.createElement('nav');
  nav.className = 'finder-pages';
  nav.setAttribute('aria-label', 'Páginas dos artigos');
  footer.append(status, nav);
  results.append(footer);
  const input = sidebar.querySelector('input');
  const options = sidebar.querySelector('.finder-options');
  let category = '', page = 1;
  const size = 6;
  const readUrl = () => {
    const params = new URL(location.href).searchParams;
    input.value = params.get('busca') || '';
    category = categories.includes(params.get('assunto')) ? params.get('assunto') : '';
    page = Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1);
  };
  const urlFor = number => {
    const url = new URL(location.href);
    for (const [key, value] of [['busca', input.value.trim()], ['assunto', category], ['pagina', number > 1 ? String(number) : '']]) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    return url;
  };
  const render = () => {
    const words = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry => (!category || entry.category === category) && words.every(word => entry.text.includes(word)));
    const pages = Math.max(1, Math.ceil(matches.length / size));
    page = Math.min(page, pages);
    const visible = new Set(matches.slice((page - 1) * size, page * size).map(entry => entry.card));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    options.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
    status.textContent = matches.length ? `Mostrando ${(page - 1) * size + 1}–${Math.min(page * size, matches.length)} de ${matches.length} artigos` : 'Nenhum artigo encontrado. Tente outro termo ou assunto.';
    nav.replaceChildren();
    nav.hidden = pages <= 1;
    const add = (label, number) => {
      const link = document.createElement('a');
      link.href = urlFor(number).href;
      link.textContent = label;
      if (number === page) link.setAttribute('aria-current', 'page');
      link.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); page = number; history.pushState(null, '', urlFor(page)); render();
        grid.scrollIntoView({ block: 'start' });
        nav.querySelector('[aria-current]')?.focus({ preventScroll: true });
      });
      nav.append(link);
    };
    if (pages > 1) {
      if (page > 1) add('Anterior', page - 1);
      for (let n = 1; n <= pages; n++) add(String(n), n);
      if (page < pages) add('Próxima', page + 1);
    }
  };
  for (const name of ['', ...categories]) {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.category = name;
    button.textContent = name || 'Todos os artigos';
    button.addEventListener('click', () => { category = name; page = 1; history.pushState(null, '', urlFor(1)); render(); });
    options.append(button);
  }
  sidebar.querySelector('form').addEventListener('submit', event => {
    event.preventDefault(); page = 1; history.pushState(null, '', urlFor(1)); render();
  });
  input.addEventListener('input', () => { page = 1; render(); });
  window.addEventListener('popstate', () => { readUrl(); render(); });
  readUrl(); render();
})();

