/** Keep the muted Hero background playing without blocking the Home Page. */
export function initBackgroundVideo() {
  const video = document.querySelector("[data-background-video]");
  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;
  video.setAttribute("muted", "");

  const playback = video.play();
  if (playback && typeof playback.catch === "function") {
    playback.catch((error) => {
      // The existing dark Hero surface remains available if autoplay is restricted.
      console.debug("[OUR WORLD ANIME] Background video autoplay was unavailable.", error);
    });
  }
}
