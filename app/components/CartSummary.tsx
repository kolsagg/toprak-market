import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {CartForm, Money, type OptimisticCart} from '@shopify/hydrogen';
import {useEffect, useId, useRef, useState} from 'react';
import {useFetcher} from 'react-router';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

export function CartSummary({cart, layout}: CartSummaryProps) {
  const className =
    layout === 'page' ? 'cart-summary-page' : 'cart-summary-aside';
  const summaryId = useId();
  const discountsHeadingId = useId();
  const discountCodeInputId = useId();
  const giftCardHeadingId = useId();
  const giftCardInputId = useId();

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
      <CartDiscounts
        discountCodes={cart?.discountCodes}
        discountsHeadingId={discountsHeadingId}
        discountCodeInputId={discountCodeInputId}
      />
      <CartGiftCard
        giftCardCodes={cart?.appliedGiftCards}
        giftCardHeadingId={giftCardHeadingId}
        giftCardInputId={giftCardInputId}
      />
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
      className="mt-5 block bg-folia-teal py-4 text-center font-sans text-[13px] font-semibold tracking-[0.2em] text-white transition hover:bg-folia-teal-dark"
    >
      ÖDEMEYE GEÇ &rarr;
    </a>
  );
}

function CartDiscounts({
  discountCodes,
  discountsHeadingId,
  discountCodeInputId,
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
  discountsHeadingId: string;
  discountCodeInputId: string;
}) {
  const codes: string[] =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  return (
    <section aria-label="İndirimler" className="mt-4">
      {/* Have existing discount, display it with a remove option */}
      <dl hidden={!codes.length}>
        <div className="mb-2 flex items-center justify-between font-sans text-[14px]">
          <dt id={discountsHeadingId} className="text-folia-mist">
            İndirim
          </dt>
          <UpdateDiscountForm>
            <div
              className="flex items-center gap-2"
              role="group"
              aria-labelledby={discountsHeadingId}
            >
              <code className="font-sans text-folia-teal">
                {codes?.join(', ')}
              </code>
              <button
                type="submit"
                aria-label="İndirimi kaldır"
                className="text-[12px] text-folia-mist underline-offset-4 hover:text-folia-terracotta hover:underline"
              >
                Kaldır
              </button>
            </div>
          </UpdateDiscountForm>
        </div>
      </dl>

      {/* Show an input to apply a discount */}
      <UpdateDiscountForm discountCodes={codes}>
        <div className="flex items-center gap-2">
          <label htmlFor={discountCodeInputId} className="sr-only">
            İndirim kodu
          </label>
          <input
            id={discountCodeInputId}
            type="text"
            name="discountCode"
            placeholder="İndirim kodu"
            className="min-w-0 flex-1 border border-neutral-300 bg-white px-3 py-2 font-sans text-base outline-none focus:border-folia-teal"
          />
          <button
            type="submit"
            aria-label="İndirim kodunu uygula"
            className="shrink-0 border border-folia-ink px-4 py-2 font-sans text-[12px] font-semibold tracking-[0.1em] transition hover:bg-folia-ink hover:text-white"
          >
            UYGULA
          </button>
        </div>
      </UpdateDiscountForm>
    </section>
  );
}

