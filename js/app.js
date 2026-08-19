import { initNavigation } from "./navigation.js";
import { initIntro } from "./intro.js";
import { initTransitions } from "./transitions.js";
import { initAnimeData } from "./anime-data.js";
import { initAnimeCards } from "./anime-cards.js";
import { initAnimePage } from "./anime-page.js";
import { initSearch } from "./search.js";
import { initPlayer } from "./player.js";
import { initOwnerProfile } from "./owner-profile.js?v=king-profile-3";
import { initBackgroundVideo } from "./background-video.js";
import { initSubtitleRequest } from "./subtitle-request.js";
import { onDocumentReady } from "./utils.js";

function initSectionReveals() {
  const elements = [...document.querySelectorAll(".reveal")];
  if (!elements.length || !('IntersectionObserver' in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8%", threshold: 0.08 });
  elements.forEach((element) => {
    element.classList.add("is-reveal-ready");
    observer.observe(element);
  });
}

function initializeApplication() {
  initNavigation();
  initBackgroundVideo();
  initIntro();
  initTransitions();
  initAnimeData();
  initAnimeCards();
  initAnimePage();
  initSearch();
  initPlayer();
  initOwnerProfile();
  initSubtitleRequest();
  initSectionReveals();
  document.querySelectorAll("[data-current-year]").forEach((element) => { element.textContent = new Date().getFullYear(); });
}

onDocumentReady(initializeApplication);
