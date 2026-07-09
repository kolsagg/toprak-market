import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {useRecentlyViewed} from '~/lib/recentlyViewed';
import {ProductCard} from '~/components/ProductCard';

/** Renders the visitor's recently viewed products (client-side, localStorage). */
export function RecentlyViewed({excludeId}: {excludeId?: string}) {
  const items = useRecentlyViewed(excludeId);
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h2 className="mb-8 font-display text-[clamp(22px,2.6vw,30px)] font-semibold">
        Son Gezdiklerin
      </h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
        {items.slice(0, 4).map((p) => (
          <ProductCard
            key={p.id}
            product={{
              id: p.id,
              handle: p.handle,
              title: p.title,
              featuredImage: p.image ? {url: p.image} : null,
              priceRange: {
                minVariantPrice: {
                  amount: p.price ?? '0',
                  currencyCode: (p.currencyCode ?? 'TRY') as CurrencyCode,
                },
              },
              selectedOrFirstAvailableVariant: p.variantId
                ? {id: p.variantId, availableForSale: p.available ?? true}
                : null,
            }}
          />
        ))}
      </div>
    </section>
  );
}
