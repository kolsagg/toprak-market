import {CacheShort, createWithCache} from '@shopify/hydrogen';

/**
 * Judge.me yorumları (yalnız sunucu). Özel API token'ı tarayıcıya asla gitmez;
 * istemciye yalnız aşağıdaki `PublicReview` biçimi döner (e-posta, telefon,
 * ip, etiket ve yorumcu kimliği çıkarılır).
 */
export type PublicReview = {
  id: number;
  rating: number;
  title: string;
  body: string;
  authorName: string;
  createdAt: string;
  pictures: string[];
};

const API = 'https://api.judge.me/api/v1';

type CacheDeps = {
  waitUntil?: (promise: Promise<unknown>) => void;
  request: Request;
};

type JudgemePicture = {
  hidden?: boolean;
  urls?: {compact?: string; original?: string};
};
type JudgemeReview = {
  id: number;
  rating: number;
  title?: string | null;
  body?: string | null;
  published?: boolean;
  hidden?: boolean;
  created_at?: string;
  reviewer?: {name?: string | null};
  pictures?: JudgemePicture[];
};

/**
 * KVKK: "Ayşe Kaya" -> "Ayşe K.", "Mehmet Ali Yılmaz" -> "Mehmet Ali Y.",
 * tek sözcük olduğu gibi kalır, boş -> "".
 */
export function shortAuthorName(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? '';
  const initial = Array.from(parts[parts.length - 1])[0].toLocaleUpperCase(
    'tr-TR',
  );
  return `${parts.slice(0, -1).join(' ')} ${initial}.`;
}

export function toPublicReview(r: JudgemeReview): PublicReview {
  return {
    id: r.id,
    rating: Math.max(0, Math.min(5, Number(r.rating) || 0)),
    title: r.title ?? '',
    body: r.body ?? '',
    authorName: shortAuthorName(r.reviewer?.name),
    createdAt: r.created_at ?? '',
    pictures: (r.pictures ?? [])
      .filter((p) => !p.hidden)
      .map((p) => p.urls?.compact ?? p.urls?.original ?? '')
      .filter((u) => u.startsWith('https://')),
  };
}

async function getJson(url: string): Promise<unknown | null> {
  const res = await fetch(url, {signal: AbortSignal.timeout(2500)});
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Judge.me ${res.status}`);
  return res.json();
}

/**
 * Ürünün yayınlanmış Judge.me yorumları. Env eksikse ya da herhangi bir hata
 * olursa `[]` döner; sayfa asla bozulmaz. Sonuç (PII'sız) kısa süre önbelleğe
 * alınır.
 */
export async function getJudgemeReviews(
  env: Pick<Env, 'JUDGEME_SHOP_DOMAIN' | 'JUDGEME_PRIVATE_API_TOKEN'>,
  deps: CacheDeps,
  productGid: string,
): Promise<PublicReview[]> {
  const shop = env.JUDGEME_SHOP_DOMAIN;
  const token = env.JUDGEME_PRIVATE_API_TOKEN;
  const externalId = productGid.split('/').pop();
  if (!shop || !token || !externalId) return [];

  try {
    const cache = await caches.open('hydrogen');
    const withCache = createWithCache({
      cache,
      waitUntil: deps.waitUntil ?? (() => {}),
      request: deps.request,
    });
    return await withCache.run(
      {
        cacheKey: ['judgeme-reviews', shop, externalId],
        cacheStrategy: CacheShort(),
        shouldCacheResult: () => true,
      },
      async () => {
        const auth = `shop_domain=${encodeURIComponent(shop)}&api_token=${encodeURIComponent(token)}`;
        // Judge.me'de olmayan ürün 404 döner: yorum yok say (önbelleğe girer).
        const mapped = (await getJson(
          `${API}/products/-1?${auth}&external_id=${encodeURIComponent(externalId)}`,
        )) as {product?: {id?: number}} | null;
        const judgemeId = mapped?.product?.id;
        if (!judgemeId) return [];
        // shortcut: yalnız ilk 100 yorum çekilir, ürün başına 100+ yorum olunca sayfalama ekle
        const list = (await getJson(
          `${API}/reviews?${auth}&per_page=100&product_id=${judgemeId}`,
        )) as {reviews?: JudgemeReview[]} | null;
        return (list?.reviews ?? [])
          .filter((r) => r.published && !r.hidden)
          .map(toPublicReview);
      },
    );
  } catch (error) {
    // Token URL'de olabilir; yalnız mesajı logla.
    console.error(
      'Judge.me yorumları alınamadı:',
      error instanceof Error ? error.message : 'bilinmeyen hata',
    );
    return [];
  }
}

/** `reviews.rating` (JSON) + `reviews.rating_count` metafield'larını okur. */
export function parseRatingMetafields(
  ratingValue?: string | null,
  countValue?: string | null,
): {rating: number; count: number} | null {
  try {
    const rating = Number(
      (JSON.parse(ratingValue ?? '') as {value?: string}).value,
    );
    const count = Number(countValue);
    if (!(rating > 0) || !(count > 0)) return null;
    return {rating: Math.round(rating * 10) / 10, count: Math.floor(count)};
  } catch {
    return null;
  }
}
