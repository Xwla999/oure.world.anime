import { ownerProfileUrl } from "./profile-config.js";
import { setScrollLock } from "./utils.js";

function resolveTelegramDestination() {
  if (!ownerProfileUrl.trim()) return "";
  try {
    const url = new URL(ownerProfileUrl);
    const hostname = url.hostname.toLowerCase();
    const isTelegramHost = hostname === "t.me" || hostname === "telegram.me" || hostname.endsWith(".t.me");
    return url.protocol === "https:" && isTelegramHost ? url.href : "";
  } catch {
    return "";
  }
}

export function initOwnerProfile() {
  const trigger = document.querySelector("[data-owner-profile-trigger]");
  const status = document.querySelector("[data-owner-profile-status]");
  const layer = document.querySelector("[data-owner-transition-layer]");
  const video = layer?.querySelector("[data-owner-transition-video]");
  const avatar = document.querySelector("[data-owner-avatar]");
  const avatarFallback = document.querySelector("[data-owner-avatar-fallback]");
  if (!trigger || !status || !layer || !video) return;

  let isRunning = false;
  let isFinishing = false;
  let hasNavigated = false;
  let hasPlayed = false;

  const destination = resolveTelegramDestination();

  avatar?.addEventListener("error", () => {
    avatar.hidden = true;
    if (avatarFallback) avatarFallback.hidden = false;
  }, { once: true });

  const navigate = () => {
    if (hasNavigated || !destination) return;
    hasNavigated = true;
    window.location.assign(destination);
  };

  const failSafely = () => {
    if (!isRunning || hasNavigated) return;
    navigate();
  };

  const finishWithFade = () => {
    if (!isRunning || isFinishing || hasNavigated) return;
    isFinishing = true;
    layer.classList.add("is-leaving");
    const fadeAnimations = layer.getAnimations();
    if (!fadeAnimations.length) {
      navigate();
      return;
    }
    Promise.allSettled(fadeAnimations.map((animation) => animation.finished)).then(navigate);
  };

  const startTransition = () => {
    if (isRunning) return;
    trigger.dataset.profileState = "activated";
    if (!destination) {
      status.textContent = "بەستەری تێلەگرام هێشتا دیاری نەکراوە.";
      trigger.classList.add("has-config-warning");
      trigger.dataset.profileState = "missing-url";
      return;
    }

    isRunning = true;
    trigger.classList.add("is-transition-activated");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate();
      return;
    }

    [...document.body.children].forEach((element) => {
      if (element !== layer && element.tagName !== "SCRIPT") element.inert = true;
    });
    setScrollLock(true);
    layer.hidden = false;
    layer.classList.remove("is-leaving");
    void layer.offsetWidth;
    layer.classList.add("is-active");

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    try {
      video.currentTime = 0;
    } catch {
      // Metadata may still be loading; first playback still begins at zero.
    }

    if (!video.canPlayType("video/mp4")) {
      failSafely();
      return;
    }

    try {
      const playback = video.play();
      if (playback && typeof playback.catch === "function") playback.catch(failSafely);
    } catch {
      failSafely();
    }
  };

  video.addEventListener("playing", () => { hasPlayed = true; });
  video.addEventListener("ended", finishWithFade);
  video.addEventListener("error", failSafely);
  video.addEventListener("abort", failSafely);
  video.addEventListener("stalled", failSafely);
  video.addEventListener("pause", () => {
    if (isRunning && hasPlayed && !video.ended && !isFinishing) failSafely();
  });
  trigger.addEventListener("click", startTransition);
  trigger.dataset.profileReady = "true";
  trigger.dataset.profileState = "idle";
}
