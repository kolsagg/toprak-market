import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/($locale)._index';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {MockShopNotice} from '~/components/MockShopNotice';
import {WishlistButton} from '~/components/folia/WishlistButton';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {Reveal} from '~/components/folia/Reveal';
import {getReviews, type Review} from '~/lib/reviews';
import {
  getHomeSections,
  pickSection,
  pickSections,
  type HomeSection,
} from '~/lib/homeSections';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Folia | Tarım & Bahçe Market'}];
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

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    featuredCollection: collections.nodes[0],
    collections: collections.nodes,
    homeSections,
  };
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  const reviews = getReviews(context.storefront, {first: 20}).catch(() => []);

  return {recommendedProducts, reviews};
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  const sections = data.homeSections;
  const hero = pickSection(sections, 'hero');
  const usps = pickSections(sections, 'usp');
  const giveaway = pickSection(sections, 'giveaway');
  return (
    <div>
      {data.isShopLinked ? null : (
        <div className="px-6 pt-28 md:px-12">
          <MockShopNotice />
        </div>
      )}
      <Hero collection={data.featuredCollection} section={hero} />
      <Reveal>
        <WhyFolia usps={usps} />
      </Reveal>
      <Reveal>
        <ProductGrid products={data.recommendedProducts} />
      </Reveal>
      <Reveal>
        <BirthdayPromo />
      </Reveal>
      <Reveal>
        <Categories collections={data.collections} />
      </Reveal>
      <Reveal>
        <Testimonials reviews={data.reviews} />
      </Reveal>
      <GiveawayMarquee section={giveaway} />
    </div>
  );
}

// Shown behind the hero when the featured collection has no image of its own.
const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1920&q=70';

function Hero({
  collection,
  section,
}: {
  collection?: FeaturedCollectionFragment;
  section?: HomeSection;
}) {
  const image = collection?.image;
  const shopHref =
    section?.ctaUrl ||
    (collection ? `/collections/${collection.handle}` : '/collections/all');
  const eyebrow = section?.eyebrow || 'TARIM VE BAHÇE ARTIK KOLAY';
  const heading =
    section?.heading ||
    'Herkes için tarım ve bahçe, gezegen dostu bir şekilde.';
  const ctaLabel = section?.ctaLabel || 'HEMEN ALIŞVERİŞ';
  return (
    <section className="relative flex min-h-[75vh] items-center overflow-hidden bg-folia-teal">
      {image ? (
        <Image
          data={image}
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover"
          alt={image.altText || 'Folia'}
        />
      ) : (
        <img
          src={DEFAULT_HERO_IMAGE}
          alt="Folia bahçe"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(20,18,15,.62) 0%, rgba(20,18,15,.3) 52%, rgba(20,18,15,.05) 100%)',
        }}
      />
      <div className="relative z-10 mx-auto w-full max-w-[1560px] px-6 md:px-12">
        <p className="mb-4 font-sans text-[14px] font-medium tracking-[0.32em] text-white">
          {eyebrow}
        </p>
        <h1 className="m-0 max-w-[760px] font-display text-[clamp(34px,4.4vw,60px)] font-semibold leading-[1.1] text-white text-pretty">
          {heading}
        </h1>
        <Link
          to={shopHref}
          prefetch="intent"
          className="group mt-9 inline-flex items-center gap-3 border-b-2 border-white pb-2 font-sans text-[14px] font-medium tracking-[0.18em] text-white transition-transform duration-300 hover:-translate-y-[3px]"
        >
          {ctaLabel}
          <svg width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="#fff" strokeWidth="1.6">
            <line x1="0" y1="7" x2="22" y2="7" />
            <path d="M16 2 L22 7 L16 12" />
          </svg>
        </Link>
      </div>
    </section>
  );
}

