import type {Route} from './+types/($locale).lechuzaturkiye._index';
import {useLoaderData} from 'react-router';
import {getPaginationVariables, Pagination} from '@shopify/hydrogen';
import {LechuzaProductCard} from '~/components/lechuza/LechuzaProductCard';
import {
  LechuzaFeatures,
  LechuzaHowItWorks,
} from '~/components/lechuza/LechuzaIntro';
import {LECHUZA_ITEM_FRAGMENT} from '~/components/lechuza/lechuzaQueries';
import {LECHUZA_BASE_PATH, LECHUZA_ONLY_QUERY} from '~/lib/lechuza';
import {getLocaleFromRequest} from '~/lib/i18n';

export const meta: Route.MetaFunction = ({data}) => [
  {title: 'Lechuza Türkiye | Akıllı Saksılar'},
  {
    name: 'description',
    content:
      'Lechuza akıllı saksılar ve PON substrat, Toprak Market güvencesiyle Türkiye’de.',
  },
  ...(data?.canonical
    ? [{tagName: 'link' as const, rel: 'canonical', href: data.canonical}]
    : []),
];

export const links: Route.LinksFunction = () => [
  {rel: 'icon', type: 'image/svg+xml', href: '/lechuza-favicon.svg'},
];

/** ?tur= değeri -> Shopify ürün türü. Bilinmeyen değer tüm ürünleri gösterir. */
const TYPE_QUERY: Record<string, string> = {
  saksi: 'product_type:"Saksı"',
  pon: 'product_type:"PON"',
};

const TYPE_TITLE: Record<string, string> = {
  saksi: 'Saksılar',
  pon: 'PON Substrat',
};

export async function loader({context, request}: Route.LoaderArgs) {
  const url = new URL(request.url);
  const rawTur = url.searchParams.get('tur') ?? '';
  // Prototip zincirine (ör. ?tur=constructor) düşmemek için yalnız kendi anahtarlar.
  const isKnownTur =
    Object.hasOwn(TYPE_QUERY, rawTur) && Object.hasOwn(TYPE_TITLE, rawTur);
  const tur = isKnownTur ? rawTur : '';
  const typeQuery = isKnownTur ? TYPE_QUERY[tur] : undefined;
  const {pathPrefix} = getLocaleFromRequest(request);
  const canonical = `${url.origin}${pathPrefix}${LECHUZA_BASE_PATH}${
    tur ? `?tur=${tur}` : ''
  }`;
  const query = typeQuery
    ? `${LECHUZA_ONLY_QUERY} AND ${typeQuery}`
    : LECHUZA_ONLY_QUERY;

  const {products} = await context.storefront.query(LECHUZA_CATALOG_QUERY, {
    variables: {query, ...getPaginationVariables(request, {pageBy: 15})},
  });
  return {products, tur, canonical};
}

export default function LechuzaIndex() {
  const {products, tur} = useLoaderData<typeof loader>();

  return (
    <div>
      <section className="mx-auto max-w-[900px] px-6 py-14 text-center md:py-20">
        <p className="mb-4 text-[13px] font-bold tracking-[0.3em] text-lechuza-magenta">
          LECHUZA TÜRKİYE
        </p>
        <h1 className="text-[clamp(30px,4.4vw,48px)] font-semibold leading-tight">
          Akıllı saksılar
        </h1>
        <p className="mx-auto mt-4 max-w-[620px] text-[18px] leading-[28px] text-lechuza-muted">
          Su deposu sayesinde bitkileriniz haftalarca kendi kendine yetsin.
          Lechuza saksıları artık Türkiye’de, Toprak Market güvencesiyle.
        </p>
      </section>

      <LechuzaFeatures />

      <section className="mx-auto max-w-[1320px] px-4 pt-12 pb-20 md:px-12 md:pt-16">
        {tur ? (
          <h2 className="mb-6 text-[22px] font-bold">{TYPE_TITLE[tur]}</h2>
        ) : null}
        {products.nodes.length === 0 ? (
          <div className="bg-lechuza-soft px-6 py-20 text-center">
            <p className="text-[22px] font-medium">
              Ürünler çok yakında burada.
            </p>
            <p className="mt-2 text-lechuza-muted">
              Lechuza koleksiyonunu hazırlıyoruz, kısa süre içinde tekrar uğrayın.
            </p>
          </div>
        ) : (
          <Pagination connection={products}>
            {({nodes, isLoading, PreviousLink, NextLink}) => (
              <div>
                <div className="mb-6 flex justify-center">
                  <PreviousLink className="lechuza-btn">
                    {isLoading ? 'Yükleniyor…' : 'Öncekiler'}
                  </PreviousLink>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                  {nodes.map((product, index) => (
                    <LechuzaProductCard
                      key={product.id}
                      product={product}
                      loading={index < 8 ? 'eager' : undefined}
                    />
                  ))}
                </div>
                <div className="mt-10 flex justify-center">
                  <NextLink className="lechuza-btn">
                    {isLoading ? 'Yükleniyor…' : 'Daha fazla'}
                  </NextLink>
                </div>
              </div>
            )}
          </Pagination>
        )}
      </section>

      <LechuzaHowItWorks />
    </div>
  );
}

const LECHUZA_CATALOG_QUERY = `#graphql
  query LechuzaCatalog(
    $country: CountryCode
    $language: LanguageCode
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
      sortKey: BEST_SELLING,
      query: $query
    ) {
      nodes {
        ...LechuzaItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${LECHUZA_ITEM_FRAGMENT}
` as const;
