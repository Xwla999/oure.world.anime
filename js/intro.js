import { setScrollLock } from "./utils.js";

const SKIP_INTRO_KEY = "owa:skip-intro-once";

function getHomeUrl() {
  const rootPath = document.body.dataset.rootPath || ".";
  return new URL(`${rootPath}/index.html`, window.location.href);
}

function markInternalHomeNavigation(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest?.("a[href]");
  const rawHref = link?.getAttribute("href")?.trim();
  if (!link || !rawHref || rawHref.startsWith("#") || link.hasAttribute("download")) return;

  let target;
  let home;
  try {
    target = new URL(link.href, window.location.href);
    home = getHomeUrl();
  } catch {
    return;
  }

  if (target.origin !== window.location.origin || target.pathname !== home.pathname) return;

  try {
    window.sessionStorage.setItem(SKIP_INTRO_KEY, JSON.stringify({
      pathname: home.pathname,
      createdAt: Date.now()
    }));
  } catch {
    // Navigation remains functional when storage is unavailable.
  }
}

function initInternalHomeNavigationMarker() {
  document.addEventListener("click", markInternalHomeNavigation);
}

/** Play the homepage logo intro only for direct entry and true reloads. */
export function initIntro() {
  initInternalHomeNavigationMarker();

  const overlay = document.querySelector("[data-intro]");
  const video = overlay?.querySelector("[data-intro-video]");
  const shouldSkip = document.documentElement.dataset.introMode === "skip";

  if (shouldSkip) {
    video?.pause();
    overlay?.remove();
    document.body.classList.remove("is-intro-pending");
    return;
  }

  if (!overlay || !video || !video.getAttribute("src")) {
    document.body.classList.remove("is-intro-pending");
    return;
  }

  let isFinishing = false;
  const pageElements = [...document.body.children].filter(
    (element) => element !== overlay && element.tagName !== "SCRIPT"
  );

  const restorePage = () => {
    video.pause();
    pageElements.forEach((element) => { element.inert = false; });
    setScrollLock(false);
    document.body.classList.remove("is-intro-pending");
    overlay.remove();
  };

  const finishIntro = () => {
    if (isFinishing) return;
    isFinishing = true;
    overlay.classList.add("is-leaving");

    // Wait for the CSS fade itself—not a guessed video-duration timer.
    const fadeAnimations = overlay.getAnimations();
    if (!fadeAnimations.length) {
      restorePage();
      return;
    }
    Promise.allSettled(fadeAnimations.map((animation) => animation.finished)).then(restorePage);
  };

  pageElements.forEach((element) => { element.inert = true; });
  setScrollLock(true);
  video.addEventListener("ended", finishIntro, { once: true });
  video.addEventListener("error", finishIntro, { once: true });

  video.autoplay = true;
  const playback = video.play();
  if (playback && typeof playback.catch === "function") {
    playback.catch(finishIntro);
  }

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    restorePage();
    document.documentElement.dataset.introMode = "skip";
  });
}
