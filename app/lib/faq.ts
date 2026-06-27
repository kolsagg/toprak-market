import type {Storefront} from '@shopify/hydrogen';

/**
 * Reads merchant-owned `faq_item` metaobjects via the Storefront API for the
 * SSS (FAQ) page.
 *
 * The metaobject definition must be created in Shopify admin with Storefront
 * access = public_read and fields: question (single line text), answer
 * (multi-line text), position (integer, optional ordering). See
 * docs/FOLIA-SETUP.md.
 *
 * Until that definition exists the query returns nothing and the caller falls
 * back to its static questions — so this is safe to ship before the schema is
 * set up.
 */
export type Faq = {q: string; a: string};

const FAQ_QUERY = `#graphql
  query Faqs($first: Int, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "faq_item", first: $first) {
      nodes {
        id
        question: field(key: "question") {
          value
        }
        answer: field(key: "answer") {
          value
        }
        position: field(key: "position") {
          value
        }
      }
    }
  }
` as const;

/**
 * Fetch FAQ items, ordered by `position` (ascending). Returns [] on any error
 * (e.g. the metaobject type is not defined yet) so the caller can fall back to
 * static content.
 */
export async function getFaqs(
  storefront: Storefront,
  options: {first?: number} = {},
): Promise<Faq[]> {
  const {first = 50} = options;
  try {
    const data = await storefront.query(FAQ_QUERY, {variables: {first}});
    const nodes = data?.metaobjects?.nodes ?? [];
    return nodes
      .map((n) => ({
        q: n.question?.value?.trim() ?? '',
        a: n.answer?.value?.trim() ?? '',
        position: Number(n.position?.value) || 0,
      }))
      .filter((n) => n.q && n.a)
      .sort((a, b) => a.position - b.position)
      .map(({q, a}) => ({q, a}));
  } catch (error) {
    console.error('getFaqs failed (metaobject type may be undefined):', error);
    return [];
  }
}
