import {Suspense, useEffect, useState} from 'react';
import {Await, Link, useLoaderData, useLocation} from 'react-router';
import type {Route} from './+types/($locale).lechuzaturkiye.urun.$handle';
import {
  Analytics,
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  getSelectedProductOptions,
  useOptimisticVariant,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductGallery} from '~/components/folia/ProductGallery';
import {LechuzaBuyBox} from '~/components/lechuza/LechuzaBuyBox';
import {LechuzaProductCard} from '~/components/lechuza/LechuzaProductCard';
import {LECHUZA_ITEM_FRAGMENT} from '~/components/lechuza/lechuzaQueries';
import {lechuzaBasePath} from '~/components/lechuza/paths';
import {isLechuza, lechuzaProductPath} from '~/lib/lechuza';
import {
  ProductJsonLd,
  ProductRatingRow,
  ProductReviews,
} from '~/components/folia/ProductReviews';
import {getJudgemeReviews, parseRatingMetafields} from '~/lib/judgeme';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {getLocaleFromRequest} from '~/lib/i18n';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `Lechuza Türkiye | ${data?.product.title ?? ''}`},
  ...(data?.canonical
    ? [{tagName: 'link' as const, rel: 'canonical', href: data.canonical}]
    : []),
];

export const links: Route.LinksFunction = () => [
  {rel: 'icon', type: 'image/svg+xml', href: '/lechuza-favicon.svg'},
];

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const {product} = await storefront.query(LECHUZA_PRODUCT_QUERY, {
    variables: {handle, selectedOptions: getSelectedProductOptions(request)},
  });

  // Lechuza dışı ürünler bu alt sitede açılmaz.
  if (!product?.id || !isLechuza(product)) {
    throw new Response('Ürün bulunamadı', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  const recommended = storefront
    .query(LECHUZA_RECOMMENDATIONS_QUERY, {
      variables: {productId: product.id},
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  // Mutlak canonical: istek origin'i + locale öneki + ürün yolu.
  const {pathPrefix} = getLocaleFromRequest(request);
  const canonical = `${new URL(request.url).origin}${lechuzaProductPath(
    product.handle,
    pathPrefix,
  )}`;

  // Yorumlar Judge.me'den (akışlı), özet puan `reviews.*` metafield'larından.
  const reviews = getJudgemeReviews(
    context.env,
    {waitUntil: context.waitUntil, request},
    product.id,
  );
  const rating = parseRatingMetafields(
    product.ratingValue?.value,
    product.ratingCount?.value,
  );

  return {product, recommended, canonical, reviews, rating};
}

export default function LechuzaProduct() {
  const {product, recommended, canonical, reviews, rating} =
    useLoaderData<typeof loader>();

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const [quantity, setQuantity] = useState(1);
  useEffect(() => {
    setQuantity(1);
  }, [product.id]);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {pathname} = useLocation();
  const base = lechuzaBasePath(pathname);

  return (
    <div>
      <nav
        aria-label="Sayfa yolu"
        className="mx-auto max-w-[1320px] px-4 pt-6 text-[14px] text-lechuza-muted md:px-12"
      >
        <Link to={base} className="hover:text-lechuza-magenta">
          Tüm Ürünler
        </Link>
        <span className="mx-2">/</span>
        <span>{product.title}</span>
      </nav>

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-4 py-8 md:grid-cols-2 md:gap-16 md:px-12 md:py-12">
        <div className="md:sticky md:top-[140px] md:self-start">
          <ProductGallery
            images={product.images.nodes}
            variantImage={selectedVariant?.image}
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-[clamp(26px,3vw,36px)] font-semibold leading-tight">
            {product.title}
          </h1>
          <ProductRatingRow summary={rating} variant="lechuza" />
          <div className="mt-4 text-[22px] font-bold">
            {Number(selectedVariant?.price?.amount) > 0 ? (
              <ProductPrice
                price={selectedVariant?.price}
                compareAtPrice={selectedVariant?.compareAtPrice}
              />
            ) : (
              <span>Fiyat yakında</span>
            )}
            <p className="mt-1 text-[13px] font-light text-lechuza-muted">
              KDV dahil
            </p>
          </div>

          <div className="mt-8">
            <LechuzaBuyBox
              handle={product.handle}
              productOptions={productOptions}
              selectedVariant={selectedVariant}
              quantity={quantity}
              onQuantityChange={setQuantity}
            />
          </div>

          <ul className="mt-8 grid gap-2 border-t border-lechuza-line pt-6 text-[15px] text-lechuza-graphite">
            <li>Toprak Market güvencesiyle Türkiye içi teslimat</li>
            <li>Teslimattan itibaren 14 gün içinde cayma hakkı</li>
          </ul>

          {product.descriptionHtml ? (
            <div className="mt-8 border-t border-lechuza-line pt-6">
              <h2 className="mb-3 text-[18px] font-bold">Ürün Açıklaması</h2>
              <div
                className="leading-[26px] [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3"
                dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
              />
            </div>
          ) : null}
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

      <ProductJsonLd
        product={{
          title: product.title,
          vendor: product.vendor,
          description: product.description,
          handle: product.handle,
          image: product.images.nodes[0]?.url,
          price: selectedVariant?.price.amount,
          currencyCode: selectedVariant?.price.currencyCode,
          availableForSale: selectedVariant?.availableForSale,
        }}
        url={canonical}
        summary={rating}
      />
      <ProductReviews reviews={reviews} summary={rating} variant="lechuza" />
      <Recommended recommended={recommended} />
    </div>
  );
}

function Recommended({
  recommended,
}: {
  recommended: ReturnType<typeof useLoaderData<typeof loader>>['recommended'];
}) {
  return (
    <section className="mx-auto max-w-[1320px] px-4 pb-20 md:px-12">
      <Suspense fallback={null}>
        <Await resolve={recommended}>
          {(response) => {
            const items = (response?.productRecommendations ?? [])
              .filter(isLechuza)
              .slice(0, 4);
            if (!items.length) return null;
            return (
              <>
                <h2 className="mb-6 text-[24px] font-bold">Bunlar da hoşunuza gidebilir</h2>
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
                  {items.map((p) => (
                    <LechuzaProductCard key={p.id} product={p} />
                  ))}
                </div>
              </>
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

const LECHUZA_PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment LechuzaProductVariant on ProductVariant {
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
  }
` as const;

const LECHUZA_PRODUCT_QUERY = `#graphql
  query LechuzaProduct(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      title
      vendor
      handle
      description
      descriptionHtml
      ratingValue: metafield(namespace: "reviews", key: "rating") {
        value
      }
      ratingCount: metafield(namespace: "reviews", key: "rating_count") {
        value
      }
      images(first: 10) {
        nodes {
          id
          url
          altText
          width
          height
        }
      }
      encodedVariantExistence
      encodedVariantAvailability
      options {
        name
        optionValues {
          name
          firstSelectableVariant {
            ...LechuzaProductVariant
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
        ...LechuzaProductVariant
      }
      adjacentVariants(selectedOptions: $selectedOptions) {
        ...LechuzaProductVariant
      }
    }
  }
  ${LECHUZA_PRODUCT_VARIANT_FRAGMENT}
` as const;

const LECHUZA_RECOMMENDATIONS_QUERY = `#graphql
  query LechuzaRecommendations(
    $productId: ID!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productId: $productId) {
      ...LechuzaItem
    }
  }
  ${LECHUZA_ITEM_FRAGMENT}
` as const;
