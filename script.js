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

const carousel = document.querySelector("[data-carousel]");
const reviewSection = document.querySelector("#avaliacoes");
const track = carousel.querySelector(".review-track");
const controls = document.querySelector(".carousel-controls");
const cards = Array.from(track.children);
const position = controls.querySelector("[data-position]");
const autoplayButton = controls.querySelector("[data-autoplay]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let timer;
let paused = reducedMotion.matches;

function stops() {
  const maxOffset = Math.max(0, track.scrollWidth - track.clientWidth);
  const offsets = cards.map((card) => {
    const offset = card.offsetLeft - cards[0].offsetLeft;
    return offset >= maxOffset - 3 ? maxOffset : offset;
  });
  return [...new Set(offsets)];
}

function currentStop(offsets) {
  return offsets.reduce((nearest, offset, index) =>
    Math.abs(offset - track.scrollLeft) < Math.abs(offsets[nearest] - track.scrollLeft) ? index : nearest, 0);
}

function move(direction) {
  const offsets = stops();
  const next = (currentStop(offsets) + direction + offsets.length) % offsets.length;
  track.scrollTo({ left: offsets[next], behavior: reducedMotion.matches ? "instant" : "smooth" });
}

function updateControls() {
  const offsets = stops();
  controls.hidden = offsets.length < 2;
  position.textContent = `${currentStop(offsets) + 1} de ${offsets.length}`;
}

function stopTimer() {
  window.clearInterval(timer);
}

function startTimer() {
  stopTimer();
  if (!paused && !document.hidden && !reviewSection.matches(":hover, :focus-within") && !controls.hidden) {
    timer = window.setInterval(() => move(1), 6500);
  }
}

function updatePlayback() {
  const label = paused ? "Iniciar rotação" : "Pausar rotação";
  autoplayButton.textContent = paused ? "▶" : "Ⅱ";
  autoplayButton.setAttribute("aria-label", label);
  autoplayButton.title = label;
  startTimer();
}

if (cards.length) {
  controls.querySelector("[data-previous]").addEventListener("click", () => move(-1));
  controls.querySelector("[data-next]").addEventListener("click", () => move(1));
  autoplayButton.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
  track.addEventListener("scroll", updateControls, { passive: true });
  reviewSection.addEventListener("pointerenter", stopTimer);
  reviewSection.addEventListener("pointerleave", startTimer);
  reviewSection.addEventListener("focusin", stopTimer);
  reviewSection.addEventListener("focusout", () => window.setTimeout(startTimer));
  document.addEventListener("visibilitychange", startTimer);
  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    updatePlayback();
  });
  new ResizeObserver(() => { updateControls(); startTimer(); }).observe(track);
  updateControls();
  updatePlayback();
} else {
  carousel.hidden = true;
}

const gallery = document.querySelector("#gallery-track");
const galleryPhotos = [...gallery.querySelectorAll("img")];
const galleryPosition = document.querySelector("[data-gallery-position]");
let galleryIndex = 0;
let galleryTimer;
let touchStartX;

function showGalleryPhoto(index) {
  galleryIndex = (index + galleryPhotos.length) % galleryPhotos.length;
  galleryPhotos.forEach((photo, photoIndex) => {
    photo.classList.toggle("is-active", photoIndex === galleryIndex);
  });
  galleryPosition.textContent = `${galleryIndex + 1} de ${galleryPhotos.length}`;
}

function stopGalleryTimer() {
  window.clearInterval(galleryTimer);
}

function startGalleryTimer() {
  stopGalleryTimer();
  if (!reducedMotion.matches && !document.hidden && !gallery.matches(":hover, :focus-within")) {
    galleryTimer = window.setInterval(() => showGalleryPhoto(galleryIndex + 1), 5000);
  }
}

gallery.querySelector("[data-gallery-previous]").addEventListener("click", () => {
  showGalleryPhoto(galleryIndex - 1);
});
gallery.querySelector("[data-gallery-next]").addEventListener("click", () => {
  showGalleryPhoto(galleryIndex + 1);
});
gallery.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showGalleryPhoto(galleryIndex + (event.key === "ArrowRight" ? 1 : -1));
});
gallery.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
gallery.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 45) showGalleryPhoto(galleryIndex + (distance < 0 ? 1 : -1));
}, { passive: true });
gallery.addEventListener("pointerenter", stopGalleryTimer);
gallery.addEventListener("pointerleave", startGalleryTimer);
gallery.addEventListener("focusin", stopGalleryTimer);
gallery.addEventListener("focusout", () => window.setTimeout(startGalleryTimer));
document.addEventListener("visibilitychange", startGalleryTimer);
reducedMotion.addEventListener("change", startGalleryTimer);
startGalleryTimer();

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-conversion]");
  if (!link) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "adelmo_" + link.dataset.conversion,
    placement: link.dataset.placement || "navegacao"
  });
});
