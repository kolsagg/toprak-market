import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/($locale)._index';
import {Suspense, useState, useEffect, useRef} from 'react';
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
import {HeroCtaLink} from '~/components/folia/HeroCtaLink';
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
        <GiftingSection />
      </Reveal>
      <Reveal>
        <CategoryShowcase collections={data.collections} />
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
        <HeroCtaLink
          to={shopHref}
          className="mt-9 inline-block pb-2 font-sans text-[14px] font-medium tracking-[0.18em] text-white"
        >
          {ctaLabel}
          <svg width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="1.6">
            <line x1="0" y1="7" x2="22" y2="7" />
            <path d="M16 2 L22 7 L16 12" />
          </svg>
        </HeroCtaLink>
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
        {variant?.availableForSale ? (
          <div className="absolute inset-x-0 bottom-0 translate-y-0 transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0">
            <AddToCartButton
              lines={[{merchandiseId: variant.id, quantity: 1}]}
              onClick={() => open('cart')}
              className="folia-soft w-full border-2 border-folia-ink bg-folia-ink/80 py-[10px] font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              Sepete Ekle
            </AddToCartButton>
          </div>
        ) : (
          <div className="absolute inset-x-0 bottom-0 bg-neutral-900/80 py-3 text-center font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-white">
            Stokta Yok
          </div>
        )}
      </div>
      <Link to={pdp} prefetch="intent" className="mt-3 inline-block">
        <h3 className="relative inline-block font-display text-[16px] font-medium">
          {product.title}
          <span className="nav-underline" />
        </h3>
      </Link>
      <div className="mt-1 font-sans text-[14px] text-folia-mist">
        <Money data={product.priceRange.minVariantPrice} />
      </div>
    </div>
  );
}

const GIFTING_IMAGES = [
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=640&q=70',
  'https://images.unsplash.com/photo-1462530260150-162092dbf011?auto=format&fit=crop&w=640&q=70',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=640&q=70',
];

function GiftingSection() {
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-20 md:px-12">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="mb-3 font-sans text-[13px] font-medium tracking-[0.3em] text-folia-terracotta">
            DOĞAYA BİR ARMAĞAN
          </p>
          <h2 className="font-display text-[clamp(28px,3.6vw,44px)] font-semibold">
            Bahçenize İyilik Yapın
          </h2>
          <p className="mt-5 max-w-[460px] font-sans text-[15px] leading-relaxed text-folia-mist">
            Doğru tohum, sağlıklı fide ve özenli bakım ürünleriyle bahçenizi
            besleyin. Toprağa dokunun, emeğinizin meyvesini birlikte toplayalım.
          </p>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="folia-soft mt-8 inline-block border-2 border-folia-ink bg-folia-ink/80 px-[36px] py-[14px] font-sans text-[13px] font-semibold uppercase tracking-[0.18em] text-white"
          >
            Keşfetmeye Başla
          </Link>
        </div>
        <div className="relative h-[380px] md:h-[460px]">
          <img
            src={GIFTING_IMAGES[0]}
            alt=""
            aria-hidden
            className="absolute left-0 top-8 h-[60%] w-[56%] rounded-md object-cover shadow-2xl animate-[folia-float_7s_ease-in-out_infinite]"
          />
          <img
            src={GIFTING_IMAGES[1]}
            alt=""
            aria-hidden
            className="absolute right-2 top-0 h-[50%] w-[40%] rounded-md object-cover shadow-2xl animate-[folia-float_8s_ease-in-out_infinite_0.6s]"
          />
          <img
            src={GIFTING_IMAGES[2]}
            alt=""
            aria-hidden
            className="absolute bottom-0 right-12 h-[46%] w-[50%] rounded-md object-cover shadow-2xl animate-[folia-float_6.5s_ease-in-out_infinite_0.3s]"
          />
        </div>
      </div>
    </section>
  );
}

