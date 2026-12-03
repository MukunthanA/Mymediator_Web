const PRODUCT_CARD_PREFIX = "[[PRODUCT_CARD:";
const PRODUCT_CARD_REGEX = /^\[\[PRODUCT_CARD:([\s\S]*?)\]\]\s*/;

/**
 * Encodes a product card metadata object into a message prefix.
 */
export function encodeProductCardMessage(product, messageText) {
  if (!product || (!product.name && !product.image)) {
    return messageText;
  }
  const payload = {
    id: product.id ? String(product.id) : "",
    name: product.name ? String(product.name) : "Listing",
    price: product.price ? String(product.price) : "",
    image: product.image ? String(product.image) : "",
    url: product.url ? String(product.url) : "",
  };
  const encoded = `${PRODUCT_CARD_PREFIX}${JSON.stringify(payload)}]]`;
  return messageText ? `${encoded}\n${messageText}` : encoded;
}

/**
 * Extracts optional product card metadata and plain text from a chat message.
 */
export function parseProductCardMessage(rawText) {
  if (typeof rawText !== "string") {
    return { productCard: null, text: "" };
  }
  const match = rawText.match(PRODUCT_CARD_REGEX);
  if (!match) {
    return { productCard: null, text: rawText };
  }
  try {
    const productCard = JSON.parse(match[1]);
    const text = rawText.slice(match[0].length);
    return { productCard, text };
  } catch {
    return { productCard: null, text: rawText };
  }
}

/**
 * Returns a clean single-line preview string for conversation lists.
 */
export function getPlainMessagePreview(rawText) {
  const { productCard, text } = parseProductCardMessage(rawText);
  if (text && text.trim()) return text.trim();
  if (productCard?.name) return `Enquiry: ${productCard.name}`;
  return "";
}
