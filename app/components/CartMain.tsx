import {CartForm, useOptimisticCart} from '@shopify/hydrogen';
import {Link, useFetchers} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';
import {getLineMixId, groupLinesByMix, MIX_ID_ATTR} from '~/lib/soilMix';
import {SoilMixCartLine} from '~/components/folia/SoilMixCartLine';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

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

  // useOptimisticCart's pending lines carry only {id, merchandise, isOptimistic,
  // quantity} — attributes never travel, so getLineMixId can't see `_mix_id` on
  // them while an add is in flight. Recover it from the in-flight LinesAdd
  // submission itself: CartForm posts the full line (including attributes) as
  // JSON in the CartForm.INPUT_NAME field, so read it back via useFetchers.
  const pendingMixIdByMerchandiseId = usePendingMixIdByMerchandiseId();

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);

  if (!linesCount) {
    return <CartEmpty layout={layout} />;
  }

  // We do not render non-parent (component) lines at the root of the cart.
  const rootLines = (cart?.lines?.nodes ?? []).filter(
    (line) =>
      !('parentRelationship' in line && line.parentRelationship?.parent),
  );

  // Lines that share a `_mix_id` are one customer-facing product ("Kendin Seç"),
  // so they collapse into a single card instead of one row per ingredient.
  const {mixGroups, plainLines} = groupLinesByMix(rootLines, (line) =>
    pendingMixIdByMerchandiseId.get(line.merchandise.id) ?? null,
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
        <FreeShippingBar />
        <p id="cart-lines" className="sr-only">
          Sepet ürünleri
        </p>
        <ul
          aria-labelledby="cart-lines"
          className="flex flex-col divide-y divide-neutral-200 border-t border-neutral-200"
        >
          {mixGroups.map((group) => (
            <SoilMixCartLine
              key={group.mixId}
              mixId={group.mixId}
              lines={group.lines}
              layout={layout}
            />
          ))}
          {plainLines.map((line) => (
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

/**
 * Maps merchandiseId -> mixId from in-flight `LinesAdd` submissions, so
 * pending optimistic lines (which lack `attributes`) can still be grouped
 * into their mix card. Must be called at component top level (rules of hooks).
 */
export function usePendingMixIdByMerchandiseId(): Map<string, string> {
  const fetchers = useFetchers();
  const map = new Map<string, string>();
  for (const fetcher of fetchers) {
    if (!fetcher.formData) continue;
    const {action, inputs} = CartForm.getFormInput(fetcher.formData);
    if (action !== CartForm.ACTIONS.LinesAdd) continue;
    for (const line of inputs.lines) {
      const mixId = getLineMixId(line);
      if (mixId && line.merchandiseId) {
        map.set(line.merchandiseId, mixId);
      }
    }
  }
  return map;
}

/** Shipping is free on every order — a simple reassurance banner. */
function FreeShippingBar() {
  return (
    <div className="mb-6 rounded-md bg-folia-teal/8 px-4 py-3 text-center">
      <p className="font-sans text-[13px] text-folia-ink">
        🎉 <strong>Tüm siparişlerde kargo ücretsiz</strong>
      </p>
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
          : 'flex flex-1 flex-col items-center justify-center px-6 pb-[20vh] text-center'
      }
    >
      <p className="mb-6 max-w-[360px] font-sans text-[15px] leading-relaxed text-folia-mist">
        Sepetin henüz boş. Tarım ve bahçe ürünlerimizi keşfetmeye başla!
      </p>
      <Link
        to="/collections/all"
        onClick={close}
        prefetch="viewport"
        className="folia-shine bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white"
      >
        ALIŞVERİŞE BAŞLA
      </Link>
    </div>
  );
}
