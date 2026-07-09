import type {Storefront} from '@shopify/hydrogen';

/**
 * Reads merchant-owned `home_section` metaobjects via the Storefront API for the
 * editable home sections (hero, usp, giveaway).
 *
 * One metaobject type drives several sections, discriminated by the `type`
 * field:
 *   - `hero`     → single entry (eyebrow, heading, cta_label, cta_url)
 *   - `usp`      → one entry per "Neden Biz?" card (heading, body, position)
 *   - `giveaway` → single entry (heading = marquee message)
 *
 * The definition must be created in Shopify admin with Storefront access =
 * public_read and fields: type, eyebrow, heading, body, cta_label, cta_url
 * (single line text), position (integer). See docs/FOLIA-SETUP.md.
 *
 * Until that definition exists the query returns nothing and callers fall back
 * to their static content — so this is safe to ship before the schema is set up.
 */
export type HomeSection = {
  type: string;
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string;
  position: number;
};

const HOME_SECTIONS_QUERY = `#graphql
  query HomeSections($first: Int, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "home_section", first: $first) {
      nodes {
        id
        type: field(key: "type") {
          value
        }
        eyebrow: field(key: "eyebrow") {
          value
        }
        heading: field(key: "heading") {
          value
        }
        body: field(key: "body") {
          value
        }
        ctaLabel: field(key: "cta_label") {
          value
        }
        ctaUrl: field(key: "cta_url") {
          value
        }
        image: field(key: "image") {
          reference {
            ... on MediaImage {
              image {
                url
              }
            }
          }
        }
        position: field(key: "position") {
          value
        }
      }
    }
  }
` as const;

/**
 * Fetch all home sections. Returns [] on any error (e.g. the metaobject type is
 * not defined yet) so callers can fall back to static content. Use the helpers
 * below to pick a section by type.
 */
export async function getHomeSections(
  storefront: Storefront,
  options: {first?: number} = {},
): Promise<HomeSection[]> {
  const {first = 30} = options;
  try {
    const data = await storefront.query(HOME_SECTIONS_QUERY, {
      variables: {first},
    });
    const nodes = data?.metaobjects?.nodes ?? [];
    return nodes
      .map((n) => ({
        type: n.type?.value?.trim() ?? '',
        eyebrow: n.eyebrow?.value?.trim() ?? '',
        heading: n.heading?.value?.trim() ?? '',
        body: n.body?.value?.trim() ?? '',
        ctaLabel: n.ctaLabel?.value?.trim() ?? '',
        ctaUrl: n.ctaUrl?.value?.trim() ?? '',
        imageUrl: n.image?.reference?.image?.url ?? '',
        position: Number(n.position?.value) || 0,
      }))
      .filter((n) => n.type)
      .sort((a, b) => a.position - b.position);
  } catch (error) {
    console.error(
      'getHomeSections failed (metaobject type may be undefined):',
      error,
    );
    return [];
  }
}

/** First section of a given type, or undefined. */
export function pickSection(
  sections: HomeSection[],
  type: string,
): HomeSection | undefined {
  return sections.find((s) => s.type === type);
}

/** All sections of a given type, already position-sorted. */
export function pickSections(
  sections: HomeSection[],
  type: string,
): HomeSection[] {
  return sections.filter((s) => s.type === type);
}
