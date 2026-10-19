import {Link} from 'react-router';
import type {CategoryNavFragment} from 'storefrontapi.generated';
import {SOIL_MIX_COLLECTION_HANDLES} from '~/lib/soilMix';
import {isLechuzaCollection} from '~/lib/lechuza';

/**
 * Horizontal chip row for jumping between collections on the product-listing
 * pages. Reused by /collections/all and /collections/$handle. `activeHandle` is
 * `'all'` on the catalog page or the current collection handle otherwise.
 */
export function CollectionFilterBar({
  collections,
  activeHandle,
}: {
  collections: CategoryNavFragment[];
  activeHandle: string;
}) {
  // The three ingredient collections back the mix builder; they are not
  // browsable categories.
  const visible = collections.filter(
    (collection) =>
      !SOIL_MIX_COLLECTION_HANDLES.includes(collection.handle) &&
      !isLechuzaCollection(collection),
  );

  if (!visible.length) return null;

  return (
    <nav
      aria-label="Kategoriler"
      className="mb-8 flex flex-wrap gap-2 border-b border-neutral-100 pb-6"
    >
      <Chip to="/collections/all" active={activeHandle === 'all'}>
        Tümü
      </Chip>
      {visible.map((collection) => (
        <Chip
          key={collection.id}
          to={`/collections/${collection.handle}`}
          active={activeHandle === collection.handle}
        >
          {collection.title}
        </Chip>
      ))}
    </nav>
  );
}

function Chip({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      prefetch="intent"
      aria-current={active ? 'page' : undefined}
      className={
        'rounded-full border px-4 py-2 font-sans text-[14px] transition-colors ' +
        (active
          ? 'border-folia-teal bg-folia-teal text-white'
          : 'border-neutral-300 text-neutral-700 hover:border-folia-teal hover:text-folia-teal')
      }
    >
      {children}
    </Link>
  );
}

export const CATEGORY_NAV_FRAGMENT = `#graphql
  fragment CategoryNav on Collection {
    id
    title
    handle
  }
` as const;

export const CATEGORY_NAV_QUERY = `#graphql
  ${CATEGORY_NAV_FRAGMENT}
  query CategoryNav($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collections(first: 50) {
      nodes {
        ...CategoryNav
      }
    }
  }
` as const;
