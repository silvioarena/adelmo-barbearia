const currentArticleSlug = window.location.pathname.split('/').filter(Boolean).at(-1);
if (window.location.pathname.startsWith('/blog/arena/')) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ page_section: 'blog', page_type: 'blog_post', article_slug: currentArticleSlug });
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-conversion]");
  if (!link) return;

  const action = link.dataset.conversion;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: action === "whatsapp" ? "click_whatsapp" : "adelmo_" + action,
    placement: link.dataset.placement || "blog",
    page_section: "blog",
    article_slug: currentArticleSlug
  });
});