function UpdateDiscountForm({
  discountCodes,
  children,
}: {
  discountCodes?: string[];
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{
        discountCodes: discountCodes || [],
      }}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({
  giftCardCodes,
  giftCardHeadingId,
  giftCardInputId,
}: {
  giftCardCodes: CartApiQueryFragment['appliedGiftCards'] | undefined;
  giftCardHeadingId: string;
  giftCardInputId: string;
}) {
  const giftCardCodeInput = useRef<HTMLInputElement>(null);
  const removeButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const previousCardIdsRef = useRef<string[]>([]);
  const giftCardAddFetcher = useFetcher({key: 'gift-card-add'});
  const [removedCardIndex, setRemovedCardIndex] = useState<number | null>(null);

  useEffect(() => {
    if (giftCardAddFetcher.data) {
      if (giftCardCodeInput.current !== null) {
        giftCardCodeInput.current.value = '';
      }
    }
  }, [giftCardAddFetcher.data]);

  useEffect(() => {
    const currentCardIds = giftCardCodes?.map((card) => card.id) || [];

    if (removedCardIndex !== null && giftCardCodes) {
      const focusTargetIndex = Math.min(
        removedCardIndex,
        giftCardCodes.length - 1,
      );
      const focusTargetCard = giftCardCodes[focusTargetIndex];
      const focusButton = focusTargetCard
        ? removeButtonRefs.current.get(focusTargetCard.id)
        : null;

      if (focusButton) {
        focusButton.focus();
      } else if (giftCardCodeInput.current) {
        giftCardCodeInput.current.focus();
      }

      setRemovedCardIndex(null);
    }

    previousCardIdsRef.current = currentCardIds;
  }, [giftCardCodes, removedCardIndex]);

  const handleRemoveClick = (cardId: string) => {
    const index = previousCardIdsRef.current.indexOf(cardId);
    if (index !== -1) {
      setRemovedCardIndex(index);
    }
  };

  return (
    <section aria-label="Hediye kartları" className="mt-4">
      {giftCardCodes && giftCardCodes.length > 0 && (
        <dl>
          <dt id={giftCardHeadingId} className="mb-2 font-sans text-[14px] text-folia-mist">
            Uygulanan Hediye Kartı
          </dt>
          {giftCardCodes.map((giftCard) => (
            <dd key={giftCard.id} className="mb-2 flex items-center gap-2 font-sans text-[14px]">
              <RemoveGiftCardForm
                giftCardId={giftCard.id}
                lastCharacters={giftCard.lastCharacters}
                onRemoveClick={() => handleRemoveClick(giftCard.id)}
                buttonRef={(el: HTMLButtonElement | null) => {
                  if (el) {
                    removeButtonRefs.current.set(giftCard.id, el);
                  } else {
                    removeButtonRefs.current.delete(giftCard.id);
                  }
                }}
              >
                <code>***{giftCard.lastCharacters}</code>
                &nbsp;
                <Money data={giftCard.amountUsed} />
              </RemoveGiftCardForm>
            </dd>
          ))}
        </dl>
      )}

      <AddGiftCardForm fetcherKey="gift-card-add">
        <div className="flex items-center gap-2">
          <label htmlFor={giftCardInputId} className="sr-only">
            Hediye kartı kodu
          </label>
          <input
            id={giftCardInputId}
            type="text"
            name="giftCardCode"
            placeholder="Hediye kartı kodu"
            ref={giftCardCodeInput}
            className="min-w-0 flex-1 border border-neutral-300 bg-white px-3 py-2 font-sans text-base outline-none focus:border-folia-teal"
          />
          <button
            type="submit"
            disabled={giftCardAddFetcher.state !== 'idle'}
            aria-label="Hediye kartı kodunu uygula"
            className="shrink-0 border border-folia-ink px-4 py-2 font-sans text-[12px] font-semibold tracking-[0.1em] transition hover:bg-folia-ink hover:text-white disabled:opacity-40"
          >
            UYGULA
          </button>
        </div>
      </AddGiftCardForm>
    </section>
  );
}

function AddGiftCardForm({
  fetcherKey,
  children,
}: {
  fetcherKey?: string;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      fetcherKey={fetcherKey}
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesAdd}
    >
      {children}
    </CartForm>
  );
}

function RemoveGiftCardForm({
  giftCardId,
  lastCharacters,
  children,
  onRemoveClick,
  buttonRef,
}: {
  giftCardId: string;
  lastCharacters: string;
  children: React.ReactNode;
  onRemoveClick?: () => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesRemove}
      inputs={{
        giftCardCodes: [giftCardId],
      }}
    >
      {children}
      &nbsp;
      <button
        type="submit"
        aria-label={`${lastCharacters} ile biten hediye kartını kaldır`}
        onClick={onRemoveClick}
        ref={buttonRef}
        className="text-[12px] text-folia-mist underline-offset-4 hover:text-folia-terracotta hover:underline"
      >
        Kaldır
      </button>
    </CartForm>
  );
}
