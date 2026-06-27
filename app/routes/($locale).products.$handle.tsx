import {Suspense, useEffect} from 'react';
import {redirect, useLoaderData, Await, Link} from 'react-router';
import type {Route} from './+types/($locale).products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  Image,
  Money,
} from '@shopify/hydrogen';
import type {ProductRecommendationsQuery} from 'storefrontapi.generated';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductImage} from '~/components/ProductImage';
import {ProductForm} from '~/components/ProductForm';
import {WishlistButton} from '~/components/folia/WishlistButton';
import {RecentlyViewed} from '~/components/folia/RecentlyViewed';
import {recordProductView} from '~/lib/recentlyViewed';
import {getReviews, averageRating, type Review} from '~/lib/reviews';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  return [
    {title: `Hydrogen | ${data?.product.title ?? ''}`},
    {
      rel: 'canonical',
      href: `/products/${data?.product.handle}`,
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  // Deferred: Shopify product recommendations (not awaited — renders below fold).
  const recommended = storefront
    .query(PRODUCT_RECOMMENDATIONS_QUERY, {
      variables: {productId: product.id},
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  const reviews = getReviews(storefront, {
    productId: product.id,
    first: 50,
  }).catch(() => [] as Review[]);

  return {
    product,
    recommended,
    reviews,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context, params}: Route.LoaderArgs) {
  // Put any API calls that is not critical to be available on first page render
  // For example: product reviews, product recommendations, social feeds.

  return {};
}

export default function Product() {
  const {product, recommended, reviews} = useLoaderData<typeof loader>();

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;

  useEffect(() => {
    recordProductView({
      id: product.id,
      handle: product.handle,
      title: product.title,
      image: selectedVariant?.image?.url,
      price: selectedVariant?.price?.amount,
      currencyCode: selectedVariant?.price?.currencyCode,
    });
  }, [product.id, product.handle, product.title, selectedVariant]);

  return (
    <div>
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-6 py-10 md:grid-cols-2 md:px-12">
        <div className="md:sticky md:top-[120px] md:self-start">
          <ProductImage image={selectedVariant?.image} />
        </div>
        <div className="flex flex-col">
          <h1 className="font-display text-[clamp(26px,3vw,38px)] font-semibold">
            {title}
          </h1>
          <div className="mt-3 text-[20px] text-folia-ink">
            <ProductPrice
              price={selectedVariant?.price}
              compareAtPrice={selectedVariant?.compareAtPrice}
            />
          </div>

          <div className="mt-6">
            <ProductForm
              productOptions={productOptions}
              selectedVariant={selectedVariant}
            />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <WishlistButton
              item={{
                id: product.id,
                handle: product.handle,
                title: product.title,
                image: selectedVariant?.image?.url,
                price: selectedVariant?.price?.amount,
                currencyCode: selectedVariant?.price?.currencyCode,
              }}
            />
            <span className="font-sans text-[13px] text-folia-mist">
              Favorilere ekle
            </span>
          </div>

          <ul className="mt-8 grid gap-2 border-y border-neutral-100 py-5 font-sans text-[14px] text-folia-mist">
            <li>🌱 En iyi yetiştiricilerden, özenle paketlenir</li>
            <li>🚚 1–3 gün içinde teslimat · ₺2.500 üzeri ücretsiz kargo</li>
            <li>↩️ 30 gün içinde memnuniyet garantisi</li>
          </ul>

          {descriptionHtml && (
            <div className="mt-8">
              <h2 className="mb-3 font-display text-[18px] font-semibold">
                Ürün Açıklaması
              </h2>
              <div
                className="prose-folia font-sans text-[15px] leading-relaxed text-neutral-700"
                dangerouslySetInnerHTML={{__html: descriptionHtml}}
              />
            </div>
          )}
        </div>
      </div>
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
      <ProductReviews reviews={reviews} />
      <RecommendedProducts recommended={recommended} />
      <RecentlyViewed excludeId={product.id} />
    </div>
  );
}

function ProductReviews({reviews}: {reviews: Promise<Review[]>}) {
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h2 className="mb-6 font-display text-[clamp(22px,2.6vw,30px)] font-semibold">
        Değerlendirmeler
      </h2>
      <Suspense fallback={null}>
        <Await resolve={reviews}>
          {(list) => {
            if (!list?.length) {
              return (
                <p className="font-sans text-[15px] text-folia-mist">
                  Bu ürün için henüz değerlendirme yok. İlk yorumu sen bırak!
                </p>
              );
            }
            const avg = averageRating(list);
            return (
              <div>
                <div className="mb-6 flex items-center gap-3">
                  <span className="text-[18px] tracking-[3px] text-folia-gold">
                    {'★'.repeat(Math.round(avg ?? 0))}
                  </span>
                  <span className="font-sans text-[14px] text-folia-mist">
                    {avg} / 5 · {list.length} değerlendirme
                  </span>
                </div>
                <ul className="grid gap-6 md:grid-cols-2">
                  {list.map((r) => (
                    <li key={r.id} className="border border-neutral-100 p-5">
                      <div className="mb-1 text-[14px] tracking-[2px] text-folia-gold">
                        {'★'.repeat(Math.round(r.rating))}
                      </div>
                      {r.title && (
                        <p className="font-display text-[16px] font-medium">
                          {r.title}
                        </p>
                      )}
                      <p className="mt-1 font-sans text-[14px] leading-relaxed text-neutral-700">
                        {r.body}
                      </p>
                      {r.author && (
                        <p className="mt-2 font-sans text-[13px] italic text-neutral-500">
                          — {r.author}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

function RecommendedProducts({
  recommended,
}: {
  recommended: Promise<ProductRecommendationsQuery | null>;
}) {
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-16 md:px-12">
      <h2 className="mb-10 font-display text-[clamp(24px,3vw,34px)] font-semibold">
        Benzer Bitkiler
      </h2>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {Array.from({length: 4}).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse bg-neutral-100" />
            ))}
          </div>
        }
      >
        <Await resolve={recommended}>
          {(response) => {
            const items = response?.productRecommendations?.slice(0, 4) ?? [];
            if (!items.length) return null;
            return (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {items.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.handle}`}
                    prefetch="intent"
                    className="group block"
                  >
                    <div className="overflow-hidden">
                      {p.featuredImage && (
                        <Image
                          data={p.featuredImage}
                          aspectRatio="3/4"
                          sizes="(min-width: 768px) 25vw, 50vw"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-[16px] font-medium">
                      {p.title}
                    </h3>
                    <div className="mt-1 font-sans text-[14px] text-folia-mist">
                      <Money data={p.priceRange.minVariantPrice} />
                    </div>
                  </Link>
                ))}
              </div>
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

const PRODUCT_RECOMMENDATIONS_QUERY = `#graphql
  query ProductRecommendations(
    $productId: ID!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productId: $productId) {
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
    }
  }
` as const;
