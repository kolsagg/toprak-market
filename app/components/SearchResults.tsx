import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SectionHeading({children}: {children: React.ReactNode}) {
  return (
    <h2 className="mb-6 font-display text-[22px] font-semibold">{children}</h2>
  );
}

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div>
      <SectionHeading>Rehberler</SectionHeading>
      <ul className="flex flex-col divide-y divide-neutral-200 border-y border-neutral-200">
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <li key={article.id}>
              <Link
                prefetch="intent"
                to={articleUrl}
                className="block py-4 font-sans text-[15px] transition hover:text-folia-teal"
              >
                {article.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div>
      <SectionHeading>Sayfalar</SectionHeading>
      <ul className="flex flex-col divide-y divide-neutral-200 border-y border-neutral-200">
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <li key={page.id}>
              <Link
                prefetch="intent"
                to={pageUrl}
                className="block py-4 font-sans text-[15px] transition hover:text-folia-teal"
              >
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div>
      <SectionHeading>Ürünler</SectionHeading>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const image = product?.selectedOrFirstAvailableVariant?.image;

            return (
              <Link
                key={product.id}
                prefetch="intent"
                to={productUrl}
                className="group block"
              >
                <div className="overflow-hidden">
                  {image && (
                    <Image
                      data={image}
                      alt={product.title}
                      aspectRatio="3/4"
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <h3 className="mt-3 font-display text-[16px] font-medium">
                  {product.title}
                </h3>
                <div className="mt-1 font-sans text-[14px] text-folia-mist">
                  {price && <Money data={price} />}
                </div>
              </Link>
            );
          });

          return (
            <div className="flex flex-col gap-8">
              <div className="flex justify-center">
                <PreviousLink className="font-sans text-[13px] tracking-[0.16em] text-folia-mist hover:text-folia-ink">
                  {isLoading ? 'Yükleniyor…' : <span>↑ Öncekiler</span>}
                </PreviousLink>
              </div>
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {ItemsMarkup}
              </div>
              <div className="flex justify-center">
                <NextLink className="font-sans text-[13px] tracking-[0.16em] text-folia-mist hover:text-folia-ink">
                  {isLoading ? 'Yükleniyor…' : <span>Daha fazla ↓</span>}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

function SearchResultsEmpty() {
  return (
    <p className="font-sans text-[15px] text-folia-mist">
      Sonuç bulunamadı, farklı bir arama deneyin.
    </p>
  );
}