function CategoryShowcase({
  collections,
}: {
  collections: FeaturedCollectionFragment[];
}) {
  const items = collections.slice(0, 5);
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  const current = items[active] ?? items[0];
  return (
    <section className="grid grid-cols-1 md:grid-cols-2">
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
          ) : null,
        )}
      </div>
      <div className="flex flex-col justify-center bg-folia-teal px-8 py-16 text-white md:px-[80px]">
        <div className="font-display text-[clamp(24px,3vw,34px)] font-semibold leading-snug">
          {items.map((c, i) => (
            <button
              key={c.id}
              type="button"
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

type TestimonialItem = {rating: number; body: string; author: string};

const TESTIMONIAL_FALLBACK: TestimonialItem[] = [
  {
    rating: 5,
    body: 'Ürünler harika durumda, beklenenden bile iyi ve özenle, güvenli bir şekilde paketlenmiş olarak geldi.',
    author: 'Ayşe Yılmaz',
  },
];

function Testimonials({reviews}: {reviews: Promise<Review[]>}) {
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-20 text-center md:px-12">
      <h2 className="mb-12 font-display text-[clamp(26px,3.4vw,40px)] font-semibold">
        Müşterilerimiz Ne Diyor?
      </h2>
      <Suspense fallback={<TestimonialCarousel items={TESTIMONIAL_FALLBACK} />}>
        <Await resolve={reviews}>
          {(list) => (
            <TestimonialCarousel
              items={list?.length ? list.slice(0, 10) : TESTIMONIAL_FALLBACK}
            />
          )}
        </Await>
      </Suspense>
    </section>
  );
}

const TESTIMONIAL_INTERVAL = 6000;

function TestimonialCarousel({items}: {items: TestimonialItem[]}) {
  const [index, setIndex] = useState(0);
  // +1 forward (enter from right), -1 backward (enter from left).
  const [dir, setDir] = useState(1);
  const count = items.length;
  // Latest index in a ref so the auto-advance interval reads the current value
  // without being re-created on every tick.
  const indexRef = useRef(index);
  indexRef.current = index;

  const go = (next: number, d: number) => {
    setDir(d);
    setIndex(((next % count) + count) % count);
  };

  // Auto-advance forward at a fixed interval; the timer resets whenever the
  // user navigates (index change) so a manual click restarts the countdown.
  useEffect(() => {
    if (count < 2) return;
    const id = setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % count);
    }, TESTIMONIAL_INTERVAL);
    return () => clearInterval(id);
  }, [count, index]);

  return (
    <div className="mx-auto flex max-w-[820px] items-center gap-2 md:gap-5">
      {count > 1 && (
        <CarouselArrow
          dir="prev"
          onClick={() => go(index - 1, -1)}
          label="Önceki yorum"
        />
      )}
      <div className="relative flex-1 overflow-hidden px-2 py-2">
        <div
          key={index}
          className={
            dir === 1
              ? 'animate-[folia-testi-in-right_0.45s_ease-out]'
              : 'animate-[folia-testi-in-left_0.45s_ease-out]'
          }
        >
          <TestimonialCard {...items[index]} />
        </div>
      </div>
      {count > 1 && (
        <CarouselArrow
          dir="next"
          onClick={() => go(index + 1, 1)}
          label="Sonraki yorum"
        />
      )}
    </div>
  );
}

function CarouselArrow({
  dir,
  onClick,
  label,
}: {
  dir: 'prev' | 'next';
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:border-folia-teal hover:text-folia-teal"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={dir === 'prev' ? '-ml-px' : 'ml-px'}
      >
        {dir === 'prev' ? (
          <path d="M15 6l-6 6 6 6" />
        ) : (
          <path d="M9 6l6 6-6 6" />
        )}
      </svg>
    </button>
  );
}

function TestimonialCard({rating, body, author}: TestimonialItem) {
  return (
    <figure className="flex flex-col items-center text-center">
      <div className="mb-4 text-[16px] tracking-[3px] text-folia-gold">
        {'★'.repeat(Math.round(rating)) || '★★★★★'}
      </div>
      <blockquote className="mb-5 font-sans text-[clamp(15px,1.5vw,18px)] leading-relaxed text-neutral-800">
        “{body}”
      </blockquote>
      <figcaption className="font-sans text-[15px] italic text-neutral-600">
        — {author}
      </figcaption>
    </figure>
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
              <svg
                width="15"
                height="15"
                viewBox="0 0 34 34"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="shrink-0 text-folia-teal opacity-50"
                aria-hidden
              >
                <path d="M6 28 C 6 12, 22 6, 30 6 C 30 22, 16 28, 6 28 Z" />
                <path d="M11 24 L26 10" />
              </svg>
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
