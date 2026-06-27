import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {Money, type OptimisticCart} from '@shopify/hydrogen';
import {useId} from 'react';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

export function CartSummary({cart, layout}: CartSummaryProps) {
  const summaryId = useId();

  return (
    <div
      aria-labelledby={summaryId}
      className={
        layout === 'page'
          ? 'border border-neutral-200 bg-folia-peach/5 p-6 lg:sticky lg:top-[128px]'
          : 'border-t border-neutral-200 bg-white p-4'
      }
    >
      <h4
        id={summaryId}
        className="mb-4 font-display text-[18px] font-semibold"
      >
        Sipariş Özeti
      </h4>
      <dl
        role="group"
        className="flex items-center justify-between font-sans text-[15px]"
      >
        <dt className="text-folia-mist">Ara Toplam</dt>
        <dd className="font-medium">
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart?.cost?.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>
      <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} />
      <p className="mt-3 font-sans text-[12px] leading-relaxed text-neutral-400">
        Kargo ve vergiler ödeme adımında hesaplanır.
      </p>
    </div>
  );
}

function CartCheckoutActions({checkoutUrl}: {checkoutUrl?: string}) {
  if (!checkoutUrl) return null;

  return (
    <a
      href={checkoutUrl}
      target="_self"
      className="folia-shine mt-5 block bg-folia-teal py-4 text-center font-sans text-[13px] font-semibold tracking-[0.2em] text-white transition hover:bg-folia-teal-dark"
    >
      ÖDEMEYE GEÇ &rarr;
    </a>
  );
}
