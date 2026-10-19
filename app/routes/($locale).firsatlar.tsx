import {useLoaderData} from 'react-router';
import {Link} from 'react-router';
import {useEffect, useState, startTransition} from 'react';
import type {Route} from './+types/($locale).firsatlar';
import {ProductCard} from '~/components/ProductCard';
import {SOIL_MIX_INGREDIENT_TAG} from '~/lib/soilMix';
import {isLechuza} from '~/lib/lechuza';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Toprak Market | Fırsatlar'}];
};

/**
 * Campaign / deals page. Reads a collection with the handle `firsatlar` and,
 * if it exposes a `custom.campaign_ends` date metafield, shows a live countdown.
 *
 * Fully fallback-safe: when the collection (or the store) has no such handle the
 * loader returns null and the page renders a friendly "no active deals" state.
 */
export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  try {
    const {collection} = await storefront.query(FIRSATLAR_QUERY, {
      variables: {handle: 'firsatlar'},
    });
    return {collection: collection ?? null};
  } catch (error) {
    console.error('firsatlar loader failed:', error);
    return {collection: null};
  }
}

export default function Firsatlar() {
  const {collection} = useLoaderData<typeof loader>();
  // Defensive: keep mix ingredients out even if one is added to the deals
  // collection by hand. Same for Lechuza (sub-site only).
  const products = (collection?.products?.nodes ?? []).filter(
    (product) =>
      !product.tags?.includes(SOIL_MIX_INGREDIENT_TAG) && !isLechuza(product),
  );
  const endsAt = collection?.campaignEnds?.value ?? null;

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <div className="mb-10 text-center">
        <p className="mb-3 font-sans text-[13px] font-medium tracking-[0.3em] text-folia-terracotta">
          SÜRELİ KAMPANYA
        </p>
        <h1 className="font-display text-[clamp(30px,4vw,48px)] font-semibold">
          {collection?.title || 'Fırsatlar'}
        </h1>
        {collection?.description ? (
          <p className="mx-auto mt-4 max-w-[640px] font-sans text-[15px] leading-relaxed text-folia-mist">
            {collection.description}
          </p>
        ) : null}
        {endsAt ? <Countdown target={endsAt} /> : null}
      </div>

      {products.length ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
          {products.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              loading={i < 4 ? 'eager' : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="mb-6 max-w-[420px] font-sans text-[15px] leading-relaxed text-folia-mist">
            Şu an aktif bir fırsat yok. Yeni kampanyalardan ilk sen haberdar olmak
            için bültenimize katıl ya da tüm ürünleri keşfet.
          </p>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white transition hover:-translate-y-[3px] hover:bg-folia-teal-dark"
          >
            TÜM ÜRÜNLER
          </Link>
        </div>
      )}
    </div>
  );
}

/**
 * Live countdown to a target date. Renders nothing on the server / first paint
 * (avoids a hydration mismatch) and starts ticking after mount.
 */
function Countdown({target}: {target: string}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    startTransition(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;
  const remaining = new Date(target).getTime() - now;
  if (!Number.isFinite(remaining) || remaining <= 0) return null;

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor(remaining / 3_600_000) % 24;
  const minutes = Math.floor(remaining / 60_000) % 60;
  const seconds = Math.floor(remaining / 1000) % 60;

  const units: Array<[number, string]> = [
    [days, 'GÜN'],
    [hours, 'SAAT'],
    [minutes, 'DK'],
    [seconds, 'SN'],
  ];

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      {units.map(([value, label]) => (
        <div
          key={label}
          className="flex min-w-[64px] flex-col items-center bg-folia-ink px-3 py-2 text-white"
        >
          <span className="font-display text-[24px] font-semibold tabular-nums">
            {String(value).padStart(2, '0')}
          </span>
          <span className="font-sans text-[10px] tracking-[0.18em] text-white/70">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

const FIRSATLAR_QUERY = `#graphql
  fragment FirsatProduct on Product {
    id
    handle
    title
    tags
    vendor
    featuredImage {
      id
      altText
      url
      width
      height
    }
    selectedOrFirstAvailableVariant {
      id
      availableForSale
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
  }
  query Firsatlar(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      title
      description
      campaignEnds: metafield(namespace: "custom", key: "campaign_ends") {
        value
      }
      products(first: 15) {
        nodes {
          ...FirsatProduct
        }
      }
    }
  }
` as const;
