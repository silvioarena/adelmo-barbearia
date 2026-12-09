document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-conversion]");
  if (!link) return;

  const action = link.dataset.conversion;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: action === "whatsapp" ? "click_whatsapp" : "adelmo_" + action,
    placement: link.dataset.placement || "blog",
    page_section: "blog",
    article_slug: window.location.pathname.split("/")[2]
  });
});
