import type {Storefront} from '@shopify/hydrogen';

/**
 * Reads merchant-owned `review` metaobjects via the Storefront API.
 *
 * The metaobject definition must be created in Shopify admin with Storefront
 * access = public_read and fields: rating, title, body, author_name, status,
 * product (product reference). See docs/FOLIA-SETUP.md.
 *
 * Until that definition exists the query returns nothing and callers fall back
 * to their static content — so this is safe to ship before the schema is set up.
 */
export type Review = {
  id: string;
  rating: number;
  title: string;
  body: string;
  author: string;
  productId: string | null;
};

const REVIEWS_QUERY = `#graphql
  query Reviews($first: Int, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "review", first: $first) {
      nodes {
        id
        rating: field(key: "rating") {
          value
        }
        title: field(key: "title") {
          value
        }
        body: field(key: "body") {
          value
        }
        author: field(key: "author_name") {
          value
        }
        status: field(key: "status") {
          value
        }
        product: field(key: "product") {
          reference {
            __typename
            ... on Product {
              id
            }
          }
        }
      }
    }
  }
` as const;

/**
 * Fetch approved reviews. `productId` filters to a single product's reviews.
 * Returns [] on any error (e.g. the metaobject type is not defined yet).
 */
export async function getReviews(
  storefront: Storefront,
  options: {first?: number; productId?: string} = {},
): Promise<Review[]> {
  const {first = 100, productId} = options;
  try {
    const data = await storefront.query(REVIEWS_QUERY, {variables: {first}});
    const nodes = data?.metaobjects?.nodes ?? [];
    const reviews = nodes
      .map((n): Review => {
        const ref = n.product?.reference;
        return {
          id: n.id,
          rating: Math.max(0, Math.min(5, Number(n.rating?.value) || 0)),
          title: n.title?.value ?? '',
          body: n.body?.value ?? '',
          author: n.author?.value ?? '',
          productId:
            ref && '__typename' in ref && ref.__typename === 'Product'
              ? ref.id
              : null,
        };
      })
      // Show approved reviews; treat a missing status as approved.
      .filter((r) => {
        const status = nodes.find((n) => n.id === r.id)?.status?.value;
        return !status || status === 'approved';
      });

    return productId
      ? reviews.filter((r) => r.productId === productId)
      : reviews;
  } catch (error) {
    console.error('getReviews failed (metaobject type may be undefined):', error);
    return [];
  }
}

/** Average rating rounded to one decimal, or null when there are no reviews. */
export function averageRating(reviews: Review[]): number | null {
  if (!reviews.length) return null;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}
