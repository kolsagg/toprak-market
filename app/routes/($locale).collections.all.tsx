import type {Route} from './+types/($locale).collections.all';
import {useLoaderData, useSearchParams} from 'react-router';
import {getPaginationVariables} from '@shopify/hydrogen';
import type {ProductSortKeys} from '@shopify/hydrogen/storefront-api-types';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductCard} from '~/components/ProductCard';
import {
  CollectionFilterBar,
  CATEGORY_NAV_QUERY,
} from '~/components/folia/CollectionFilterBar';
import type {CollectionItemFragment} from 'storefrontapi.generated';
import {SOIL_MIX_INGREDIENT_TAG} from '~/lib/soilMix';
import {LECHUZA_EXCLUDE_QUERY} from '~/lib/lechuza';

export const meta: Route.MetaFunction = () => {
  return [{title: `Toprak Market | Tüm Ürünler`}];
};

const SORT_OPTIONS: Record<
  string,
  {label: string; sortKey: ProductSortKeys; reverse: boolean}
> = {
  featured: {label: 'Öne çıkanlar', sortKey: 'BEST_SELLING', reverse: false},
  'price-asc': {label: 'Fiyat: Artan', sortKey: 'PRICE', reverse: false},
  'price-desc': {label: 'Fiyat: Azalan', sortKey: 'PRICE', reverse: true},
  newest: {label: 'En yeniler', sortKey: 'CREATED_AT', reverse: true},
  title: {label: 'İsim: A–Z', sortKey: 'TITLE', reverse: false},
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {pageBy: 15});

  const url = new URL(request.url);
  const sortParam = url.searchParams.get('sort') ?? 'featured';
  const sort = SORT_OPTIONS[sortParam] ?? SORT_OPTIONS.featured;

  const [{products}, {collections}] = await Promise.all([
    storefront.query(CATALOG_QUERY, {
      variables: {
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        // Mix ingredients are building blocks, not standalone catalog products.
        // Lechuza ürünleri yalnız /lechuzaturkiye alt sitesinde görünür.
        query: `-tag:${SOIL_MIX_INGREDIENT_TAG} ${LECHUZA_EXCLUDE_QUERY}`,
        ...paginationVariables,
      },
    }),
    storefront.query(CATEGORY_NAV_QUERY),
  ]);
  return {products, activeSort: sortParam, collections: collections.nodes};
}

function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collection() {
  const {products, activeSort, collections} = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-10 md:px-12">
      <CollectionFilterBar collections={collections} activeHandle="all" />
      <div className="mb-8 flex flex-col gap-4 border-b border-neutral-100 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          Tüm Ürünler
        </h1>
        <label className="flex items-center gap-2 font-sans text-[14px] text-neutral-600">
          Sırala
          <select
            value={activeSort}
            onChange={(e) => {
              const next = new URLSearchParams(searchParams);
              next.set('sort', e.target.value);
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
      </div>

      <PaginatedResourceSection<CollectionItemFragment>
        connection={products}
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
    </div>
  );
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
    id
    handle
    title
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
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
  }
` as const;

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $sortKey: ProductSortKeys
    $reverse: Boolean
    $query: String
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      sortKey: $sortKey,
      reverse: $reverse,
      query: $query
    ) {
      nodes {
        ...CollectionItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
` as const;
