import { setScrollLock } from "./utils.js";

const TRANSITION_VIDEO_PATH = "assets/videos/transitions/anime-transition.mp4";

/** Play a fullscreen transition after an intentional anime-card activation. */
export function initTransitions() {
  const layer = document.querySelector("[data-transition-layer]");
  const video = layer?.querySelector("[data-transition-video]");
  if (!layer || !video) return;

  let isRunning = false;
  let hasNavigated = false;
  let destination = "";

  const navigate = () => {
    if (hasNavigated || !destination) return;
    hasNavigated = true;
    window.location.assign(destination);
  };

  const finishWithFade = () => {
    if (!isRunning || hasNavigated) return;
    layer.classList.add("is-leaving");
    const fadeAnimations = layer.getAnimations();
    if (!fadeAnimations.length) {
      navigate();
      return;
    }
    Promise.allSettled(fadeAnimations.map((animation) => animation.finished)).then(navigate);
  };

  const failSafely = () => {
    if (!isRunning || hasNavigated) return;
    navigate();
  };

  const startTransition = (link) => {
    if (isRunning || !link?.href) return;
    destination = link.href;
    isRunning = true;

    const requestedSource = link.dataset.transitionVideo || video.dataset.defaultSource || TRANSITION_VIDEO_PATH;
    if (video.getAttribute("src") !== requestedSource) {
      video.src = requestedSource;
      video.load();
    }

    const activeCard = link.closest(".anime-card");
    activeCard?.classList.add("is-transition-activated");

    [...document.body.children].forEach((element) => {
      if (element !== layer && element.tagName !== "SCRIPT") element.inert = true;
    });
    setScrollLock(true);
    layer.hidden = false;
    layer.classList.remove("is-leaving");
    // Flush the initial black frame so the overlay can fade in without a flash.
    void layer.offsetWidth;
    layer.classList.add("is-active");

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    try {
      video.currentTime = 0;
    } catch {
      // Playback still begins at zero when metadata has not finished loading.
    }

    if (!video.canPlayType("video/mp4")) {
      failSafely();
      return;
    }

    try {
      const playback = video.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch(failSafely);
      }
    } catch {
      failSafely();
    }
  };

  video.addEventListener("ended", finishWithFade);
  video.addEventListener("error", failSafely);
  video.addEventListener("abort", failSafely);
  video.addEventListener("stalled", failSafely);

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("[data-anime-link]");
    if (!link) return;
    if (isRunning) {
      event.preventDefault();
      return;
    }
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank" || link.hasAttribute("download")) return;
    event.preventDefault();
    startTransition(link);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== " " || event.repeat) return;
    const link = event.target.closest?.("[data-anime-link]");
    if (!link) return;
    event.preventDefault();
    startTransition(link);
  });

  // Keep the source contract explicit for future optional per-anime overrides.
  video.dataset.defaultSource = video.getAttribute("src") || TRANSITION_VIDEO_PATH;
}
