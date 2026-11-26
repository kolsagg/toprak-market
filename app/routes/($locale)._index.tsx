import {Await, useLoaderData, useRouteLoaderData, Link} from 'react-router';
import type {RootLoader} from '~/root';
import type {Route} from './+types/($locale)._index';
import {Suspense, useState, useEffect} from 'react';
import {Image} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
  DiscountedProductsQuery,
} from 'storefrontapi.generated';
import {ProductCard} from '~/components/ProductCard';
import {Reveal} from '~/components/folia/Reveal';
import {HeroCtaLink} from '~/components/folia/HeroCtaLink';
import {
  PREFERRED_COLLECTION_HANDLES,
  DISCOUNT_COLLECTION_HANDLE,
  sortCollectionsByPreferredOrder,
} from '~/lib/collectionOrder';
import {
  getHomeSections,
  type HomeSection,
} from '~/lib/homeSections';
import {
  SOIL_MIX_COLLECTION_HANDLES,
  SOIL_MIX_INGREDIENT_TAG,
} from '~/lib/soilMix';
import {
  isLechuza,
  isLechuzaCollection,
  LECHUZA_EXCLUDE_QUERY,
} from '~/lib/lechuza';
import {COMPANY} from '~/lib/company';
import {SoilMixPromo} from '~/components/folia/SoilMixPromo';
import {LechuzaPromo} from '~/components/folia/LechuzaPromo';
import {CategoryIconGrid} from '~/components/folia/CategoryIconGrid';
import {AnnouncementMarquee} from '~/components/folia/AnnouncementMarquee';

const META_DESCRIPTION =
  'Toprak Market; torf, perlit, gübre, saksı ve bahçe ürünleri sunan bağımsız bir online tarım ve bahçe mağazasıdır. Türkiye geneline hızlı kargo.';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Toprak Market | Tarım & Bahçe Market'},
    {name: 'description', content: META_DESCRIPTION},
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'OnlineStore',
        name: COMPANY.brand,
        url: `https://${COMPANY.website}`,
        description: META_DESCRIPTION,
        email: COMPANY.email,
        telephone: `+${COMPANY.whatsapp}`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'İncirlipınar Mahallesi 1221/1 Sokak No:6 Daire:1',
          addressLocality: 'Pamukkale',
          addressRegion: 'Denizli',
          addressCountry: 'TR',
        },
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const [{collections}, homeSections] = await Promise.all([
    context.storefront.query(FEATURED_COLLECTION_QUERY),
    // Editable home content — falls back to static text when the `home_section`
    // metaobject type is not defined yet.
    getHomeSections(context.storefront),
  ]);

  // The soil-mix ingredient collections are building blocks, not browsable
  // categories — keep them out of the homepage collection showcase.
  const orderedCollections = sortCollectionsByPreferredOrder(
    collections.nodes,
  ).filter(
    (collection) =>
      !SOIL_MIX_COLLECTION_HANDLES.includes(collection.handle) &&
      !isLechuzaCollection(collection),
  );

  return {
    featuredCollection: orderedCollections[0],
    collections: orderedCollections,
    homeSections,
  };
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY, {
      // Mix ingredients are building blocks, not standalone catalog products.
      // Lechuza ürünleri yalnız /lechuzaturkiye alt sitesinde görünür.
      variables: {
        query: `-tag:${SOIL_MIX_INGREDIENT_TAG} ${LECHUZA_EXCLUDE_QUERY}`,
      },
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  // Discounted products come from a dedicated merchant collection; the section
  // hides itself when the collection is missing or empty.
  const discountedProducts = context.storefront
    .query(DISCOUNTED_PRODUCTS_QUERY, {
      variables: {handle: DISCOUNT_COLLECTION_HANDLE},
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {recommendedProducts, discountedProducts};
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const sections = data.homeSections;
  const heroes = pickHeroes(sections);
  return (
    <div>
      <HeroSlider heroes={heroes} collection={data.featuredCollection} />
      <AnnouncementMarquee announcements={rootData?.announcements} />
      <Reveal>
        <CategoryIconGrid />
      </Reveal>
      <Reveal>
        <SoilMixPromo />
      </Reveal>
      <Reveal>
        <LechuzaPromo />
      </Reveal>
      <Reveal>
        <ProductGrid products={data.recommendedProducts} />
      </Reveal>
      <Reveal>
        <CategoryShowcase collections={data.collections} />
      </Reveal>
      <Reveal>
        <DiscountedProducts products={data.discountedProducts} />
      </Reveal>
    </div>
  );
}

/**
 * Hero slides are `home_section` entries whose type is `hero` — merchants also
 * number extra slides (`hero2`, `hero3`, …) in admin, so accept the suffix
 * instead of silently dropping every slide but the first.
 */
function pickHeroes(sections: HomeSection[]): HomeSection[] {
  return sections.filter((s) => /^hero\d*$/.test(s.type));
}

// Shown behind the hero when the featured collection has no image of its own.
const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1920&q=70';

/**
 * Hero as an auto-rotating slider. Each slide is a `home_section` entry of type
 * `hero` (ordered by position), so the merchant can run several campaigns at
 * once. Falls back to one default slide when no hero entry exists. Each slide
 * can carry its own `image`; empty images fall back to DEFAULT_HERO_IMAGE.
 */
function HeroSlider({
  heroes,
  collection,
}: {
  heroes: HomeSection[];
  collection?: FeaturedCollectionFragment;
}) {
  const slides: Array<HomeSection | undefined> = heroes.length
    ? heroes
    : [undefined];
  const count = slides.length;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [count]);

  const go = (n: number) => setIndex(((n % count) + count) % count);

  // svh on mobile so browser chrome doesn't overshoot the viewport.
  return (
    <section className="relative min-h-[60svh] overflow-hidden bg-folia-teal md:min-h-[75vh]">
      {slides.map((s, i) => (
        <HeroSlide
          key={i}
          section={s}
          collection={collection}
          active={i === index}
        />
      ))}

      {count > 1 && (
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
          <HeroArrow dir="prev" onClick={() => go(index - 1)} />
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}. kampanya`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
          <HeroArrow dir="next" onClick={() => go(index + 1)} />
        </div>
      )}
    </section>
  );
}

function HeroSlide({
  section,
  collection,
  active,
}: {
  section?: HomeSection;
  collection?: FeaturedCollectionFragment;
  active: boolean;
}) {
  const shopHref =
    section?.ctaUrl ||
    (collection ? `/collections/${collection.handle}` : '/collections/all');
  // Copy comes only from the metaobject — no static fallback, empty stays empty.
  const eyebrow = section?.eyebrow ?? '';
  const heading = section?.heading ?? '';
  const ctaLabel = section?.ctaLabel ?? '';
  const image = section?.imageUrl || DEFAULT_HERO_IMAGE;

  return (
    <div
      aria-hidden={!active}
      className={`absolute inset-0 flex items-center transition-opacity duration-700 ${
        active ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Letterbox fill: a blurred cover copy of the same artwork fills any
          space left around the uncropped (object-contain) banner. */}
      <img
        src={image}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl brightness-[.6]"
        loading="eager"
      />
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-contain"
        loading="eager"
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(20,18,15,.62) 0%, rgba(20,18,15,.3) 52%, rgba(20,18,15,.05) 100%)',
        }}
      />
      <div className="relative z-10 mx-auto w-full max-w-[1560px] px-6 md:px-12">
        {eyebrow && (
          <p className="mb-3 font-sans text-[12px] font-medium tracking-[0.32em] text-white md:mb-4 md:text-[14px]">
            {eyebrow}
          </p>
        )}
        {heading && (
          <h1 className="m-0 max-w-[760px] font-display text-[clamp(22px,4.4vw,60px)] font-semibold leading-[1.15] text-white text-pretty md:leading-[1.1]">
            {heading}
          </h1>
        )}
        {ctaLabel && (
          <HeroCtaLink
            to={shopHref}
            className="mt-6 inline-block pb-2 font-sans text-[13px] font-medium tracking-[0.18em] text-white md:mt-9 md:text-[14px]"
          >
            {ctaLabel}
            <svg width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="1.6">
              <line x1="0" y1="7" x2="22" y2="7" />
              <path d="M16 2 L22 7 L16 12" />
            </svg>
          </HeroCtaLink>
        )}
      </div>
    </div>
  );
}

