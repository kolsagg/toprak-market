/**
 * Fixed merchant-preferred order for the category collections shown in the
 * header "Kategoriler" panel, the search empty state and the home category
 * showcase. The Storefront `collections` query can't return a custom manual
 * order, so we sort client-side by title keyword. Collections that don't match
 * any rule keep their original order after the known ones.
 */
const PREFERRED_ORDER: RegExp[] = [
  /toprak düzenleyici/i, // PM Toprak Düzenleyiciler
  /taze toprak|toprak serisi/i, // Profesyonel Taze Toprak Serisi
  /hidroponik/i,
  /gübre|gubre/i,
  /dekoratif|saksı|saksi/i,
];

export function sortCollectionsByPreferredOrder<T extends {title: string}>(
  collections: T[],
): T[] {
  const rank = (c: T) => {
    const i = PREFERRED_ORDER.findIndex((re) => re.test(c.title));
    return i === -1 ? PREFERRED_ORDER.length : i;
  };
  // Stable sort keeps unmatched collections in their incoming order.
  return collections
    .map((c, i) => ({c, i}))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
    .map(({c}) => c);
}
