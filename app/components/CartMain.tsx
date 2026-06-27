import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

/** Free-shipping threshold (TRY). Matches the header announcement copy. */
const FREE_SHIPPING_THRESHOLD = 2500;

export type LineItemChildrenMap = {[parentId: string]: CartLine[]};
/** Returns a map of all line items and their children. */
function getLineItemChildrenMap(lines: CartLine[]): LineItemChildrenMap {
  const children: LineItemChildrenMap = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const lineChildren = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childIds] of Object.entries(lineChildren)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childIds);
      }
    }
  }
  return children;
}

/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({layout, cart: originalCart}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);
  const subtotal = Number(cart?.cost?.subtotalAmount?.amount || 0);

  if (!linesCount) {
    return <CartEmpty layout={layout} />;
  }

  // We do not render non-parent (component) lines at the root of the cart.
  const rootLines = (cart?.lines?.nodes ?? []).filter(
    (line) =>
      !('parentRelationship' in line && line.parentRelationship?.parent),
  );

  return (
    <section
      aria-label={layout === 'page' ? 'Sepet sayfası' : 'Sepet çekmecesi'}
      className={
        layout === 'page'
          ? 'grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_380px]'
          : 'flex h-full flex-col'
      }
    >
      <div className={layout === 'aside' ? 'flex-1 overflow-auto px-1' : ''}>
        <FreeShippingBar subtotal={subtotal} />
        <p id="cart-lines" className="sr-only">
          Sepet ürünleri
        </p>
        <ul
          aria-labelledby="cart-lines"
          className="flex flex-col divide-y divide-neutral-200 border-t border-neutral-200"
        >
          {rootLines.map((line) => (
            <CartLineItem
              key={line.id}
              line={line}
              layout={layout}
              childrenMap={childrenMap}
            />
          ))}
        </ul>
      </div>
      {cartHasItems && <CartSummary cart={cart} layout={layout} />}
    </section>
  );
}

/** Progress bar nudging the buyer toward the free-shipping threshold. */
function FreeShippingBar({subtotal}: {subtotal: number}) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const reached = remaining <= 0;

  return (
    <div className="mb-6 rounded-md bg-folia-teal/8 px-4 py-3">
      <p className="font-sans text-[13px] text-folia-ink">
        {reached ? (
          <>Tebrikler! <strong>Ücretsiz kargo</strong> kazandın 🎉</>
        ) : (
          <>
            <strong>₺{remaining.toLocaleString('tr-TR')}</strong> daha ekle,
            kargo bedava!
          </>
        )}
      </p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-folia-teal/15">
        <div
          className="h-full rounded-full bg-folia-teal transition-[width] duration-500"
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
}

function CartEmpty({layout}: {layout: CartMainProps['layout']}) {
  const {close} = useAside();
  return (
    <div
      className={
        layout === 'page'
          ? 'flex flex-col items-center py-20 text-center'
          : 'flex flex-col items-center py-16 text-center'
      }
    >
      <p className="mb-6 max-w-[360px] font-sans text-[15px] leading-relaxed text-folia-mist">
        Sepetin henüz boş. Tarım ve bahçe ürünlerimizi keşfetmeye başla!
      </p>
      <Link
        to="/collections/all"
        onClick={close}
        prefetch="viewport"
        className="bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white transition hover:-translate-y-[3px] hover:bg-folia-teal-dark"
      >
        ALIŞVERİŞE BAŞLA
      </Link>
    </div>
  );
}
