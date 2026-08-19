import { getFocusableElements, keepFocusInside, setScrollLock } from "./utils.js";

export function initNavigation() {
  const overlay = document.querySelector("[data-menu-overlay]");
  const panel = overlay?.querySelector(".menu-panel");
  const openButtons = [...document.querySelectorAll("[data-menu-open]")];
  const closeButtons = [...document.querySelectorAll("[data-menu-close]")];
  const cosmicNodes = [...(panel?.querySelectorAll("[data-cosmic-node]") ?? [])];
  if (!overlay || !panel || !openButtons.length) return;
  let returnFocus = null;
  let isClosing = false;

  const updateExpanded = (expanded) => openButtons.forEach((button) => button.setAttribute("aria-expanded", String(expanded)));
  const finishClose = ({ restoreFocus = true, onClosed } = {}) => {
    overlay.hidden = true;
    overlay.classList.remove("is-closing");
    isClosing = false;
    setScrollLock(false);
    if (restoreFocus && returnFocus instanceof HTMLElement) returnFocus.focus();
    onClosed?.();
  };

  const closeMenu = ({ restoreFocus = true, onClosed } = {}) => {
    if (overlay.hidden) return;
    updateExpanded(false);

    if (!overlay.classList.contains("cosmic-menu")) {
      finishClose({ restoreFocus, onClosed });
      return;
    }

    if (isClosing) return;
    isClosing = true;
    overlay.classList.add("is-closing");
    void overlay.offsetWidth;

    const animatedElements = [
      overlay.querySelector(".overlay__backdrop"),
      overlay.querySelector(".cosmic-menu__stage"),
      overlay.querySelector(".cosmic-menu__hint")
    ].filter(Boolean);
    const animations = animatedElements.flatMap((element) => element.getAnimations());
    if (!animations.length) {
      finishClose({ restoreFocus, onClosed });
      return;
    }
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => finishClose({ restoreFocus, onClosed }));
  };

  const openMenu = (button) => {
    if (isClosing) return;
    returnFocus = button;
    document.dispatchEvent(new CustomEvent("owa:menu-opened"));
    overlay.classList.remove("is-closing");
    overlay.hidden = false;
    updateExpanded(true);
    setScrollLock(true);
    requestAnimationFrame(() => (cosmicNodes[0] ?? getFocusableElements(panel)[0] ?? panel).focus());
  };

  const runExistingAction = (action) => {
    const selectors = {
      search: "[data-search-open]",
      subtitle: "[data-subtitle-request-open]",
      king: "[data-owner-profile-trigger]"
    };
    const selector = selectors[action];
    const target = selector ? [...document.querySelectorAll(selector)].find((element) => !panel.contains(element)) : null;
    if (target instanceof HTMLElement) target.click();
  };

  openButtons.forEach((button) => button.addEventListener("click", () => openMenu(button)));
  closeButtons.forEach((button) => button.addEventListener("click", () => closeMenu()));
  panel.addEventListener("keydown", (event) => keepFocusInside(event, panel));
  cosmicNodes.forEach((node, index) => {
    node.addEventListener("focus", () => { overlay.dataset.activeNode = String(index + 1); });
    node.addEventListener("pointerenter", () => { overlay.dataset.activeNode = String(index + 1); });
  });
  panel.querySelectorAll("[data-menu-action]").forEach((button) => {
    button.addEventListener("click", () => closeMenu({
      restoreFocus: false,
      onClosed: () => runExistingAction(button.dataset.menuAction)
    }));
  });
  if (overlay.classList.contains("cosmic-menu")) {
    panel.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        closeMenu({ restoreFocus: false, onClosed: () => window.location.assign(link.href) });
      });
    });
  } else {
    panel.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener("click", () => closeMenu({ restoreFocus: false })));
  }
  document.addEventListener("owa:search-opened", () => closeMenu({ restoreFocus: false }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) closeMenu();
  });
}
