import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/($locale).blogs.$blogHandle.$articleHandle';
import {Image} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Toprak Market | ${data?.article.title ?? ''}`}];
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
async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  const {blogHandle, articleHandle} = params;

  if (!articleHandle || !blogHandle) {
    throw new Response('Yazı bulunamadı', {status: 404});
  }

  const [{blog}] = await Promise.all([
    context.storefront.query(ARTICLE_QUERY, {
      variables: {blogHandle, articleHandle},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!blog?.articleByHandle) {
    throw new Response('Yazı bulunamadı', {status: 404});
  }

  redirectIfHandleIsLocalized(
    request,
    {
      handle: articleHandle,
      data: blog.articleByHandle,
    },
    {
      handle: blogHandle,
      data: blog,
    },
  );

  const article = blog.articleByHandle;
  const related = blog.relatedArticles.nodes
    .filter((node) => node.handle !== article.handle)
    .slice(0, 3);

  return {article, blog: {handle: blog.handle, title: blog.title}, related};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Article() {
  const {article, blog, related} = useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  const publishedDate = new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  return (
    <article className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <div className="mb-6">
        <Link
          to={`/blogs/${blog.handle}`}
          prefetch="intent"
          className="font-sans text-[14px] text-folia-mist transition hover:text-folia-teal"
        >
          ← {blog.title}
        </Link>
      </div>
      <header className="mb-8">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          {title}
        </h1>
        <div className="mt-3 font-sans text-[14px] text-folia-mist">
          <time dateTime={article.publishedAt}>{publishedDate}</time>
          {author?.name ? (
            <>
              {' · '}
              <address className="inline not-italic">{author.name}</address>
            </>
          ) : null}
        </div>
      </header>

      {image && (
        <Image
          data={image}
          sizes="90vw"
          loading="eager"
          aspectRatio="16/9"
          className="mb-8 w-full object-cover"
        />
      )}
      <div
        dangerouslySetInnerHTML={{__html: contentHtml}}
        className="font-sans text-[15px] leading-relaxed text-folia-ink [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-semibold [&_p]:mb-4 [&_a]:text-folia-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-1 [&_img]:my-6"
      />

      {related.length > 0 && (
        <aside className="mt-14 border-t border-neutral-200 pt-10">
          <h2 className="mb-6 font-display text-[22px] font-semibold">
            İlgili Yazılar
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {related.map((node) => (
              <Link
                key={node.id}
                to={`/blogs/${blog.handle}/${node.handle}`}
                prefetch="intent"
                className="group block"
              >
                {node.image && (
                  <div className="overflow-hidden">
                    <Image
                      alt={node.image.altText || node.title}
                      aspectRatio="3/2"
                      data={node.image}
                      loading="lazy"
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <h3 className="mt-3 font-display text-[16px] font-medium">
                  {node.title}
                </h3>
              </Link>
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      title
      articleByHandle(handle: $articleHandle) {
        handle
        title
        contentHtml
        publishedAt
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
      relatedArticles: articles(first: 4, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          id
          title
          handle
          publishedAt
          image {
            id
            altText
            url
            width
            height
          }
        }
      }
    }
  }
` as const;
