import {Suspense, useEffect, useRef, useState} from 'react';
import {redirect, useLoaderData, Await, Link, data} from 'react-router';
import type {Route} from './+types/($locale).products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import type {
  ProductRecommendationsQuery,
  ProductFragment,
} from 'storefrontapi.generated';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductGallery} from '~/components/folia/ProductGallery';
import {ProductCard} from '~/components/ProductCard';
import {ProductForm} from '~/components/ProductForm';
import {SoilMixBuilder} from '~/components/folia/SoilMixBuilder';
import {WishlistButton} from '~/components/folia/WishlistButton';
import {RecentlyViewed} from '~/components/folia/RecentlyViewed';
import {RatingStars} from '~/components/folia/RatingStars';
import {StickyBuyBar} from '~/components/folia/StickyBuyBar';
import {recordProductView} from '~/lib/recentlyViewed';
import {getReviews, averageRating, type Review} from '~/lib/reviews';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {getLocaleFromRequest} from '~/lib/i18n';
import {isLechuza, lechuzaProductPath} from '~/lib/lechuza';
import {
  SOIL_MIX_HANDLE,
  SOIL_MIX_GROUPS,
  SOIL_MIX_INGREDIENT_TAG,
  MIX_BASE_ROLE,
  getLineMixId,
  getLineRole,
  type SoilMixIngredient,
  type MixPrefillEntry,
  type MixSelection,
} from '~/lib/soilMix';

