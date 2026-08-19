/** Run a callback when the document is ready. */
export function onDocumentReady(callback) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
    return;
  }
  callback();
}

/** Resolve a repository-relative path from either index.html or /pages/. */
export function resolveProjectPath(relativePath) {
  const rootPath = document.body?.dataset.rootPath ?? ".";
  const cleanPath = String(relativePath).replace(/^\/+/, "");
  return `${rootPath}/${cleanPath}`;
}

export function setScrollLock(locked) {
  document.body.classList.toggle("is-scroll-locked", locked);
}

export function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((element) => !element.hidden && element.getAttribute("aria-hidden") !== "true");
}

export function keepFocusInside(event, container) {
  if (event.key !== "Tab") return;
  const focusable = getFocusableElements(container);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function debounce(callback, delay = 120) {
  let timerId;
  return (...args) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => callback(...args), delay);
  };
}
