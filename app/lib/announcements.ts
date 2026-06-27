import type {Storefront} from '@shopify/hydrogen';

/**
 * Reads merchant-owned `announcement` metaobjects via the Storefront API for the
 * header marquee.
 *
 * The metaobject definition must be created in Shopify admin with Storefront
 * access = public_read and fields: message (single line text), position
 * (integer, optional ordering). See docs/FOLIA-SETUP.md.
 *
 * Until that definition exists the query returns nothing and the caller falls
 * back to its static messages — so this is safe to ship before the schema is set
 * up.
 */
const ANNOUNCEMENTS_QUERY = `#graphql
  query Announcements($first: Int, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "announcement", first: $first) {
      nodes {
        id
        message: field(key: "message") {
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
 * Fetch announcement messages, ordered by `position` (ascending). Returns [] on
 * any error (e.g. the metaobject type is not defined yet) so callers can fall
 * back to static content.
 */
export async function getAnnouncements(
  storefront: Storefront,
  options: {first?: number} = {},
): Promise<string[]> {
  const {first = 10} = options;
  try {
    const data = await storefront.query(ANNOUNCEMENTS_QUERY, {
      variables: {first},
    });
    const nodes = data?.metaobjects?.nodes ?? [];
    return nodes
      .map((n) => ({
        message: n.message?.value?.trim() ?? '',
        position: Number(n.position?.value) || 0,
      }))
      .filter((n) => n.message)
      .sort((a, b) => a.position - b.position)
      .map((n) => n.message);
  } catch (error) {
    console.error(
      'getAnnouncements failed (metaobject type may be undefined):',
      error,
    );
    return [];
  }
}
