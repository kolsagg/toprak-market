/** "Renk" seçenek adından yaklaşık renk. Shopify swatch rengi varsa o önceliklidir. */
const COLOR_MAP: Record<string, string> = {
  slate: '#5b646b',
  white: '#ffffff',
  'sand brown': '#a98467',
  charcoal: '#3a3d40',
  taupe: '#8b7d70',
  'scarlet red': '#c0261f',
  linde: '#9db38a',
  magnolia: '#f2e6df',
  papaya: '#f0974e',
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
): string {
  if (shopifyColor) return shopifyColor;
  return COLOR_MAP[baseColorName(name)] ?? '#bebdbd';
}
