import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/($locale).blogs._index';
import {Image, getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import type {BlogIndexArticleFragment} from 'storefrontapi.generated';

export const meta: Route.MetaFunction = () => {
  return [{title: `Toprak Market | Keşfet`}];
};

export async function loader(args: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(args.request, {
    pageBy: 9,
  });

  const [{articles}] = await Promise.all([
    args.context.storefront.query(BLOG_ARTICLES_QUERY, {
      variables: {...paginationVariables},
    }),
  ]);

  return {articles};
}

export default function Blogs() {
  const {articles} = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h1 className="mb-3 font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
        Keşfet
      </h1>
      <p className="mb-10 max-w-[640px] font-sans text-[15px] leading-relaxed text-folia-mist">
        Bahçe bakımı, ilham ve rehberler — Toprak Market dünyasından yazılar.
      </p>
      {articles.nodes.length === 0 ? (
        <p className="py-16 text-center font-sans text-[15px] text-folia-mist">
          Henüz yazı yok — çok yakında.
        </p>
      ) : (
        <PaginatedResourceSection<BlogIndexArticleFragment>
          connection={articles}
          resourcesClassName="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {({node: article, index}) => (
            <ArticleCard
              article={article}
              featured={index === 0}
              key={article.id}
              loading={index < 3 ? 'eager' : 'lazy'}
            />
          )}
        </PaginatedResourceSection>
      )}
    </div>
  );
}

function ArticleCard({
  article,
  featured,
  loading,
}: {
  article: BlogIndexArticleFragment;
  featured?: boolean;
  loading?: 'eager' | 'lazy';
}) {
  const publishedAt = new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  return (
    <Link
      to={`/blogs/${article.blog.handle}/${article.handle}`}
      prefetch="intent"
      className={`group block ${featured ? 'sm:col-span-2 lg:col-span-3' : ''}`}
    >
      <div
        className={
          featured ? 'gap-8 lg:grid lg:grid-cols-2 lg:items-center' : ''
        }
      >
        {article.image && (
          <div className="overflow-hidden">
            <Image
              alt={article.image.altText || article.title}
              aspectRatio={featured ? '16/10' : '3/2'}
              data={article.image}
              loading={loading}
              sizes={
                featured
                  ? '(min-width: 1024px) 50vw, 100vw'
                  : '(min-width: 768px) 33vw, 100vw'
              }
              className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <div className={featured ? 'mt-5 lg:mt-0' : 'mt-4'}>
          <small className="block font-sans text-[13px] uppercase tracking-[0.12em] text-folia-mist">
            {publishedAt}
          </small>
          <h3
            className={`mt-2 font-display font-medium ${
              featured ? 'text-[clamp(22px,2.6vw,32px)]' : 'text-[18px]'
            }`}
          >
            {article.title}
          </h3>
          {article.excerpt && (
            <p
              className={`mt-2 font-sans text-[14px] leading-relaxed text-folia-mist ${
                featured ? 'max-w-[520px]' : 'line-clamp-2'
              }`}
            >
              {article.excerpt}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/articles
const BLOG_ARTICLES_QUERY = `#graphql
  query BlogIndexArticles(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    articles(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      sortKey: PUBLISHED_AT,
      reverse: true
    ) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        ...BlogIndexArticle
      }
    }
  }
  fragment BlogIndexArticle on Article {
    id
    title
    handle
    excerpt
    publishedAt
    image {
      id
      altText
      url
      width
      height
    }
    blog {
      handle
    }
  }
` as const;