function HeroArrow({
  dir,
  onClick,
}: {
  dir: 'prev' | 'next';
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === 'prev' ? 'Önceki kampanya' : 'Sonraki kampanya'}
      className="flex h-7 w-7 items-center justify-center text-white/60 transition hover:text-white"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {dir === 'prev' ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
      </svg>
    </button>
  );
}

function ProductGrid({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section className="mx-auto max-w-[1320px] px-6 pt-14 pb-8 md:px-12">
      <Suspense fallback={<GridSkeleton />}>
        <Await resolve={products}>
          {(response) => (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
              {response?.products.nodes.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </Await>
      </Suspense>
      <div className="mt-12 flex justify-center">
        <Link
          to="/collections/all"
          prefetch="intent"
          className="folia-soft border-2 border-folia-ink bg-folia-ink/80 px-[44px] py-[14px] font-sans text-[13px] font-semibold uppercase tracking-[0.18em] text-white"
        >
          Tümünü Gör
        </Link>
      </div>
    </section>
  );
}

/**
 * "İndirimli Ürünler" — products from the merchant's discount collection, shown
 * with their struck-through original price (ProductCard reads compareAtPrice).
 * Renders nothing when the collection is missing or empty.
 */
function DiscountedProducts({
  products,
}: {
  products: Promise<DiscountedProductsQuery | null>;
}) {
  return (
    <Suspense fallback={null}>
      <Await resolve={products}>
        {(response) => {
          // Savunmacı: Lechuza ürünü bu koleksiyona elle eklenirse de gizle.
          const nodes = (response?.collection?.products.nodes ?? []).filter(
            (product) => !isLechuza(product),
          );
          if (!nodes.length) return null;
          return (
            <section className="mx-auto max-w-[1320px] px-6 pt-6 pb-8 md:px-12">
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="m-0 font-display text-[clamp(22px,3vw,32px)] font-semibold">
                  İndirimli Ürünler
                </h2>
                <Link
                  to={`/collections/${DISCOUNT_COLLECTION_HANDLE}`}
                  prefetch="intent"
                  className="shrink-0 font-sans text-[13px] font-medium tracking-[0.12em] text-folia-mist underline-offset-4 transition hover:text-folia-teal hover:underline"
                >
                  TÜMÜNÜ GÖR
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
                {nodes.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        }}
      </Await>
    </Suspense>
  );
}

// Distinct fallback image per collection, shown when the Shopify collection
// has no image of its own. Matched by title/handle keyword so the picture fits
// the category regardless of ordering; unmatched collections fall back by index.
const CATEGORY_IMAGE_RULES: Array<[RegExp, string]> = [
  [/hidroponik/i, 'photo-1592982537447-7440770cbfc9'],
  [/gübre|gubre/i, 'photo-1574943320219-553eb213f72d'],
  [/düzenleyici|duzenleyici/i, 'photo-1560493676-04071c5f467b'],
  [/taze toprak|toprak serisi/i, 'photo-1466692476868-aef1dfb1e735'],
  [/saksı|saksi|dekoratif/i, 'photo-1416879595882-3373a0480b5b'],
];
const CATEGORY_IMAGE_POOL = CATEGORY_IMAGE_RULES.map(([, id]) => id);

function categoryFallbackImage(
  c: FeaturedCollectionFragment,
  index: number,
): string {
  const match = CATEGORY_IMAGE_RULES.find(
    ([re]) => re.test(c.title) || re.test(c.handle),
  );
  const id = match?.[1] ?? CATEGORY_IMAGE_POOL[index % CATEGORY_IMAGE_POOL.length];
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=960&q=70`;
}

function CategoryShowcase({
  collections,
}: {
  collections: FeaturedCollectionFragment[];
}) {
  // Show only the merchant-preferred 5 categories, in that fixed order — the
  // incoming list is already sorted by sortCollectionsByPreferredOrder, so a
  // filter against the same handle list is enough.
  const items = collections.filter((c) =>
    PREFERRED_COLLECTION_HANDLES.includes(c.handle),
  );
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  const current = items[active] ?? items[0];
  return (
    <section
      aria-label="Kategoriler"
      className="grid grid-cols-1 md:grid-cols-2"
    >
      <div className="relative min-h-[340px] overflow-hidden bg-folia-teal/10 md:min-h-[460px]">
        {items.map((c, i) =>
          c.image ? (
            <Image
              key={c.id}
              data={c.image}
              sizes="50vw"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                i === active ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <img
              key={c.id}
              src={categoryFallbackImage(c, i)}
              alt=""
              aria-hidden
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                i === active ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ),
        )}
      </div>
      <div className="flex flex-col justify-center bg-folia-teal px-8 py-16 text-white md:px-[80px]">
        <div className="font-display text-[clamp(24px,3vw,34px)] font-semibold leading-snug">
          {items.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-handle={c.handle}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={`block text-left transition-opacity ${
                i === active ? 'opacity-100' : 'opacity-45 hover:opacity-80'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
        <p className="mt-8 max-w-[460px] font-sans text-[15px] leading-loose text-white/90">
          Bahçenizin her köşesi için özenle seçilmiş ürünler. Bir kategoriye göz
          atın, size en uygun olanı keşfedin.
        </p>
        <Link
          to={`/collections/${current.handle}`}
          prefetch="intent"
          className="folia-soft [--shine:#3a8a7d73] [--fill:#fff] mt-10 self-start border-2 border-white bg-white/80 px-[36px] py-[14px] font-sans text-[13px] font-semibold tracking-[0.2em] text-folia-teal"
        >
          KOLEKSİYONU GÖR
        </Link>
      </div>
    </section>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({length: 5}).map((_, i) => (
        <div
          key={i}
          className="aspect-[4/5] w-full animate-pulse bg-neutral-100"
        />
      ))}
    </div>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    image {
      id
      url
      altText
      width
      height
    }
    handle
  }
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 100, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...FeaturedCollection
      }
    }
  }
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      availableForSale
    }
  }
  query RecommendedProducts (
    $country: CountryCode
    $language: LanguageCode
    $query: String
  ) @inContext(country: $country, language: $language) {
    products(first: 5, sortKey: UPDATED_AT, reverse: true, query: $query) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;

const DISCOUNTED_PRODUCTS_QUERY = `#graphql
  fragment DiscountProduct on Product {
    id
    title
    handle
    vendor
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      availableForSale
    }
  }
  query DiscountedProducts(
    $country: CountryCode
    $language: LanguageCode
    $handle: String!
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 10) {
        nodes {
          ...DiscountProduct
        }
      }
    }
  }
` as const;
