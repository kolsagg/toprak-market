import {Link} from 'react-router';
import {Image, Pagination} from '@shopify/hydrogen';
import {ProductCard, type ProductCardData} from '~/components/ProductCard';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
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

SearchResults.Grid = SearchResultsGrid;
SearchResults.Empty = SearchResultsEmpty;

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** Small type badge pinned to the top-left of every result tile. */
function TypeBadge({children}: {children: React.ReactNode}) {
  return (
    <span className="absolute left-3 top-3 z-10 bg-white px-2.5 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-folia-ink">
      {children}
    </span>
  );
}

/**
 * Unified search grid: products, blog articles and pages share one grid, each
 * tile carrying a type badge (ÜRÜN / BLOG / SAYFA). Products reuse the
 * site-wide ProductCard; articles and pages render bespoke tiles matching the
 * card silhouette. Products lead, then articles, then pages.
 */
function SearchResultsGrid({
  products,
  articles,
  pages,
  term,
}: SearchItems & {term: string}) {
  const hasProducts = Boolean(products?.nodes?.length);

  return (
    <Pagination connection={products}>
      {({nodes, isLoading, NextLink, PreviousLink}) => (
        <div className="flex flex-col gap-10">
          {hasProducts ? (
            <div className="flex justify-center">
              <PreviousLink className="font-sans text-[13px] tracking-[0.16em] text-folia-mist hover:text-folia-ink">
                {isLoading ? 'Yükleniyor…' : <span>↑ Öncekiler</span>}
              </PreviousLink>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 lg:grid-cols-5">
            {nodes.map((product) => (
              <div className="relative" key={product.id}>
                <TypeBadge>Ürün</TypeBadge>
                <ProductCard product={product as ProductCardData} />
              </div>
            ))}

            {articles?.nodes?.map((article) => {
              const articleUrl = urlWithTrackingParams({
                baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
                trackingParams: article.trackingParameters,
                term,
              });

              return (
                <Link
                  key={article.id}
                  prefetch="intent"
                  to={articleUrl}
                  className="group relative block"
                >
                  <TypeBadge>Blog</TypeBadge>
                  <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                    {article.image?.url && (
                      <Image
                        data={article.image}
                        alt={article.title}
                        aspectRatio="3/4"
                        sizes="(min-width: 768px) 25vw, 50vw"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  {article.publishedAt && (
                    <div className="mt-3 font-sans text-[11px] uppercase tracking-[0.14em] text-folia-mist">
                      {dateFormatter.format(new Date(article.publishedAt))}
                    </div>
                  )}
                  <h3 className="relative mt-1 inline-block font-display text-[16px] font-medium">
                    {article.title}
                    <span className="nav-underline" />
                  </h3>
                </Link>
              );
            })}

            {pages?.nodes?.map((page) => {
              const pageUrl = urlWithTrackingParams({
                baseUrl: `/pages/${page.handle}`,
                trackingParams: page.trackingParameters,
                term,
              });

              return (
                <Link
                  key={page.id}
                  prefetch="intent"
                  to={pageUrl}
                  className="group relative block"
                >
                  <TypeBadge>Sayfa</TypeBadge>
                  <div className="flex aspect-[3/4] items-center justify-center bg-neutral-100 p-6 text-center transition-colors group-hover:bg-neutral-200/70">
                    <h3 className="font-display text-[18px] font-medium text-folia-ink">
                      {page.title}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>

          {hasProducts ? (
            <div className="flex justify-center">
              <NextLink className="font-sans text-[13px] tracking-[0.16em] text-folia-mist hover:text-folia-ink">
                {isLoading ? 'Yükleniyor…' : <span>Daha fazla ↓</span>}
              </NextLink>
            </div>
          ) : null}
        </div>
      )}
    </Pagination>
  );
}

function SearchResultsEmpty() {
  return (
    <p className="font-sans text-[15px] text-folia-mist">
      Sonuç bulunamadı, farklı bir arama deneyin.
    </p>
  );
}
