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
