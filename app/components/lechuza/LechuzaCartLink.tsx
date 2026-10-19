import {Suspense} from 'react';
import {Await, useAsyncValue} from 'react-router';
import {useOptimisticCart} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

function CartButton({count}: {count: number}) {
  const {open} = useAside();
  return (
    <a
      href="/cart"
      aria-label={`Sepet (${count} ürün)`}
      className="relative flex h-11 w-11 items-center justify-center text-lechuza-ink"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
      }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M6.5 8 H17.5 L16.6 20 H7.4 Z" />
        <path d="M9 8 V6.5 a3 3 0 0 1 6 0 V8" />
      </svg>
      {count > 0 && (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-lechuza-magenta px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </a>
  );
}

function CartCount() {
  const original = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(original);
  const count = (cart?.lines?.nodes ?? []).reduce(
    (sum, line) => sum + (line.quantity ?? 0),
    0,
  );
  return <CartButton count={count} />;
}

export function LechuzaCartLink({
  cart,
}: {
  cart: Promise<CartApiQueryFragment | null>;
}) {
  return (
    <Suspense fallback={<CartButton count={0} />}>
      <Await resolve={cart}>
        <CartCount />
      </Await>
    </Suspense>
  );
}
