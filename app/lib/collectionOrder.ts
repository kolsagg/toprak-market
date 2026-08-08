/**
 * Fixed merchant-preferred order for the category collections shown in the
 * header "Kategoriler" panel, the search empty state and the home category
 * showcase. The Storefront `collections` query can't return a custom manual
 * order, so we sort client-side by handle. Collections that aren't listed keep
 * their original (title-sorted) order after the known ones.
 */
export const PREFERRED_COLLECTION_HANDLES = [
  'tm-toprak-duzenleyiciler', // TM Toprak Düzenleyiciler
  'profesyonel-taze-toprak-serisi', // Profesyonel Taze Toprak Serisi
  'hidroponik', // Hidroponik
  'gubre', // Gübre
  'dekoratif-saksilar', // Dekoratif Saksılar
];

/**
 * The sale collection. It is pinned to the top of the header "Kategoriler"
 * panel and highlighted, so it is ordered separately from the list above.
 */
export const DISCOUNT_COLLECTION_HANDLE = 'indirimli-urunler';

export function sortCollectionsByPreferredOrder<T extends {handle: string}>(
  collections: T[],
): T[] {
  const rank = (c: T) => {
    const i = PREFERRED_COLLECTION_HANDLES.indexOf(c.handle);
    return i === -1 ? PREFERRED_COLLECTION_HANDLES.length : i;
  };
  // Stable sort keeps unmatched collections in their incoming order.
  return collections
    .map((c, i) => ({c, i}))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
    .map(({c}) => c);
}
