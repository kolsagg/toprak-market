import {
  startTransition,
  useEffect,
  useState,
  type RefObject,
} from 'react';
import {Money} from '@shopify/hydrogen';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import type {ProductFragment} from 'storefrontapi.generated';

/**
 * Mobile-only bottom bar that slides in once the buy form leaves the
 * viewport. Shares the PDP quantity state so both CTAs add the same line.
 */
export function StickyBuyBar({
  watchRef,
  selectedVariant,
  title,
  quantity,
}: {
  watchRef: RefObject<HTMLDivElement | null>;
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  title: string;
  quantity: number;
}) {
  const [show, setShow] = useState(false);
  const {open} = useAside();

  useEffect(() => {
    const el = watchRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      startTransition(() => setShow(!entry.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, [watchRef]);

  const inStock = !!selectedVariant?.availableForSale;

  return (
    <div
      data-testid="sticky-buy-bar"
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-50 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 transition-[transform,visibility] duration-300 md:hidden ${
        show ? 'visible translate-y-0' : 'pointer-events-none invisible translate-y-full'
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[14px] font-semibold">
          {title}
        </p>
        {selectedVariant?.price && (
          <Money
            as="span"
            className="font-sans text-[14px] text-folia-mist"
            data={selectedVariant.price}
          />
        )}
      </div>
      <AddToCartButton
        disabled={!selectedVariant || !inStock}
        className="folia-shine bg-folia-teal px-6 py-3 font-sans text-[12px] font-semibold tracking-[0.15em] text-white disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => open('cart')}
        lines={
          selectedVariant
            ? [{merchandiseId: selectedVariant.id, quantity, selectedVariant}]
            : []
        }
      >
        {inStock ? 'Sepete Ekle' : 'Tükendi'}
      </AddToCartButton>
    </div>
  );
}
