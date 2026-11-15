/** "Renk" seçenek adından renk. Değerler ürün görsellerindeki saksı gövdesinden
 * örneklendi (ada göre tahmin değil). Shopify swatch rengi varsa o önceliklidir. */
const COLOR_MAP: Record<string, string> = {
  slate: '#383c42',
  white: '#ffffff',
  'sand brown': '#b3aca5',
  charcoal: '#505153',
  taupe: '#806f61',
  'scarlet red': '#c0261f',
  linde: '#cac899',
  magnolia: '#ecb6a9',
  papaya: '#f8ae70',
};

/** Mağazada adı görselle uyuşmayan varyantlar: görseldeki renk esas alınır.
 * Anahtar: "<ürün handle>|<küçük harfli seçenek adı>". */
const PRODUCT_OVERRIDES: Record<string, string> = {
  // Görsel açık gri taş dokulu küp (le_13700).
  'lechuza-cube-glossy-14|scarlet red highgloss': '#9b98a0',
  // Görsel koyu grafit taş dokulu küp (le_13702).
  'lechuza-cube-glossy-14|white highgloss (13702)': '#5a5754',
  // Görsel charcoal varyantıyla aynı (le_16023).
  'lechuza-classico-premium-21-ls|scarlet red high gloss': '#505153',
};

/** Ad, rengin yanında yüzey bilgisi ve ürün kodu da taşıyabilir:
 * "White highgloss (13702)", "charcoal metallic", "taupe high gloss". */
function baseColorName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b(high\s*gloss|metallic|matt?e?)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function swatchColor(
  name: string,
  shopifyColor?: string | null,
  handle?: string,
): string {
  if (shopifyColor) return shopifyColor;
  const override = handle
    ? PRODUCT_OVERRIDES[`${handle}|${name.toLowerCase().trim()}`]
    : undefined;
  return override ?? COLOR_MAP[baseColorName(name)] ?? '#bebdbd';
}
