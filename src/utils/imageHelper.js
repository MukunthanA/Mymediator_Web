/**
 * Utility to get optimized, reduced-size thumbnail URLs for listing pages and cards.
 * Uses the Cloudflare-backed open-source image CDN (wsrv.nl).
 * Original full-size images are preserved for detail pages.
 */

export const getThumbnailUrl = (url, options = {}) => {
  if (!url || typeof url !== "string") return "";

  const trimmed = url.trim();
  if (!trimmed) return "";

  // Do not proxy local assets, SVGs, data URLs, or blob URLs
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("./") ||
    trimmed.includes("localhost") ||
    trimmed.includes("127.0.0.1") ||
    trimmed.endsWith(".svg") ||
    trimmed.includes("wsrv.nl")
  ) {
    return trimmed;
  }

  // Only proxy valid external HTTP/HTTPS URLs
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return trimmed;
  }

  const {
    width = 400,
    quality = 75,
    height,
    fit = "cover",
    format = "webp",
  } = options;

  let proxyUrl = `https://wsrv.nl/?url=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}&output=${format}&fit=${fit}`;
  if (height) {
    proxyUrl += `&h=${height}`;
  }

  return proxyUrl;
};
