import {Link} from 'react-router';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {useWishlist} from '~/lib/wishlist';
import {ProductCard} from '~/components/ProductCard';

export const meta = () => [{title: 'Toprak Market | Favorilerim'}];

export default function Wishlist() {
  const {items} = useWishlist();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h1 className="mb-8 font-display text-[clamp(26px,3.4vw,40px)] font-semibold">
        Favorilerim
      </h1>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-6 font-sans text-[16px] text-folia-mist">
            Henüz favori ürünün yok.
          </p>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="inline-block bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
          >
            ÜRÜNLERİ KEŞFET
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
          {items.map((item) => (
            <ProductCard
              key={item.id}
              product={{
                id: item.id,
                handle: item.handle,
                title: item.title,
                featuredImage: item.image ? {url: item.image} : null,
                priceRange: {
                  minVariantPrice: {
                    amount: item.price ?? '0',
                    currencyCode: (item.currencyCode ?? 'TRY') as CurrencyCode,
                  },
                },
                selectedOrFirstAvailableVariant: item.variantId
                  ? {
                      id: item.variantId,
                      availableForSale: item.available ?? true,
                    }
                  : null,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
