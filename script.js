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

const masthead = document.querySelector(".masthead");
const compactHeader = document.querySelector(".compact-header");
new IntersectionObserver(([entry]) => {
  compactHeader.classList.toggle("is-visible", entry.boundingClientRect.bottom <= 0);
}).observe(masthead);

const heroVideo = document.querySelector(".hero-media video");
const mobileVideo = window.matchMedia("(max-width: 690px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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
const reviewControls = reviewsCarousel.querySelector(".review-controls");
const reviewPages = reviewControls.querySelector(".review-pages");
const reviewPosition = reviewControls.querySelector(".review-position");
const reviewPlayback = reviewControls.querySelector("[data-review-playback]");
let reviewPageOffsets = [];
let reviewCardsPerPage = 0;
let currentReviewPage = 0;
let requestedReviewPage = null;
let reviewScrollTimer;
let reviewRotationTimer;
let reviewInView = false;
let reviewHovered = false;
let reviewsRotating = !reducedMotion.matches;

function scheduleReviewRotation() {
  window.clearTimeout(reviewRotationTimer);
  if (!reviewsRotating || !reviewInView || reviewHovered || document.hidden || reviewControls.hidden) return;
  reviewRotationTimer = window.setTimeout(() => moveReviews(1), 7000);
}

function setReviewRotation(rotating) {
  reviewsRotating = rotating;
  reviewPlayback.textContent = rotating ? "Ⅱ" : "▶";
  const label = rotating ? "Pausar rotação dos depoimentos" : "Iniciar rotação dos depoimentos";
  reviewPlayback.setAttribute("aria-label", label);
  reviewPlayback.title = label;
  reviewPosition.setAttribute("aria-live", rotating ? "off" : "polite");
  scheduleReviewRotation();
}

function nearestReviewIndex(offsets) {
  return offsets.reduce((nearest, offset, index) =>
    Math.abs(offset - reviewTrack.scrollLeft) < Math.abs(offsets[nearest] - reviewTrack.scrollLeft) ? index : nearest, 0);
}

function updateReviewPosition() {
  requestedReviewPage = null;
  currentReviewPage = nearestReviewIndex(reviewPageOffsets);
  const first = nearestReviewIndex(reviewCards.map((card) => card.offsetLeft));
  const last = Math.min(first + reviewCardsPerPage, reviewCards.length);
  const range = first + 1 === last ? String(last) : `${first + 1}–${last}`;
  const label = `${range} de ${reviewCards.length} depoimentos`;
  if (reviewPosition.textContent !== label) reviewPosition.textContent = label;
  [...reviewPages.children].forEach((button, index) => {
    if (index === currentReviewPage) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
  scheduleReviewRotation();
}

function goToReviewPage(index, instant = false) {
  requestedReviewPage = index;
  const left = reviewPageOffsets[index];
  if (Math.abs(reviewTrack.scrollLeft - left) < 1) {
    updateReviewPosition();
    return;
  }
  reviewTrack.scrollTo({ left, behavior: instant || reducedMotion.matches ? "instant" : "smooth" });
}

function moveReviews(direction) {
  const from = requestedReviewPage ?? currentReviewPage;
  const next = from + direction;
  const count = reviewPageOffsets.length;
  goToReviewPage((next + count) % count, next < 0 || next >= count);
}

function measureReviewPages() {
  reviewCardsPerPage = Number(getComputedStyle(reviewTrack).getPropertyValue("--reviews-per-page"));
  const maxScroll = reviewTrack.scrollWidth - reviewTrack.clientWidth;
  reviewPageOffsets = reviewCards
    .filter((_, index) => index % reviewCardsPerPage === 0)
    .map((card) => Math.min(card.offsetLeft, maxScroll));

  if (reviewPages.children.length !== reviewPageOffsets.length) {
    const buttons = reviewPageOffsets.map((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "review-page";
      button.setAttribute("aria-controls", reviewTrack.id);
      button.setAttribute("aria-label", `Página ${index + 1} de ${reviewPageOffsets.length}`);
      button.addEventListener("click", () => goToReviewPage(index));
      return button;
    });
    reviewPages.replaceChildren(...buttons);
  }
  reviewControls.hidden = reviewPageOffsets.length < 2;
  updateReviewPosition();
}

reviewControls.querySelector("[data-review-prev]").addEventListener("click", () => moveReviews(-1));
reviewControls.querySelector("[data-review-next]").addEventListener("click", () => moveReviews(1));
reviewPlayback.addEventListener("click", () => setReviewRotation(!reviewsRotating));
reviewsCarousel.addEventListener("focusin", (event) => {
  if (event.target !== reviewPlayback) setReviewRotation(false);
});
reviewTrack.addEventListener("pointerdown", () => setReviewRotation(false));
reviewsCarousel.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  reviewHovered = true;
  scheduleReviewRotation();
});
reviewsCarousel.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  reviewHovered = false;
  scheduleReviewRotation();
});
document.addEventListener("visibilitychange", scheduleReviewRotation);
reducedMotion.addEventListener("change", (event) => {
  if (event.matches) setReviewRotation(false);
});
new IntersectionObserver(([entry]) => {
  reviewInView = entry.intersectionRatio >= 0.35;
  scheduleReviewRotation();
}, { threshold: 0.35 }).observe(reviewTrack);
if ("onscrollend" in reviewTrack) {
  reviewTrack.addEventListener("scrollend", updateReviewPosition);
} else {
  reviewTrack.addEventListener("scroll", () => {
    window.clearTimeout(reviewScrollTimer);
    reviewScrollTimer = window.setTimeout(updateReviewPosition, 140);
  }, { passive: true });
}
reviewTrack.addEventListener("keydown", (event) => {
  if (event.target !== reviewTrack || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  moveReviews(event.key === "ArrowRight" ? 1 : -1);
});
reviewsCarousel.classList.add("is-ready");
setReviewRotation(reviewsRotating);
measureReviewPages();
new ResizeObserver(measureReviewPages).observe(reviewTrack);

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
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "adelmo_" + link.dataset.conversion,
    placement: link.dataset.placement || "navegacao"
  });
});
