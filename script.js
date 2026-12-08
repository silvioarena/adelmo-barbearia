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

const heroVideo = document.querySelector(".hero-media video");
const heroPlayback = document.querySelector(".hero-playback");
const mobileVideo = window.matchMedia("(max-width: 690px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let backgroundPaused = reducedMotion.matches;

function playBackgroundVideo() {
  const source = mobileVideo.matches ? "video/corte-tesoura-celular.mp4" : "video/corte-tesoura.mp4";
  if (heroVideo.getAttribute("src") !== source) {
    heroVideo.classList.remove("has-frame");
    heroVideo.src = source;
  }
  heroVideo.play().catch(() => {});
}

function updateBackgroundControl() {
  heroPlayback.textContent = heroVideo.paused ? "▶" : "Ⅱ";
  heroPlayback.setAttribute("aria-label", heroVideo.paused ? "Reproduzir vídeo de fundo" : "Pausar vídeo de fundo");
}

heroVideo.addEventListener("playing", () => {
  heroVideo.classList.add("has-frame");
  updateBackgroundControl();
});
heroVideo.addEventListener("pause", updateBackgroundControl);
heroPlayback.addEventListener("click", () => {
  backgroundPaused = !heroVideo.paused;
  if (backgroundPaused) heroVideo.pause();
  else playBackgroundVideo();
});
mobileVideo.addEventListener("change", () => {
  heroVideo.classList.remove("has-frame");
  if (!backgroundPaused) playBackgroundVideo();
});
reducedMotion.addEventListener("change", (event) => {
  backgroundPaused = event.matches;
  if (backgroundPaused) {
    heroVideo.pause();
    heroVideo.classList.remove("has-frame");
  } else {
    playBackgroundVideo();
  }
});
heroPlayback.hidden = false;
updateBackgroundControl();
if (!backgroundPaused) playBackgroundVideo();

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
