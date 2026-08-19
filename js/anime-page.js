import { getAnimePayload } from "./anime-data.js";
import { renderAnimeCards } from "./anime-cards.js";
import { resolveProjectPath } from "./utils.js";

const statusLabels = {
  ongoing: "بەردەوامە",
  completed: "تەواوبوو"
};

const metaDefinitions = [
  ["year", "ساڵ"],
  ["status", "دۆخ"],
  ["episodeCount", "ئەڵقە"],
  ["quality", "کوالێتی"],
  ["rating", "هەڵسەنگاندن"],
  ["duration", "ماوە"],
  ["ageRating", "تەمەن"],
  ["type", "جۆر"]
];

function hasValue(value) {
  return value !== undefined && value !== null && value !== "";
}

function displayMetaValue(field, value) {
  if (field === "status") return statusLabels[value] ?? value;
  if (field === "episodeCount") return `${value} ئەڵقە`;
  if (field === "rating") return `★ ${value}`;
  return String(value);
}

function renderMetadata(container, anime, unverifiedFields) {
  const fragment = document.createDocumentFragment();
  metaDefinitions.forEach(([field, label]) => {
    if (unverifiedFields.has(field) || !hasValue(anime[field])) return;
    const item = document.createElement("div");
    item.className = "anime-detail-meta__item";
    const term = document.createElement("dt");
    const value = document.createElement("dd");
    term.textContent = label;
    value.textContent = displayMetaValue(field, anime[field]);
    item.append(term, value);
    fragment.append(item);
  });
  container.replaceChildren(fragment);
  container.hidden = !container.children.length;
}

function renderGenres(section, container, anime, unverifiedFields) {
  if (unverifiedFields.has("genres") || !Array.isArray(anime.genres) || !anime.genres.length) {
    section.hidden = true;
    return;
  }
  const fragment = document.createDocumentFragment();
  anime.genres.forEach((genre) => {
    const chip = document.createElement("a");
    chip.className = "detail-genre-chip dragon-fire";
    chip.href = `${resolveProjectPath("pages/genres.html")}?genre=${encodeURIComponent(genre)}`;
    chip.lang = "en";
    chip.dir = "ltr";
    chip.textContent = genre;
    fragment.append(chip);
  });
  container.replaceChildren(fragment);
  section.hidden = false;
}

function createEpisodeCard(episode, anime) {
  const card = document.createElement("article");
  card.className = "episode-card";

  const media = document.createElement("div");
  media.className = "episode-card__media";
  if (episode.thumbnail) {
    const image = document.createElement("img");
    image.src = resolveProjectPath(episode.thumbnail);
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => image.remove(), { once: true });
    media.append(image);
  }
  const number = document.createElement("span");
  number.textContent = hasValue(episode.number) ? String(episode.number).padStart(2, "0") : "—";
  media.append(number);

  const content = document.createElement("div");
  content.className = "episode-card__content";
  const eyebrow = document.createElement("span");
  eyebrow.textContent = hasValue(episode.number) ? `ئەڵقەی ${episode.number}` : "ئەڵقە";
  const title = document.createElement("h3");
  title.textContent = episode.title || `Episode ${episode.number ?? ""}`.trim();
  title.dir = "auto";
  const meta = document.createElement("p");
  meta.textContent = [episode.duration, episode.quality].filter(Boolean).join(" • ");
  meta.hidden = !meta.textContent;
  content.append(eyebrow, title, meta);

  card.append(media, content);
  if (episode.video) {
    const watch = document.createElement("a");
    watch.className = "button button--secondary dragon-fire episode-card__watch";
    watch.href = `${resolveProjectPath("pages/watch.html")}?anime=${encodeURIComponent(anime.slug)}&episode=${encodeURIComponent(episode.number ?? "")}`;
    watch.textContent = "بینین";
    watch.setAttribute("aria-label", `بینینی ${title.textContent}`);
    card.append(watch);
  }
  return card;
}

function renderEpisodes(list, emptyState, anime) {
  const episodes = Array.isArray(anime.episodes) ? anime.episodes : [];
  if (!episodes.length) {
    list.replaceChildren();
    list.hidden = true;
    emptyState.hidden = false;
    return;
  }
  const fragment = document.createDocumentFragment();
  episodes.forEach((episode) => fragment.append(createEpisodeCard(episode, anime)));
  list.replaceChildren(fragment);
  list.hidden = false;
  emptyState.hidden = true;
}

function renderRelated(container, catalog, anime) {
  const selectedIndex = catalog.findIndex((item) => item.slug === anime.slug);
  const ordered = selectedIndex < 0
    ? catalog
    : [...catalog.slice(selectedIndex + 1), ...catalog.slice(0, selectedIndex)];
  renderAnimeCards(container, ordered.filter((item) => item.slug !== anime.slug).slice(0, 5));
}

function setOptionalText(element, value, referenceValue = "") {
  const shouldShow = hasValue(value) && value !== referenceValue;
  element.textContent = shouldShow ? value : "";
  element.hidden = !shouldShow;
}

