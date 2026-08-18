import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {useAside} from '~/components/Aside';
import {AddToCartButton} from '~/components/AddToCartButton';
import {WishlistButton} from '~/components/folia/WishlistButton';

/**
 * Structural shape the card needs. Every product GraphQL fragment in this
 * storefront (CollectionItem, ProductItem, RecommendedProduct, FirsatProduct…)
 * is a superset of this, so they're assignable without mapping. Client-side
 * sources (recently viewed) build this object by hand.
 */
export interface ProductCardData {
  id: string;
  handle: string;
  title: string;
  featuredImage?: {
    id?: string | null;
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  priceRange: {minVariantPrice: {amount: string; currencyCode: CurrencyCode}};
  /** Optional. When its min amount is above the current price the card shows the
   * old price struck through; fragments that omit it render the plain price. */
  compareAtPriceRange?: {
    minVariantPrice: {amount: string; currencyCode: CurrencyCode};
  } | null;
  selectedOrFirstAvailableVariant?: {
    id: string;
    availableForSale: boolean;
  } | null;
}

/**
 * The site-wide product tile: image hover-zoom, floating wishlist toggle, a
 * slide-up "Sepete Ekle" (or "Stokta Yok" badge), title with hover underline
 * and price. Used everywhere products are shown in a grid.
 *
 * When `selectedOrFirstAvailableVariant` is absent (e.g. a legacy recently
 * viewed entry stored before variant data was tracked) the add-to-cart bar is
 * omitted — the card still links to the PDP.
 */
export function ProductCard({
  product,
  loading,
}: {
  product: ProductCardData;
  loading?: 'eager' | 'lazy';
}) {
  const {open} = useAside();
  const variant = product.selectedOrFirstAvailableVariant;
  const pdp = `/products/${product.handle}`;
  const price = product.priceRange.minVariantPrice;
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const onSale = compareAt && Number(compareAt.amount) > Number(price.amount);
  return (
    <div className="group relative">
      <div className="relative overflow-hidden">
        <Link to={pdp} prefetch="intent" className="block">
          {product.featuredImage && (
            <Image
              data={product.featuredImage}
              aspectRatio="4/5"
              loading={loading}
              sizes="(min-width: 1024px) 20vw, (min-width: 640px) 25vw, 50vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </Link>
        <WishlistButton
          floating
          className="opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100"
          item={{
            id: product.id,
            handle: product.handle,
            title: product.title,
            image: product.featuredImage?.url,
            price: product.priceRange.minVariantPrice.amount,
            currencyCode: product.priceRange.minVariantPrice.currencyCode,
            variantId: variant?.id,
            available: variant?.availableForSale,
          }}
        />
        {variant && variant.availableForSale ? (
          <div className="absolute inset-x-0 bottom-0 translate-y-0 transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0">
            <AddToCartButton
              lines={[
                {
                  merchandiseId: variant.id,
                  quantity: 1,
                  // Synthetic variant so useOptimisticCart can render the line
                  // before the server responds (the card fragments only carry
                  // id/availableForSale). selectedOptions must be an array —
                  // CartLineItem reads its .length.
                  selectedVariant: {
                    id: variant.id,
                    availableForSale: variant.availableForSale,
                    title: product.title,
                    selectedOptions: [],
                    image: product.featuredImage ?? undefined,
                    price: product.priceRange.minVariantPrice,
                    product: {
                      id: product.id,
                      handle: product.handle,
                      title: product.title,
                    },
                  },
                },
              ]}
              onClick={() => open('cart')}
              className="folia-soft w-full border-2 border-folia-ink bg-folia-ink/80 py-[10px] font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              Sepete Ekle
            </AddToCartButton>
          </div>
        ) : variant ? (
          <div className="absolute inset-x-0 bottom-0 bg-neutral-900/80 py-3 text-center font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-white">
            Stokta Yok
          </div>
        ) : null}
      </div>
      <Link to={pdp} prefetch="intent" className="mt-2.5 inline-block">
        <h3 className="relative inline-block font-display text-[14px] font-medium leading-snug">
          {product.title}
          <span className="nav-underline" />
        </h3>
      </Link>
      <div className="mt-1 flex items-center gap-2 font-sans text-[13px]">
        {onSale ? (
          <>
            <span className="font-semibold text-folia-terracotta">
              <Money data={price} />
            </span>
            <span className="text-folia-mist line-through">
              <Money data={compareAt} />
            </span>
          </>
        ) : (
          <span className="text-folia-mist">
            <Money data={price} />
          </span>
        )}
      </div>
      <p className="mt-0.5 font-sans text-[11px] text-folia-mist">KDV dahil</p>
    </div>
  );
}
