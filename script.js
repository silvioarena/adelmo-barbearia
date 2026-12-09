const menuButton = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const smallScreen = window.matchMedia("(max-width: 1050px)");

function setMenuOpen(open) {
  primaryNav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});
primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});
smallScreen.addEventListener("change", () => setMenuOpen(false));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const masthead = document.querySelector(".masthead");
let mastheadFrame = 0;
let lastMastheadProgress = -1;

function updateMasthead() {
  mastheadFrame = 0;
  const distance = Math.max(0, window.scrollY);
  const progress = reducedMotion.matches ? Number(distance >= 50) : Math.min(distance / 112, 1);
  if (progress === lastMastheadProgress) return;

  lastMastheadProgress = progress;
  masthead.style.setProperty("--masthead-progress", progress);
  const compact = progress >= 0.5;
  masthead.classList.toggle("is-compact", compact);
  if (compact && menuButton.getAttribute("aria-expanded") === "true") setMenuOpen(false);
}

window.addEventListener("scroll", () => {
  if (!mastheadFrame) mastheadFrame = window.requestAnimationFrame(updateMasthead);
}, { passive: true });
reducedMotion.addEventListener("change", updateMasthead);
updateMasthead();

const heroVideo = document.querySelector(".hero-media video");
const mobileVideo = window.matchMedia("(max-width: 690px)");

function updateBackgroundVideo() {
  if (reducedMotion.matches) {
    heroVideo.pause();
    heroVideo.classList.remove("has-frame");
    return;
  }

  const source = mobileVideo.matches ? "video/corte-tesoura-celular.mp4" : "video/corte-tesoura.mp4";
  if (heroVideo.getAttribute("src") !== source) {
    heroVideo.classList.remove("has-frame");
    heroVideo.src = source;
  }
  heroVideo.play().catch(() => {});
}

heroVideo.addEventListener("playing", () => {
  heroVideo.classList.add("has-frame");
});
mobileVideo.addEventListener("change", updateBackgroundVideo);
reducedMotion.addEventListener("change", updateBackgroundVideo);
updateBackgroundVideo();

const reviewsCarousel = document.querySelector(".reviews-carousel");
const reviewTrack = reviewsCarousel.querySelector(".review-list");
const reviewCards = [...reviewTrack.children];
let reviewRotationTimer;
let reviewInView = false;

function moveReviews(direction) {
  const cardsPerPage = Number(getComputedStyle(reviewTrack).getPropertyValue("--reviews-per-page"));
  const maxScroll = reviewTrack.scrollWidth - reviewTrack.clientWidth;
  const pages = reviewCards
    .filter((_, index) => index % cardsPerPage === 0)
    .map((card) => Math.min(card.offsetLeft, maxScroll));
  const current = pages.reduce((nearest, offset, index) =>
    Math.abs(offset - reviewTrack.scrollLeft) < Math.abs(pages[nearest] - reviewTrack.scrollLeft) ? index : nearest, 0);
  const next = current + direction;
  const wraps = next < 0 || next >= pages.length;
  reviewTrack.scrollTo({
    left: pages[(next + pages.length) % pages.length],
    behavior: wraps || reducedMotion.matches ? "instant" : "smooth"
  });
}

function scheduleReviewRotation() {
  window.clearTimeout(reviewRotationTimer);
  if (!reviewInView || reducedMotion.matches || document.hidden || reviewsCarousel.querySelector(":focus-visible")) return;

  reviewRotationTimer = window.setTimeout(() => {
    moveReviews(1);
    scheduleReviewRotation();
  }, 7000);
}

reviewTrack.addEventListener("pointerdown", scheduleReviewRotation);
reviewTrack.addEventListener("keydown", (event) => {
  if (event.target !== reviewTrack || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  moveReviews(event.key === "ArrowRight" ? 1 : -1);
});
reviewsCarousel.addEventListener("focusin", scheduleReviewRotation);
reviewsCarousel.addEventListener("focusout", () => window.requestAnimationFrame(scheduleReviewRotation));
document.addEventListener("visibilitychange", scheduleReviewRotation);
reducedMotion.addEventListener("change", scheduleReviewRotation);
new IntersectionObserver(([entry]) => {
  reviewInView = entry.intersectionRatio >= 0.3;
  scheduleReviewRotation();
}, { threshold: 0.3 }).observe(reviewTrack);
reviewsCarousel.classList.add("is-ready");

const photoGrid = document.querySelector(".photo-grid");
const photoViewer = document.querySelector(".photo-viewer");
const fullPhoto = photoViewer.querySelector("img");

photoGrid.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  fullPhoto.src = link.href;
  fullPhoto.alt = link.querySelector("img").alt;
  photoViewer.showModal();
});

photoViewer.addEventListener("click", (event) => {
  if (event.target === photoViewer) photoViewer.close();
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-conversion]");
  if (!link) return;
  const action = link.dataset.conversion;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: action === "whatsapp" ? "click_whatsapp" : "adelmo_" + action,
    placement: link.dataset.placement || "navegacao"
  });
});
