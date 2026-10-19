import {redirect, useLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/($locale).collections.$handle';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import type {ProductCollectionSortKeys} from '@shopify/hydrogen/storefront-api-types';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {ProductCard} from '~/components/ProductCard';
import {
  CollectionFilterBar,
  CATEGORY_NAV_QUERY,
} from '~/components/folia/CollectionFilterBar';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {SOIL_MIX_COLLECTION_HANDLES, SOIL_MIX_HANDLE} from '~/lib/soilMix';
import {
  isLechuza,
  isLechuzaCollection,
  LECHUZA_BASE_PATH,
} from '~/lib/lechuza';
import {getLocaleFromRequest} from '~/lib/i18n';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Toprak Market | ${data?.collection.title ?? 'Koleksiyon'}`}];
};

/** URL ?sort= value → Storefront sort key + direction. */
const SORT_OPTIONS: Record<
  string,
  {label: string; sortKey: ProductCollectionSortKeys; reverse: boolean}
> = {
  featured: {label: 'Öne çıkanlar', sortKey: 'COLLECTION_DEFAULT', reverse: false},
  'price-asc': {label: 'Fiyat: Artan', sortKey: 'PRICE', reverse: false},
  'price-desc': {label: 'Fiyat: Azalan', sortKey: 'PRICE', reverse: true},
  newest: {label: 'En yeniler', sortKey: 'CREATED', reverse: true},
  title: {label: 'İsim: A–Z', sortKey: 'TITLE', reverse: false},
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {pageBy: 15});

  if (!handle) {
    throw redirect('/collections');
  }

  // Ingredient collections exist only to feed the mix builder — send visitors
  // to the builder itself rather than a bare ingredient grid.
  if (SOIL_MIX_COLLECTION_HANDLES.includes(handle)) {
    throw redirect(`/products/${SOIL_MIX_HANDLE}`);
  }

  const url = new URL(request.url);
  const sortParam = url.searchParams.get('sort') ?? 'featured';
  const sort = SORT_OPTIONS[sortParam] ?? SORT_OPTIONS.featured;

  const [{collection}, {collections}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {
        handle,
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        ...paginationVariables,
      },
    }),
    storefront.query(CATEGORY_NAV_QUERY),
  ]);

  if (!collection) {
    throw new Response(`"${handle}" koleksiyonu bulunamadı`, {status: 404});
  }

  // Lechuza koleksiyonları ana sitede listelenmez; alt siteye yönlendir.
  if (isLechuzaCollection(collection)) {
    const {pathPrefix} = getLocaleFromRequest(request);
    throw redirect(`${pathPrefix}${LECHUZA_BASE_PATH}`, 302);
  }

  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {collection, activeSort: sortParam, collections: collections.nodes};
}

function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collection() {
  const {collection, activeSort, collections} = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-10 md:px-12">
      <CollectionFilterBar
        collections={collections}
        activeHandle={collection.handle}
      />
      <div className="mb-8 flex flex-col gap-4 border-b border-neutral-100 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
            {collection.title}
          </h1>
          {collection.description && (
            <p className="mt-2 max-w-xl font-sans text-[15px] text-folia-mist">
              {collection.description}
            </p>
          )}
        </div>
        <SortMenu active={activeSort} />
      </div>

      <PaginatedResourceSection<ProductItemFragment>
        // Lechuza ürünü koleksiyona elle eklense de ana sitede görünmez
        // (sayfa başına ürün sayısı azalabilir, kabul edildi).
        connection={{
          ...collection.products,
          nodes: collection.products.nodes.filter((p) => !isLechuza(p)),
        }}
        resourcesClassName="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5"
      >
        {({node: product, index}) => (
          <ProductCard
            key={product.id}
            product={product}
            loading={index < 8 ? 'eager' : undefined}
          />
        )}
      </PaginatedResourceSection>

      <Analytics.CollectionView
        data={{collection: {id: collection.id, handle: collection.handle}}}
      />
    </div>
  );
}

function SortMenu({active}: {active: string}) {
  const [searchParams, setSearchParams] = useSearchParams();
  return (
    <label className="flex items-center gap-2 font-sans text-[14px] text-neutral-600">
      Sırala
      <select
        value={active}
        onChange={(e) => {
          const next = new URLSearchParams(searchParams);
          next.set('sort', e.target.value);
          // Reset pagination cursors when the sort changes.
          next.delete('cursor');
          next.delete('direction');
          setSearchParams(next, {preventScrollReset: true});
        }}
        className="border border-neutral-300 bg-white px-3 py-2 font-sans text-base outline-none focus:border-folia-teal"
      >
        {Object.entries(SORT_OPTIONS).map(([value, {label}]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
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
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
  }
` as const;

const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: $sortKey,
        reverse: $reverse
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;
