(function gateHomepageIntro() {
  "use strict";

  const STORAGE_KEY = "owa:skip-intro-once";
  const MAX_MARKER_AGE = 60 * 1000;

  function getNavigationType() {
    const entry = window.performance?.getEntriesByType?.("navigation")?.[0];
    if (entry?.type) return entry.type;

    const legacyType = window.performance?.navigation?.type;
    if (legacyType === 1) return "reload";
    if (legacyType === 2) return "back_forward";
    return "navigate";
  }

  const navigationType = getNavigationType();
  let skipIntro = navigationType === "back_forward";

  try {
    const marker = window.sessionStorage.getItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);

    if (navigationType === "reload") {
      skipIntro = false;
    } else if (navigationType === "navigate" && marker) {
      const parsed = JSON.parse(marker);
      const isFresh = Date.now() - Number(parsed.createdAt) <= MAX_MARKER_AGE;
      skipIntro = isFresh && parsed.pathname === window.location.pathname;
    }
  } catch {
    // Storage can be unavailable in privacy-restricted browsing modes.
  }

  document.documentElement.dataset.introMode = skipIntro ? "skip" : "play";
  document.documentElement.dataset.navigationType = navigationType;
})();
