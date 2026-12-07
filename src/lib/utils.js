export const PRODUCT_ASSETS = {
  "Balanced Plant Food": ["Gemini_Generated_Image_htu625htu625htu6.jpeg"],
  "Matte Watering Can": ["Gemini_Generated_Image_ets1w0ets1w0ets1.jpeg"],
  "Minimal Ceramic Pot": ["Gemini_Generated_Image_c4ggwuc4ggwuc4gg.jpeg"],
  "Monstera Deliciosa": [
    "Gemini_Generated_Image_5wfruv5wfruv5wfr.jpeg",
    "Gemini_Generated_Image_cytl40cytl40cytl.jpeg",
  ],
  "Pilea Peperomioides": ["Gemini_Generated_Image_e2eq3oe2eq3oe2eq.jpeg"],
  "Plant Care Tool Set": ["Gemini_Generated_Image_jkh8kvjkh8kvjkh8.jpeg"],
  "Snake Plant": ["Gemini_Generated_Image_pe7lv7pe7lv7pe7l.jpeg"],
  "Universal Indoor Plant Mix": ["Gemini_Generated_Image_eyasieeyasieeyas.jpeg"],
};

export const money = (price) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(
    Number(price || 0),
  );

export function reportError(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  const message = typeof error?.message === "string" ? error.message : fallback;
  return message.replace(/^\[.*?\]\s*/, "").slice(0, 260) || fallback;
}

export function productAvailability(product) {
  const stock = Number(product.stock_quantity || 0);
  return stock > 0 ? `${stock} available` : "Currently unavailable";
}

export const pluralProducts = (count) =>
  `${count} ${count === 1 ? "product" : "products"} shown.`;

/* Ordered photo list for a product: bundled local photos first, otherwise
   Supabase Storage images sorted primary-first, then by sort order. */
export function productPhotos(product) {
  const local = PRODUCT_ASSETS[product.name] || [];
  if (local.length)
    return local.map((file) => ({
      src: `/assets/images/${file}`,
      alt: product.name,
    }));
  return [...(product.product_images || [])]
    .filter((image) => image.storage_path)
    .sort(
      (a, b) =>
        Number(b.is_primary) - Number(a.is_primary) ||
        a.sort_order - b.sort_order,
    )
    .map((image) => ({
      path: image.storage_path,
      alt: image.alt_text || product.name,
    }));
}

/* ---- Cart persistence: a separate browser-local key per guest / account ---- */
const cartKey = (owner) => `plant-shop-cart:${owner || "guest"}`;

export function readCart(owner) {
  try {
    const raw = localStorage.getItem(cartKey(owner));
    const saved = raw ? JSON.parse(raw) : {};
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? Object.fromEntries(
          Object.entries(saved).filter(
            ([, qty]) => Number.isInteger(qty) && qty > 0 && qty <= 50,
          ),
        )
      : {};
  } catch {
    return {};
  }
}

export function writeCart(owner, items) {
  try {
    localStorage.setItem(cartKey(owner), JSON.stringify(items));
  } catch {
    // Cart remains usable for this page view when browser storage is unavailable.
  }
}
