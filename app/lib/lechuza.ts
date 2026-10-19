/** Lechuza Türkiye alt sitesi: ürünler aynı Shopify mağazasında, yalnız
 * /lechuzaturkiye altında görünür; Toprak Market vitrininde hiçbir listede çıkmaz. */

/** Shopify'daki vendor değeri. Tüm Lechuza ürünleri bununla yüklendi. */
export const LECHUZA_VENDOR = 'Lechuza';

/** Alt sitenin kök yolu (locale öneki olmadan). */
export const LECHUZA_BASE_PATH = '/lechuzaturkiye';

/** Lechuza ürün detay yolu. Ana sitedeki /products/<handle> buraya yönlenir. */
export function lechuzaProductPath(handle: string, pathPrefix = ''): string {
  return `${pathPrefix}${LECHUZA_BASE_PATH}/urun/${handle}`;
}

/** `products(query:)` için sunucu tarafı dışlama. Canlı Storefront API'de
 * doğrulandı (2026-10-19). `search(query:)` içinde KULLANMA: orada terimi
 * bozuyor, arama sonuçları istemci tarafında `isLechuza` ile süzülür. */
export const LECHUZA_EXCLUDE_QUERY = `-vendor:${LECHUZA_VENDOR}`;

/** `products(query:)` için yalnız Lechuza ürünlerini seçen filtre. */
export const LECHUZA_ONLY_QUERY = `vendor:${LECHUZA_VENDOR}`;

/** Import CSV'si her Lechuza ürününe 'lechuza-' önekli handle verir. Yalnız
 * vendor bilgisi taşımayan yerel depolama kayıtlarını süzmek için kullanılır. */
export const LECHUZA_HANDLE_PREFIX = 'lechuza-';

/** Vendor karşılaştırması büyük/küçük harf ve baştaki/sondaki boşluğa duyarsızdır. */
export function isLechuza(product: {vendor?: string | null}): boolean {
  return product.vendor?.trim().toLowerCase() === LECHUZA_VENDOR.toLowerCase();
}

/** Lechuza koleksiyonu mu (handle ya da başlıkta 'lechuza' geçer). Ana sitenin
 * koleksiyon listelerinde çıkmaz. */
export function isLechuzaCollection(c: {
  handle: string;
  title?: string | null;
}): boolean {
  return (
    c.handle.toLowerCase().includes('lechuza') ||
    (c.title?.toLowerCase().includes('lechuza') ?? false)
  );
}

/** Yol (locale önekli ya da öneksiz) Lechuza alt sitesine mi ait. */
export function isLechuzaPath(pathname: string): boolean {
  return /^\/(?:[a-z]{2}-[a-z]{2}\/)?lechuzaturkiye(?:\/|$)/i.test(pathname);
}
