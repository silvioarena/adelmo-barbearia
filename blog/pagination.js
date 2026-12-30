(async () => {
const postList = document.querySelector('.post-list');
if (postList) {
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
      category.textContent = 'Artigo';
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
      postList.append(card);
    }
  } catch (error) {
    console.error('Não foi possível carregar novos artigos do blog.', error);
  }
  [...postList.querySelectorAll('.post-card')].sort((a, b) =>
    (a.querySelector('time')?.dateTime || '').localeCompare(b.querySelector('time')?.dateTime || '')
  ).forEach((card) => postList.append(card));
}
const blogCards = [...document.querySelectorAll('.post-list .post-card')];
const blogPagination = document.querySelector('#blog-pagination');

if (blogCards.length && blogPagination) {
  const pageSize = 6;
  const readPage = () => Math.max(1, Number.parseInt(new URLSearchParams(location.search).get('pagina'), 10) || 1);
  let currentPage = readPage();

  function renderBlogPage() {
    const pageCount = Math.ceil(blogCards.length / pageSize);
    currentPage = Math.min(currentPage, pageCount);
    blogCards.forEach((card, index) => {
      card.hidden = index < (currentPage - 1) * pageSize || index >= currentPage * pageSize;
    });
    blogPagination.replaceChildren();
    blogPagination.hidden = pageCount < 2;
    for (let page = 1; page <= pageCount; page += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(page);
      button.setAttribute('aria-label', `Página ${page}`);
      if (page === currentPage) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => {
        currentPage = page;
        const url = new URL(location.href);
        if (page === 1) url.searchParams.delete('pagina');
        else url.searchParams.set('pagina', String(page));
        history.pushState({}, '', url);
        renderBlogPage();
        document.querySelector('.post-list')?.scrollIntoView({ block: 'start' });
      });
      blogPagination.append(button);
    }
  }

  window.addEventListener('popstate', () => { currentPage = readPage(); renderBlogPage(); });
  renderBlogPage();
}
})();
