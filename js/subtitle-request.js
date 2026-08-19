import { ownerProfileUrl } from "./profile-config.js";
import { getFocusableElements, keepFocusInside, setScrollLock } from "./utils.js";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function cleanMessageValue(value) {
  return String(value).trim().replace(/\s+/g, " ");
}

function getTelegramProfileUrl() {
  try {
    const url = new URL(ownerProfileUrl);
    const host = url.hostname.toLowerCase();
    const isTelegram = host === "t.me" || host === "telegram.me" || host.endsWith(".t.me");
    return url.protocol === "https:" && isTelegram ? url : null;
  } catch {
    return null;
  }
}

export function buildSubtitleRequestMessage(requesterName, animeName) {
  return [
    "👑 OUR WORLD ANIME",
    "",
    "💜 داواکاری نوێی ژێرنوسکردن",
    "",
    "👤 ناوی داواکەر:",
    cleanMessageValue(requesterName),
    "",
    "🎬 ناوی ئەنیمی:",
    cleanMessageValue(animeName),
    "",
    "✨ داواکاری ژێرنوسی کوردی بۆ ئەم ئەنیمییە."
  ].join("\n");
}

export function initSubtitleRequest() {
  const trigger = document.querySelector("[data-subtitle-request-open]");
  const overlay = document.querySelector("[data-subtitle-request-overlay]");
  const dialog = overlay?.querySelector(".subtitle-request-dialog");
  const closeButtons = [...(overlay?.querySelectorAll("[data-subtitle-request-close]") ?? [])];
  const form = overlay?.querySelector("[data-subtitle-request-form]");
  const requesterInput = form?.elements.namedItem("requesterName");
  const animeInput = form?.elements.namedItem("animeName");
  const imageInput = overlay?.querySelector("[data-subtitle-image-input]");
  const previewImage = overlay?.querySelector("[data-subtitle-image]");
  const previewEmpty = overlay?.querySelector("[data-subtitle-image-empty]");
  const removeImageButton = overlay?.querySelector("[data-subtitle-image-remove]");
  const imageName = overlay?.querySelector("[data-subtitle-image-name]");
  const status = overlay?.querySelector("[data-subtitle-request-status]");

  if (!trigger || !overlay || !dialog || !form || !(requesterInput instanceof HTMLInputElement) || !(animeInput instanceof HTMLInputElement) || !(imageInput instanceof HTMLInputElement) || !previewImage || !previewEmpty || !removeImageButton || !imageName || !status) return;

  const telegramProfile = getTelegramProfileUrl();
  let returnFocus = null;
  let previewUrl = "";

  const setFieldError = (input, message) => {
    const error = form.querySelector(`[data-error-for="${input.name}"]`);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message;
  };

  const clearStatus = () => {
    status.textContent = "";
    status.dataset.state = "";
  };

  const releasePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = "";
    previewImage.removeAttribute("src");
    previewImage.hidden = true;
    previewEmpty.hidden = false;
    removeImageButton.hidden = true;
    imageName.textContent = "";
  };

  const resetForm = () => {
    form.reset();
    setFieldError(requesterInput, "");
    setFieldError(animeInput, "");
    clearStatus();
    releasePreview();
  };

  const closeDialog = ({ restoreFocus = true } = {}) => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    setScrollLock(false);
    resetForm();
    if (restoreFocus && returnFocus instanceof HTMLElement) returnFocus.focus();
  };

  const openDialog = () => {
    returnFocus = trigger;
    overlay.hidden = false;
    setScrollLock(true);
    requestAnimationFrame(() => requesterInput.focus());
  };

  const handleImage = () => {
    clearStatus();
    const file = imageInput.files?.[0];
    releasePreview();
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      imageInput.value = "";
      status.textContent = "تکایە تەنها وێنە هەڵبژێرە.";
      status.dataset.state = "error";
      return;
    }

    previewUrl = URL.createObjectURL(file);
    previewImage.src = previewUrl;
    previewImage.hidden = false;
    previewEmpty.hidden = true;
    removeImageButton.hidden = false;
    imageName.textContent = file.name;
  };

  const submitRequest = (event) => {
    event.preventDefault();
    clearStatus();

    const requesterName = cleanMessageValue(requesterInput.value);
    const animeName = cleanMessageValue(animeInput.value);
    const requesterError = requesterName ? "" : "تکایە ناوی خۆت بنووسە.";
    const animeError = animeName ? "" : "تکایە ناوی ئەنیمییەکە بنووسە.";

    setFieldError(requesterInput, requesterError);
    setFieldError(animeInput, animeError);

    if (requesterError || animeError) {
      status.textContent = "تکایە خانە پێویستەکان پڕ بکەرەوە.";
      status.dataset.state = "error";
      (requesterError ? requesterInput : animeInput).focus();
      return;
    }

    if (!telegramProfile) {
      status.textContent = "بەستەری KING لە ئێستادا بەردەست نییە.";
      status.dataset.state = "error";
      return;
    }

    const draftUrl = new URL(telegramProfile.href);
    draftUrl.searchParams.set("text", buildSubtitleRequestMessage(requesterName, animeName));
    status.textContent = "داواکارییەکەت ئامادەیە 💜";
    status.dataset.state = "success";

    const telegramWindow = window.open(draftUrl.href, "_blank");
    if (telegramWindow) {
      telegramWindow.opener = null;
    } else {
      window.location.assign(draftUrl.href);
    }
  };

  trigger.addEventListener("click", openDialog);
  closeButtons.forEach((button) => button.addEventListener("click", () => closeDialog()));
  requesterInput.addEventListener("input", () => setFieldError(requesterInput, ""));
  animeInput.addEventListener("input", () => setFieldError(animeInput, ""));
  imageInput.addEventListener("change", handleImage);
  removeImageButton.addEventListener("click", () => {
    imageInput.value = "";
    releasePreview();
    imageInput.focus();
  });
  form.addEventListener("submit", submitRequest);
  dialog.addEventListener("keydown", (event) => keepFocusInside(event, dialog));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) closeDialog();
  });
  document.addEventListener("owa:menu-opened", () => closeDialog({ restoreFocus: false }));
  document.addEventListener("owa:search-opened", () => closeDialog({ restoreFocus: false }));
}
