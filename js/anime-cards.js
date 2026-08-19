import { getAnimeCatalog } from "./anime-data.js";
import { resolveProjectPath } from "./utils.js";

const statusLabels = {
  ongoing: "بەردەوامە",
  completed: "تەواوبوو"
};

function posterHue(id = "owa") {
  return [...id].reduce((total, character) => total + character.charCodeAt(0), 0) % 80 + 255;
}

function initials(title = "OW") {
  return title.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

export function createAnimeCard(anime) {
  const template = document.querySelector("#anime-card-template");
  if (!template) return null;
  const card = template.content.firstElementChild.cloneNode(true);
  const link = card.querySelector("[data-anime-link]");
  const placeholder = card.querySelector(".anime-card__placeholder");
  const poster = card.querySelector("[data-anime-poster]");
  const featuredBadge = card.querySelector("[data-anime-featured]");
  const displayTitle = anime.titleKurdish || anime.title || anime.titleEnglish;
  const secondaryTitle = anime.titleEnglish && anime.titleEnglish !== displayTitle ? anime.titleEnglish : "";
  card.style.setProperty("--poster-hue", posterHue(anime.id));
  card.dataset.animeId = anime.id;
  card.dataset.searchText = [anime.title, anime.titleKurdish, anime.titleEnglish, anime.titleJapanese, ...(anime.genres ?? [])].join(" ").toLocaleLowerCase();
  link.href = `${resolveProjectPath("pages/anime.html")}?anime=${encodeURIComponent(anime.slug)}`;
  if (anime.transitionVideo) link.dataset.transitionVideo = resolveProjectPath(anime.transitionVideo);
  link.setAttribute("aria-label", displayTitle);
  card.querySelector("[data-anime-initials]").textContent = initials(anime.titleEnglish);
  card.querySelector("[data-anime-quality]").textContent = anime.quality || "HD";
  card.querySelector("[data-anime-title]").textContent = displayTitle;
  const englishTitle = card.querySelector("[data-anime-english]");
  englishTitle.textContent = secondaryTitle;
  englishTitle.hidden = !secondaryTitle;
  card.querySelector("[data-anime-year]").textContent = anime.year;
  card.querySelector("[data-anime-episodes]").textContent = `${anime.episodeCount} ئەڵقە`;
  card.querySelector("[data-anime-status]").textContent = statusLabels[anime.status] ?? anime.status;
  card.querySelector("[data-anime-genre]").textContent = (anime.genres ?? []).slice(0, 2).join(" • ");
  card.querySelector("[data-anime-rating]").textContent = Number(anime.rating).toFixed(1);
  if (anime.featured) featuredBadge.hidden = false;
  if (anime.posterPath) {
    poster.src = resolveProjectPath(anime.posterPath);
    poster.alt = `پوستەری ${displayTitle}`;
    poster.style.objectPosition = anime.posterPosition || "center";
    poster.hidden = false;
    placeholder.hidden = true;
  }
  return card;
}

function selectForSection(anime, sectionName) {
  const newest = [...anime].sort((a, b) => b.year - a.year || a.id.localeCompare(b.id));
  const selectors = {
    featured: () => anime.filter((item) => item.featured).slice(0, 6),
    new: () => newest.filter((item) => item.status === "ongoing").slice(0, 6),
    trending: () => anime.filter((item) => item.trending).slice(0, 6),
    "most-watched": () => [...anime].sort((a, b) => b.rating - a.rating).slice(0, 6),
    recent: () => [...anime].reverse().slice(0, 6)
  };
  return (selectors[sectionName] ?? (() => anime.slice(0, 6)))();
}

export function renderAnimeCards(container, anime) {
  if (!container) return;
  const fragment = document.createDocumentFragment();
  anime.forEach((item) => {
    const card = createAnimeCard(item);
    if (card) fragment.append(card);
  });
  container.replaceChildren(fragment);
}

export function initAnimeCards() {
  const sections = [...document.querySelectorAll("[data-anime-section]")];
  if (!sections.length) return;
  getAnimeCatalog()
    .then((anime) => {
      sections.forEach((section) => {
        renderAnimeCards(section.querySelector("[data-anime-grid]"), selectForSection(anime, section.dataset.animeSection));
      });
    })
    .catch(() => {
      sections.forEach((section) => {
        const grid = section.querySelector("[data-anime-grid]");
        if (grid) grid.innerHTML = '<p class="data-message">داتاکان لە ئێستادا بەردەست نین.</p>';
      });
    });
}
