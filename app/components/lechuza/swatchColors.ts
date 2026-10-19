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

export function swatchColor(
  name: string,
  shopifyColor?: string | null,
): string {
  if (shopifyColor) return shopifyColor;
  return COLOR_MAP[name.trim().toLowerCase()] ?? '#bebdbd';
}
