import {Suspense, startTransition, useRef, useState} from 'react';
import {Await} from 'react-router';
import {RatingStars} from '~/components/folia/RatingStars';
import type {PublicReview} from '~/lib/judgeme';

export type RatingSummary = {rating: number; count: number} | null;

/** Folia ve Lechuza alt sitesi aynı bileşeni farklı sınıflarla kullanır. */
export type ReviewsVariant = 'folia' | 'lechuza';

const STYLES = {
  folia: {
    heading: 'font-display text-[clamp(22px,2.6vw,30px)] font-semibold',
    title: 'font-display text-[16px] font-medium',
    muted: 'font-sans text-folia-mist',
    text: 'font-sans text-neutral-700',
    card: 'border border-neutral-100',
    wrap: 'max-w-[1320px] px-6 py-12 md:px-12',
  },
  lechuza: {
    heading: 'text-[24px] font-bold',
    title: 'text-[16px] font-semibold',
    muted: 'text-lechuza-muted',
    text: 'text-lechuza-graphite',
    card: 'border border-lechuza-line',
    wrap: 'max-w-[1320px] px-4 py-12 md:px-12',
  },
} as const;

/** Başlık altındaki yıldız + puan satırı; `#reviews` bölümüne kaydırır. */
export function ProductRatingRow({
  summary,
  variant = 'folia',
}: {
  summary: RatingSummary;
  variant?: ReviewsVariant;
}) {
  if (!summary) return null;
  return (
    <button
      type="button"
      data-testid="rating-row"
      className="mt-2 flex min-h-[24px] items-center gap-2 self-start"
      onClick={() => {
        document
          .getElementById('reviews')
          ?.scrollIntoView({behavior: 'smooth'});
      }}
    >
      <RatingStars rating={summary.rating} className="text-[16px]" />
      <span
        className={`${STYLES[variant].muted} text-[13px] underline-offset-4 hover:underline`}
      >
        {summary.rating} · {summary.count} değerlendirme
      </span>
    </button>
  );
}

const LONG_BODY = 220;

function ReviewCard({
  r,
  s,
}: {
  r: PublicReview;
  s: (typeof STYLES)[ReviewsVariant];
}) {
  const [open, setOpen] = useState(false);
  const long = r.body.length > LONG_BODY;
  return (
    <li
      className={`${s.card} flex shrink-0 basis-[85%] snap-start flex-col p-5 md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]`}
    >
      <RatingStars rating={r.rating} className="text-[14px]" />
      {r.title && <p className={`mt-1 ${s.title}`}>{r.title}</p>}
      <p
        className={`mt-1 text-[14px] leading-relaxed ${s.text} ${open ? '' : 'line-clamp-5'}`}
      >
        {r.body}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`mt-1 self-start text-[13px] underline underline-offset-4 ${s.muted}`}
        >
          {open ? 'Daha az göster' : 'Devamını oku'}
        </button>
      )}
      {r.pictures.length > 0 && (
        <div className="mt-3 flex gap-2">
          {r.pictures.slice(0, 3).map((url) => (
            <img
              key={url}
              src={url}
              alt=""
              loading="lazy"
              width={56}
              height={56}
              className="h-14 w-14 object-cover"
            />
          ))}
        </div>
      )}
      {r.authorName && (
        <p className={`mt-auto pt-3 text-[13px] italic ${s.muted}`}>
          — {r.authorName}
        </p>
      )}
    </li>
  );
}

export function ProductReviews({
  reviews,
  summary,
  variant = 'folia',
}: {
  reviews: Promise<PublicReview[]>;
  summary: RatingSummary;
  variant?: ReviewsVariant;
}) {
  const s = STYLES[variant];
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [edge, setEdge] = useState({prev: false, next: false});

  const measure = () => {
    const el = trackRef.current;
    if (!el) return;
    const prev = el.scrollLeft > 4;
    const next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdge((e) => (e.prev === prev && e.next === next ? e : {prev, next}));
  };
  const scrollTrack = (dir: 1 | -1) =>
    trackRef.current?.scrollBy({
      left: dir * trackRef.current.clientWidth,
      behavior: 'smooth',
    });

  // Ok düğmeleri yalnız taşma varken görünür (hiç yorum yoksa hiç çıkmaz).
  const arrow = `h-9 w-9 items-center justify-center border text-[18px] disabled:opacity-30 ${s.card}`;
  return (
    <section id="reviews" className={`mx-auto scroll-mt-[120px] ${s.wrap}`}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className={s.heading}>Değerlendirmeler</h2>
        {edge.prev || edge.next ? (
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              aria-label="Önceki yorumlar"
              disabled={!edge.prev}
              onClick={() => scrollTrack(-1)}
              className={`flex ${arrow}`}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Sonraki yorumlar"
              disabled={!edge.next}
              onClick={() => scrollTrack(1)}
              className={`flex ${arrow}`}
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
      {summary ? (
        <div className="mb-6 flex items-center gap-3">
          <RatingStars rating={summary.rating} className="text-[18px]" />
          <span className={`${s.muted} text-[14px]`}>
            {summary.rating} / 5 · {summary.count} değerlendirme
          </span>
        </div>
      ) : null}
      <Suspense fallback={null}>
        <Await resolve={reviews}>
          {(list) =>
            list?.length ? (
              <ul
                data-testid="review-track"
                ref={(node) => {
                  trackRef.current = node;
                  if (node) startTransition(measure);
                }}
                onScroll={measure}
                className="flex snap-x snap-mandatory gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {list.map((r) => (
                  <ReviewCard key={r.id} r={r} s={s} />
                ))}
              </ul>
            ) : (
              <div className={`${s.muted} text-[15px]`}>
                <p>Henüz değerlendirme yok.</p>
                <p className="mt-1 text-[14px]">
                  Ürünü satın alan müşterilerimize teslimattan sonra e-postayla
                  değerlendirme daveti gönderiyoruz.
                </p>
              </div>
            )
          }
        </Await>
      </Suspense>
    </section>
  );
}

type JsonLdProduct = {
  title: string;
  vendor: string;
  description: string;
  handle: string;
  image?: string | null;
  price?: string | null;
  currencyCode?: string | null;
  availableForSale?: boolean;
};

/** Product JSON-LD; `aggregateRating` yalnız yorum sayısı > 0 iken eklenir. */
export function ProductJsonLd({
  product,
  url,
  summary,
}: {
  product: JsonLdProduct;
  url: string;
  summary: RatingSummary;
}) {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    ...(product.image ? {image: [product.image]} : {}),
    description: product.description,
    brand: {'@type': 'Brand', name: product.vendor},
    // Fiyat yoksa ya da sıfırsa geçersiz Offer yayınlanmaz.
    ...(Number(product.price) > 0
      ? {
          offers: {
            '@type': 'Offer',
            url,
            price: product.price,
            priceCurrency: product.currencyCode,
            availability: product.availableForSale
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }
      : {}),
    ...(summary && summary.count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: summary.rating,
            reviewCount: summary.count,
          },
        }
      : {}),
  };
  return (
    <script
      type="application/ld+json"
      // `<` kaçışlanır: açıklama içindeki "</script>" bloğu kapatamasın.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json)
          .replace(/</g, '\\u003c')
          .replace(/\u2028/g, '\\u2028')
          .replace(/\u2029/g, '\\u2029'),
      }}
    />
  );
}