export const meta: Route.MetaFunction = ({data}) => {
  return [
    {title: `Toprak Market | ${data?.product.title ?? ''}`},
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
    throw new Response('Ürün bulunamadı', {status: 404});
  }

  // Lechuza ürünleri ana sitede satılmaz; alt sitedeki ürün sayfasına
  // yönlendir (302: Lechuza satıştan kalkarsa önbellekte kalmasın). Sorgu dizesi (ör. ?Renk=slate varyant seçimi) korunur.
  if (isLechuza(product)) {
    const {search} = new URL(request.url);
    const {pathPrefix} = getLocaleFromRequest(request);
    throw redirect(
      `${lechuzaProductPath(product.handle, pathPrefix)}${search}`,
      302,
    );
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  // The "Kendin Seç" product renders a mix builder instead of a buy box. Its
  // ingredients live in three merchant-managed collections. Collections may not
  // exist yet — every branch below tolerates null.
  const soilMixGroups =
    handle === SOIL_MIX_HANDLE ? await loadSoilMixGroups(context) : null;
  // Fold the parent product's own base price into the mix by carrying it as a
  // base selection; the builder adds it as a real (unitemised) cart line.
  const soilMix = soilMixGroups
    ? {...soilMixGroups, base: buildSoilMixBase(product)}
    : null;

  const editMix =
    handle === SOIL_MIX_HANDLE ? await loadEditMix(context, request) : null;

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
    soilMix,
    editMix,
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

/**
 * Loads the three ingredient collections for the mix builder. Returns null when
 * the query fails outright; individual groups fall back to an empty ingredient
 * list when their collection does not exist yet.
 */
async function loadSoilMixGroups(context: Route.LoaderArgs['context']) {
  const handles = Object.fromEntries(
    SOIL_MIX_GROUPS.map((group) => [group.key, group.handle]),
  ) as {anaTorf: string; duzenleyici: string; gubre: string};

  const data = await context.storefront
    .query(SOIL_MIX_COLLECTIONS_QUERY, {variables: handles})
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  if (!data) return null;

  return {
    groups: SOIL_MIX_GROUPS.map((group) => ({
      key: group.key,
      role: group.role,
      heading: group.heading,
      description: group.description,
      multi: group.multi,
      required: group.required,
      // Lechuza ürünü elle bu koleksiyonlara eklense bile karışımda çıkmasın.
      ingredients: (data[group.key]?.products.nodes ?? []).filter(
        (p) => !isLechuza(p),
      ) as SoilMixIngredient[],
    })),
  };
}

/**
 * The parent product's own variant, shaped as a base MixSelection so the builder
 * can add it as one cart line per mix (its price is charged at checkout, folded
 * into the total, but not itemised in the UI). Returns null when the parent has
 * no priced variant — the mix then costs only its ingredients.
 */
function buildSoilMixBase(product: ProductFragment): MixSelection | null {
  const variant = product.selectedOrFirstAvailableVariant;
  if (!variant?.price) return null;
  return {
    role: MIX_BASE_ROLE,
    product: {
      id: product.id,
      handle: product.handle,
      title: product.title,
      featuredImage: null,
      variants: {nodes: []},
    },
    variant: {
      id: variant.id,
      title: variant.title,
      availableForSale: variant.availableForSale,
      price: variant.price,
      selectedOptions: variant.selectedOptions,
    },
  };
}

/**
 * When the cart card links back with `?mix=<id>`, rebuild that mix's selection
 * from its cart lines so the builder opens pre-filled.
 */
async function loadEditMix(
  context: Route.LoaderArgs['context'],
  request: Request,
) {
  const mixId = new URL(request.url).searchParams.get('mix');
  if (!mixId) return null;

  const cart = await context.cart.get().catch(() => null);
  const lines = (cart?.lines?.nodes ?? []).filter(
    (line) => getLineMixId(line) === mixId,
  );
  if (!lines.length) return null;

  const entries: MixPrefillEntry[] = [];
  const lineIds: string[] = [];
  for (const line of lines) {
    const role = getLineRole(line);
    if (!role) continue;
    entries.push({
      role,
      productId: line.merchandise.product.id,
      variantId: line.merchandise.id,
    });
    lineIds.push(line.id);
  }

  if (!entries.length) return null;

  return {mixId, lineIds, entries};
}

/**
 * Updating a mix is remove-then-add: the old ingredient lines go, the new ones
 * come back under the same `_mix_id`. Two cart mutations cannot ride one
 * CartForm submit, so this route owns the action.
 */
export async function action({request, context}: Route.ActionArgs) {
  const formData = await request.formData();
  const raw = formData.get('soilMixUpdate');
  if (typeof raw !== 'string') {
    throw new Response('Geçersiz karışım güncellemesi', {status: 400});
  }

  let payload: {
    removeLineIds: string[];
    lines: Array<{
      merchandiseId: string;
      quantity: number;
      attributes: Array<{key: string; value: string}>;
    }>;
  };
  try {
    payload = JSON.parse(raw) as typeof payload;
  } catch {
    throw new Response('Geçersiz karışım güncellemesi', {status: 400});
  }

  // Remove must run before add: the new lines share `_mix_id` and
  // `Karışım Rolü` attributes with the old ones, so adding first would
  // merge into the existing lines (Shopify merges same merchandiseId +
  // attributes) and the subsequent remove-by-line-id would then delete
  // the merged line, destroying the new mix too.
  if (payload.removeLineIds.length) {
    await context.cart.removeLines(payload.removeLineIds);
  }

  // No transaction across the two mutations: if add fails after remove
  // succeeded, the old lines are already gone. Surface that instead of
  // silently reporting success so the customer knows to check their cart.
  let result;
  try {
    result = await context.cart.addLines(payload.lines);
  } catch {
    throw new Response(
      'Karışımın güncellenmesi sırasında bir hata oluştu. Lütfen sepetini kontrol et.',
      {status: 500},
    );
  }
  if (result.errors?.length || result.userErrors?.length) {
    const headers = context.cart.setCartId(result.cart.id);
    return data(
      {
        ok: false,
        error:
          'Karışımın güncellenmesi sırasında bir hata oluştu. Lütfen sepetini kontrol et.',
      },
      {status: 500, headers},
    );
  }

  const headers = context.cart.setCartId(result.cart.id);
  return data({ok: true}, {headers});
}

export default function Product() {
  const {product, recommended, reviews, soilMix, editMix} =
    useLoaderData<typeof loader>();

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const [quantity, setQuantity] = useState(1);
  const buyBoxRef = useRef<HTMLDivElement>(null);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;

  // Gate on the handle, not on `soilMix` (the loaded ingredient collections):
  // if SOIL_MIX_COLLECTIONS_QUERY fails outright, `soilMix` is null but this
  // is still the "Kendin Seç" parent product, which is never itself sellable.
  const isSoilMixProduct = product.handle === SOIL_MIX_HANDLE;

  useEffect(() => {
    // Never record a mix ingredient in "Son Gezdiklerin" (only reachable by a
    // hand-typed URL, but keep it out anyway).
    if (product.tags?.includes(SOIL_MIX_INGREDIENT_TAG)) return;
    // Lechuza ürünü ana sitenin "Son Gezdiklerin" listesine girmez.
    if (isLechuza({vendor: product.vendor})) return;
    recordProductView({
      id: product.id,
      handle: product.handle,
      title: product.title,
      image: selectedVariant?.image?.url,
      price: selectedVariant?.price?.amount,
      currencyCode: selectedVariant?.price?.currencyCode,
      variantId: selectedVariant?.id,
      available: selectedVariant?.availableForSale,
    });
  }, [
    product.id,
    product.handle,
    product.title,
    product.tags,
    product.vendor,
    selectedVariant,
  ]);

  // New product, fresh quantity — the route component is reused across
  // PDP→PDP navigations.
  useEffect(() => {
    setQuantity(1);
  }, [product.id]);

  return (
    <div>
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-6 py-10 md:grid-cols-[minmax(0,42%)_1fr] md:gap-14 md:px-12">
        <div className="md:sticky md:top-[120px] md:self-start">
          <ProductGallery
            images={product.images.nodes}
            variantImage={selectedVariant?.image}
          />
        </div>
        <div className="flex flex-col">
          <h1 className="font-display text-[clamp(26px,3vw,38px)] font-semibold">
            {title}
          </h1>
          <ProductRatingRow reviews={reviews} />
          {isSoilMixProduct ? null : (
            <div className="mt-3 text-[20px] text-folia-ink">
              <ProductPrice
                price={selectedVariant?.price}
                compareAtPrice={selectedVariant?.compareAtPrice}
              />
              <p className="mt-1 font-sans text-[12px] text-folia-mist">
                KDV dahil
              </p>
            </div>
          )}

          <div className="mt-6" ref={buyBoxRef}>
            {isSoilMixProduct ? (
              soilMix ? (
                <SoilMixBuilder
                  groups={soilMix.groups}
                  base={soilMix.base}
                  editMix={editMix}
                />
              ) : (
                <p className="font-sans text-[15px] leading-relaxed text-folia-terracotta">
                  Karışım seçenekleri şu anda yüklenemedi. Lütfen sayfayı
                  yenile ya da daha sonra tekrar dene.
                </p>
              )
            ) : (
              <ProductForm
                productOptions={productOptions}
                selectedVariant={selectedVariant}
                quantity={quantity}
                onQuantityChange={setQuantity}
              />
            )}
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
                variantId: selectedVariant?.id,
                available: selectedVariant?.availableForSale,
              }}
            />
            <span className="font-sans text-[13px] text-folia-mist">
              Favorilere ekle
            </span>
          </div>

          <ul className="mt-8 grid gap-2 border-t border-neutral-100 py-5 font-sans text-[14px] text-folia-mist">
            <li>🌱 En iyi yetiştiricilerden, özenle paketlenir</li>
            <li>🚚 3–5 iş günü içinde teslimat · tüm siparişlerde ücretsiz kargo</li>
            <li>↩️ 14 gün içinde koşulsuz cayma hakkı</li>
          </ul>

          <div className="mt-8 border-t border-neutral-200">
            {descriptionHtml ? (
              <ProductAccordion title="Ürün Açıklaması" defaultOpen>
                <div
                  className="prose-folia"
                  dangerouslySetInnerHTML={{__html: descriptionHtml}}
                />
              </ProductAccordion>
            ) : null}
            {product.careGuide?.value ? (
              <ProductAccordion title="Kullanım Rehberi">
                <p className="whitespace-pre-line">{product.careGuide.value}</p>
              </ProductAccordion>
            ) : null}
            <ProductAccordion title="Kargo & İade">
              <p>
                Siparişler 3–5 iş günü içinde kargoya verilir; tüm
                siparişlerde kargo ücretsizdir. Ürünler özel korumalı
                ambalajla gönderilir.
              </p>
              <p className="mt-2">
                Teslimattan itibaren 14 gün içinde cayma hakkınız vardır.
                Ayrıntılar için{' '}
                <Link
                  to="/kargo-ve-iade"
                  className="underline underline-offset-4"
                >
                  Kargo &amp; İade sayfamıza
                </Link>{' '}
                göz atın.
              </p>
            </ProductAccordion>
          </div>
        </div>
      </div>
      {isSoilMixProduct ? null : (
        // The mix has no real price/variant of its own — the parent's dummy
        // variant would misreport a fabricated price on every view.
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
      )}
      <ProductReviews reviews={reviews} />
      <RecommendedProducts recommended={recommended} />
      <RecentlyViewed excludeId={product.id} />
      {isSoilMixProduct ? null : (
        <StickyBuyBar
          watchRef={buyBoxRef}
          selectedVariant={selectedVariant}
          title={title}
          quantity={quantity}
        />
      )}
    </div>
  );
}

function ProductAccordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group border-b border-neutral-200" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-[16px] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden="true"
          className="text-[20px] font-normal text-folia-mist transition-transform duration-200 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-5 font-sans text-[15px] leading-relaxed text-neutral-700">
        {children}
      </div>
    </details>
  );
}

function ProductRatingRow({reviews}: {reviews: Promise<Review[]>}) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="mt-2 min-h-[24px]" />}>
      <Await resolve={reviews}>
        {(list) => {
          const avg = averageRating(list ?? []);
          if (avg == null) return null;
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
              <RatingStars rating={avg} className="text-[16px]" />
              <span className="font-sans text-[13px] text-folia-mist underline-offset-4 hover:underline">
                {avg} · {list.length} değerlendirme
              </span>
            </button>
          );
        }}
      </Await>
    </Suspense>
  );
}

function ProductReviews({reviews}: {reviews: Promise<Review[]>}) {
  return (
    <section
      id="reviews"
      className="mx-auto max-w-[1320px] scroll-mt-[120px] px-6 py-12 md:px-12"
    >
      <h2 className="mb-6 font-display text-[clamp(22px,2.6vw,30px)] font-semibold">
        Değerlendirmeler
      </h2>
      <p className="mb-6 font-sans text-[14px] text-folia-mist">
        Bu ürünü satın aldıysan{' '}
        <Link
          to="/account/orders"
          className="underline underline-offset-4"
        >
          siparişlerinden değerlendirebilirsin
        </Link>
        .
      </p>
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
                  <RatingStars rating={avg ?? 0} className="text-[18px]" />
                  <span className="font-sans text-[14px] text-folia-mist">
                    {avg} / 5 · {list.length} değerlendirme
                  </span>
                </div>
                <ul className="grid gap-6 md:grid-cols-2">
                  {list.map((r) => (
                    <li key={r.id} className="border border-neutral-100 p-5">
                      <div className="mb-1">
                        <RatingStars rating={r.rating} className="text-[14px]" />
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
        Benzer Ürünler
      </h2>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({length: 4}).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse bg-neutral-100" />
            ))}
          </div>
        }
      >
        <Await resolve={recommended}>
          {(response) => {
            const items =
              response?.productRecommendations
                ?.filter(
                  (p) =>
                    !p.tags?.includes(SOIL_MIX_INGREDIENT_TAG) && !isLechuza(p),
                )
                .slice(0, 4) ?? [];
            if (!items.length) return null;
            return (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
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
    tags
    descriptionHtml
    description
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    careGuide: metafield(namespace: "custom", key: "care_guide") {
      value
    }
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
      tags
      vendor
      selectedOrFirstAvailableVariant {
        id
        availableForSale
      }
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

const SOIL_MIX_INGREDIENT_FRAGMENT = `#graphql
  fragment SoilMixIngredient on Product {
    id
    vendor
    handle
    title
    featuredImage {
      id
      url
      altText
      width
      height
    }
    # Ingredients carry one variant per amount option; the merchant uses up to 28
    # (1-10L, then 15-100L). Keep well clear of that so added amounts never vanish.
    variants(first: 100) {
      nodes {
        id
        title
        availableForSale
        price {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
      }
    }
  }
` as const;

const SOIL_MIX_COLLECTIONS_QUERY = `#graphql
  query SoilMixCollections(
    $country: CountryCode
    $language: LanguageCode
    $anaTorf: String!
    $duzenleyici: String!
    $gubre: String!
  ) @inContext(country: $country, language: $language) {
    anaTorf: collection(handle: $anaTorf) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
    duzenleyici: collection(handle: $duzenleyici) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
    gubre: collection(handle: $gubre) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
  }
  ${SOIL_MIX_INGREDIENT_FRAGMENT}
` as const;