function renderAnimePage(root, anime, catalog, unverifiedFields) {
  const detail = root.querySelector("[data-anime-detail]");
  const loading = root.querySelector("[data-anime-loading]");
  const error = root.querySelector("[data-anime-error]");
  const displayTitle = anime.titleKurdish || anime.title || anime.titleEnglish;
  const posterPath = anime.posterPath ? resolveProjectPath(anime.posterPath) : "";
  const bannerPath = anime.bannerPath
    ? resolveProjectPath(anime.bannerPath)
    : posterPath;

  document.title = `${displayTitle} | OUR WORLD ANIME`;
  root.querySelector("[data-detail-title]").textContent = displayTitle;
  root.querySelector("[data-detail-title]").lang = anime.titleKurdish ? "ckb" : "en";
  setOptionalText(root.querySelector("[data-detail-english]"), anime.titleEnglish, displayTitle);
  setOptionalText(root.querySelector("[data-detail-japanese]"), anime.titleJapanese, displayTitle);

  const poster = root.querySelector("[data-detail-poster]");
  const posterFallback = root.querySelector("[data-detail-poster-fallback]");
  if (posterPath) {
    poster.src = posterPath;
    poster.alt = `پوستەری ${displayTitle}`;
    poster.style.objectPosition = anime.posterPosition || "center";
    poster.hidden = false;
    posterFallback.hidden = true;
    poster.addEventListener("error", () => {
      poster.hidden = true;
      posterFallback.hidden = false;
    }, { once: true });
  } else {
    poster.hidden = true;
    posterFallback.hidden = false;
  }
  posterFallback.textContent = displayTitle;

  const banner = root.querySelector("[data-detail-banner]");
  if (bannerPath) {
    banner.src = bannerPath;
    banner.alt = "";
    banner.style.objectPosition = anime.bannerPosition || anime.posterPosition || "center";
    banner.hidden = false;
    banner.addEventListener("error", () => banner.remove(), { once: true });
  }

  renderMetadata(root.querySelector("[data-detail-meta]"), anime, unverifiedFields);
  renderGenres(
    root.querySelector("[data-detail-genres-section]"),
    root.querySelector("[data-detail-genres]"),
    anime,
    unverifiedFields
  );

  const story = root.querySelector("[data-detail-story]");
  const description = root.querySelector("[data-detail-description]");
  if (hasValue(anime.description)) {
    description.textContent = anime.description;
    description.dir = "auto";
    story.hidden = false;
  } else {
    story.hidden = true;
  }

  renderEpisodes(
    root.querySelector("[data-episode-list]"),
    root.querySelector("[data-episode-empty]"),
    anime
  );
  renderRelated(root.querySelector("[data-related-grid]"), catalog, anime);

  loading.hidden = true;
  error.hidden = true;
  detail.hidden = false;
}

function showError(root, message) {
  root.querySelector("[data-anime-loading]").hidden = true;
  root.querySelector("[data-anime-detail]").hidden = true;
  const error = root.querySelector("[data-anime-error]");
  error.querySelector("[data-anime-error-message]").textContent = message;
  error.hidden = false;
  document.title = "زنجیرەکە نەدۆزرایەوە | OUR WORLD ANIME";
}

function initBackControl(root) {
  const back = root.querySelector("[data-back-control]");
  back?.addEventListener("click", (event) => {
    let canUseHistory = false;
    try {
      canUseHistory = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin && window.history.length > 1;
    } catch {
      canUseHistory = false;
    }
    if (!canUseHistory) return;
    event.preventDefault();
    window.history.back();
  });
}

function initFavoriteControl(root) {
  const favorite = root.querySelector("[data-favorite-button]");
  if (!favorite) return;
  favorite.addEventListener("click", () => {
    const selected = favorite.getAttribute("aria-pressed") !== "true";
    favorite.setAttribute("aria-pressed", String(selected));
    favorite.classList.toggle("is-selected", selected);
    favorite.querySelector("[data-favorite-label]").textContent = selected ? "لە دڵخوازەکانە" : "زیادکردن بۆ دڵخوازەکان";
  });
}

export function initAnimePage() {
  const root = document.querySelector("[data-anime-page]");
  if (!root) return;
  initBackControl(root);
  initFavoriteControl(root);

  const slug = new URLSearchParams(window.location.search).get("anime")?.trim();
  if (!slug) {
    showError(root, "ناونیشانی زنجیرەکە دیاری نەکراوە.");
    return;
  }

  getAnimePayload()
    .then((payload) => {
      const anime = payload.anime.find((item) => item.slug === slug || item.id === slug);
      if (!anime) {
        showError(root, "زنجیرەکە نەدۆزرایەوە.");
        return;
      }
      renderAnimePage(root, anime, payload.anime, new Set(payload.unverifiedFields));
    })
    .catch(() => showError(root, "داتاکانی زنجیرەکە لە ئێستادا بار نەبوون."));
}
