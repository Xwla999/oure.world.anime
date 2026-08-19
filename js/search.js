import { getAnimeCatalog } from "./anime-data.js";
import { renderAnimeCards } from "./anime-cards.js";
import { debounce, getFocusableElements, keepFocusInside, setScrollLock } from "./utils.js";

export function initSearch() {
  const overlay = document.querySelector("[data-search-overlay]");
  const panel = overlay?.querySelector(".search-panel");
  const form = overlay?.querySelector("[data-search-form]");
  const input = overlay?.querySelector("[data-search-input]");
  const results = overlay?.querySelector("[data-search-results]");
  const status = overlay?.querySelector("[data-search-status]");
  const openButtons = [...document.querySelectorAll("[data-search-open]")];
  const closeButtons = [...document.querySelectorAll("[data-search-close]")];
  if (!overlay || !panel || !form || !input || !results || !status || !openButtons.length) return;
  let catalog = [];
  let returnFocus = null;

  getAnimeCatalog().then((anime) => { catalog = anime; }).catch(() => { catalog = []; });

  const clearResults = () => {
    results.replaceChildren();
    status.textContent = "ناوی ئەنیمییەک بنووسە بۆ دەستپێکردن";
  };
  const closeSearch = ({ restoreFocus = true } = {}) => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    input.value = "";
    clearResults();
    setScrollLock(false);
    if (restoreFocus && returnFocus instanceof HTMLElement) returnFocus.focus();
  };
  const openSearch = (button) => {
    returnFocus = button;
    document.dispatchEvent(new CustomEvent("owa:search-opened"));
    overlay.hidden = false;
    setScrollLock(true);
    requestAnimationFrame(() => input.focus());
  };
  const runSearch = debounce(() => {
    const query = input.value.trim().toLocaleLowerCase();
    if (!query) {
      clearResults();
      return;
    }
    const matches = catalog.filter((anime) => [anime.title, anime.titleKurdish, anime.titleEnglish, anime.titleJapanese, ...(anime.genres ?? [])].join(" ").toLocaleLowerCase().includes(query)).slice(0, 8);
    renderAnimeCards(results, matches);
    status.textContent = matches.length ? `${matches.length} ئەنجام دۆزرایەوە` : "هیچ ئەنجامێک نەدۆزرایەوە";
  });

  openButtons.forEach((button) => button.addEventListener("click", () => openSearch(button)));
  closeButtons.forEach((button) => button.addEventListener("click", () => closeSearch()));
  input.addEventListener("input", runSearch);
  form.addEventListener("submit", (event) => { event.preventDefault(); runSearch(); });
  panel.addEventListener("keydown", (event) => keepFocusInside(event, panel));
  document.addEventListener("owa:menu-opened", () => closeSearch({ restoreFocus: false }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) closeSearch();
  });
}