// Shown when no `home_section` entries of type `usp` exist.
const USPS_FALLBACK = [
  {
    title: 'Eşsiz Kalite',
    body: 'Doğrudan en iyi üreticilerden tedarik ediyoruz; en kaliteli ürünleri en uygun fiyatlarla sunuyoruz.',
  },
  {
    title: 'Kapına Kadar Teslimat',
    body: 'Ürünlerini kapına kadar getiriyoruz. %100 memnun kalmazsan 30 gün içinde bize bildir, hemen çözelim.',
  },
  {
    title: 'İhtiyacın Olan Tüm Destek',
    body: 'Sana ücretsiz bir bakım rehberi gönderiyoruz ve uzmanlarımız her zaman bir telefon uzağında.',
  },
];

function WhyFolia({usps}: {usps: HomeSection[]}) {
  const cards = usps.length
    ? usps.map((u) => ({title: u.heading, body: u.body}))
    : USPS_FALLBACK;
  return (
    <section className="mx-auto max-w-[1320px] px-6 pt-24 pb-6 text-center md:px-12">
      <h2 className="relative m-0 inline-block font-display text-[clamp(28px,4vw,44px)] font-semibold">
        Neden Biz?
        <span className="absolute -bottom-3 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-folia-gold" />
      </h2>
      <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-16">
        {cards.map((u) => (
          <div key={u.title}>
            <LeafIcon />
            <h3 className="mt-3 mb-3 font-display text-[21px] font-semibold">
              {u.title}
            </h3>
            <p className="mx-auto max-w-[360px] font-sans text-[15px] leading-relaxed text-folia-mist">
              {u.body}
            </p>
          </div>
        ))}
      </div>
    </section>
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
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {response?.products.nodes.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </Await>
      </Suspense>
    </section>
  );
}

function ProductCard({product}: {product: RecommendedProductFragment}) {
  const {open} = useAside();
  const variant = product.selectedOrFirstAvailableVariant;
  const pdp = `/products/${product.handle}`;
  return (
    <div className="group relative">
      <div className="relative overflow-hidden">
        <Link to={pdp} prefetch="intent" className="block">
          {product.featuredImage && (
            <Image
              data={product.featuredImage}
              aspectRatio="3/4"
              sizes="(min-width: 768px) 25vw, 50vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </Link>
        <WishlistButton
          floating
          className="opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100"
          item={{
            id: product.id,
            handle: product.handle,
            title: product.title,
            image: product.featuredImage?.url,
            price: product.priceRange.minVariantPrice.amount,
            currencyCode: product.priceRange.minVariantPrice.currencyCode,
          }}
        />
        {variant?.availableForSale && (
          <div className="absolute inset-x-0 bottom-0 translate-y-0 transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0">
            <AddToCartButton
              lines={[{merchandiseId: variant.id, quantity: 1}]}
              onClick={() => open('cart')}
              className="w-full bg-folia-ink py-3 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-folia-teal"
            >
              Sepete Ekle
            </AddToCartButton>
          </div>
        )}
      </div>
      <Link to={pdp} prefetch="intent" className="mt-3 inline-block">
        <h3 className="relative inline-block font-display text-[16px] font-medium">
          {product.title}
          <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-current transition-[width] duration-500 ease-out group-hover:w-full" />
        </h3>
      </Link>
      <div className="mt-1 font-sans text-[14px] text-folia-mist">
        <Money data={product.priceRange.minVariantPrice} />
      </div>
    </div>
  );
}

function BirthdayPromo() {
  return (
    <section className="mt-14 grid grid-cols-1 md:grid-cols-2">
      <div className="hidden bg-folia-peach md:block" aria-hidden />
      <div className="flex flex-col justify-center bg-folia-peach px-8 py-16 md:px-[90px]">
        <h2 className="m-0 mb-9 max-w-[480px] font-display text-[clamp(28px,3.4vw,40px)] font-semibold leading-tight text-white">
          %20 doğum günü indirimi Pazar gece yarısı sona eriyor!
        </h2>
        <Link
          to="/collections/all"
          prefetch="intent"
          className="self-start bg-white px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-folia-peach transition hover:-translate-y-[3px] hover:bg-folia-terracotta hover:text-white hover:shadow-lg"
        >
          %20 İNDİRİM AL
        </Link>
      </div>
    </section>
  );
}

function Categories({
  collections,
}: {
  collections: FeaturedCollectionFragment[];
}) {
  if (!collections.length) return null;
  return (
    <section className="mx-auto max-w-[1320px] px-6 pt-20 pb-10 md:px-12">
      <div className="mb-12 text-center">
        <h2 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          Kategorilere Göz At
        </h2>
        <p className="mx-auto mt-3 max-w-[560px] font-sans text-[15px] text-folia-mist">
          Tohumdan bahçe aletlerine, bahçenin ihtiyacı olan her şey tek yerde.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {collections.slice(0, 8).map((collection) => (
          <Link
            key={collection.id}
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            className="group relative block overflow-hidden"
          >
            {collection.image ? (
              <Image
                data={collection.image}
                aspectRatio="4/5"
                sizes="(min-width: 768px) 25vw, 50vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="aspect-[4/5] w-full bg-folia-teal/15" />
            )}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent"
            />
            <span className="absolute bottom-4 left-4 right-4 font-display text-[18px] font-semibold text-white">
              {collection.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Testimonials({reviews}: {reviews: Promise<Review[]>}) {
  // Static fallback shown until approved `review` metaobjects exist.
  const fallback = {
    rating: 5,
    body: 'Ürünler harika durumda, beklenenden bile iyi ve özenle, güvenli bir şekilde paketlenmiş olarak geldi.',
    author: 'Ayşe Yılmaz',
  };
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-20 text-center md:px-12">
      <h2 className="mb-12 font-display text-[clamp(26px,3.4vw,40px)] font-semibold">
        Müşterilerimiz Ne Diyor?
      </h2>
      <Suspense fallback={<TestimonialCard {...fallback} />}>
        <Await resolve={reviews}>
          {(list) => {
            const r = list?.[0];
            return r ? (
              <TestimonialCard rating={r.rating} body={r.body} author={r.author} />
            ) : (
              <TestimonialCard {...fallback} />
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

function TestimonialCard({
  rating,
  body,
  author,
}: {
  rating: number;
  body: string;
  author: string;
}) {
  return (
    <>
      <div className="mb-4 text-[18px] tracking-[4px] text-folia-gold">
        {'★'.repeat(Math.round(rating)) || '★★★★★'}
      </div>
      <p className="mx-auto mb-6 max-w-[720px] font-sans text-[clamp(18px,2.2vw,22px)] leading-relaxed text-neutral-800">
        “{body}”
      </p>
      <p className="m-0 font-sans text-[16px] italic text-neutral-600">
        — {author}
      </p>
    </>
  );
}

function GiveawayMarquee({section}: {section?: HomeSection}) {
  const msg =
    section?.heading ||
    'Her ay düzenlenen bahçe ürünü çekilişleri için bizi takip et';
  // The marquee animates translateX(0 → -50%), so the track must be two
  // identical halves and each half must be wider than the viewport. Repeat the
  // message enough times that one half stays wide even for a short message
  // (otherwise the loop shows a gap and the text appears cut off).
  const perHalf = 12;
  return (
    <div className="overflow-hidden border-y border-neutral-100 py-6">
      <div className="flex w-max animate-[folia-marquee_32s_linear_infinite] whitespace-nowrap font-display text-[clamp(20px,2.4vw,30px)] font-semibold text-folia-ink">
        {['a', 'b'].flatMap((side) =>
          Array.from({length: perHalf}).map((_, i) => (
            <span key={`${side}-${i}`} className="flex items-center">
              <span className="px-10">{msg}</span>
              <span className="opacity-30">✿</span>
            </span>
          )),
        )}
      </div>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
      {Array.from({length: 4}).map((_, i) => (
        <div
          key={i}
          className="aspect-[3/4] w-full animate-pulse bg-neutral-100"
        />
      ))}
    </div>
  );
}

function LeafIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className="mx-auto mb-2 text-folia-ink"
    >
      <path d="M6 28 C 6 12, 22 6, 30 6 C 30 22, 16 28, 6 28 Z" />
      <path d="M11 24 L26 10" />
    </svg>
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
    collections(first: 8, sortKey: UPDATED_AT, reverse: true) {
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
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;
