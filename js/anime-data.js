import { resolveProjectPath } from "./utils.js";

let payloadRequest;

export function getAnimePayload() {
  if (!payloadRequest) {
    payloadRequest = fetch(resolveProjectPath("data/anime.json"), { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`Anime data returned ${response.status}`);
        return response.json();
      })
      .then((payload) => ({
        ...payload,
        anime: Array.isArray(payload.anime) ? payload.anime : [],
        unverifiedFields: Array.isArray(payload.unverifiedFields) ? payload.unverifiedFields : []
      }));
  }
  return payloadRequest;
}

export function getAnimeCatalog() {
  return getAnimePayload().then((payload) => payload.anime);
}

/** Data is loaded lazily only on pages that contain anime UI. */
export function initAnimeData() {
  const needsCatalog = document.querySelector("[data-anime-section], [data-search-results], [data-anime-page]");
  if (!needsCatalog) return;
}
