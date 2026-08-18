import {useEffect} from 'react';
import {Script, useAnalytics} from '@shopify/hydrogen';

/** Google Tag Manager container for toprakmarket.com. */
export const GTM_ID = 'GTM-TC5B36Z8';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * GTM bootstrap, rendered as high as possible inside <head> with the CSP
 * nonce. It only seeds the dataLayer (consent defaults + gtm.start) — the
 * gtm.js script itself loads via <GoogleTagManagerLoader> after hydration,
 * because the stock GTM snippet mutates <head> pre-hydration and breaks
 * React's hydration of the whole document.
 */
export function GoogleTagManagerHead({nonce}: {nonce?: string}) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied',
          });
          document.addEventListener('visitorConsentCollected', function (event) {
            var consent = event.detail || {};
            gtag('consent', 'update', {
              analytics_storage: consent.analyticsAllowed ? 'granted' : 'denied',
              ad_storage: consent.marketingAllowed ? 'granted' : 'denied',
              ad_user_data: consent.marketingAllowed ? 'granted' : 'denied',
              ad_personalization: consent.marketingAllowed ? 'granted' : 'denied',
            });
          });
          window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
        `,
      }}
    />
  );
}

/** Loads gtm.js after hydration (CSP allows the domain, no nonce needed). */
export function GoogleTagManagerLoader() {
  return (
    <Script
      waitForHydration
      async
      src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
    />
  );
}

/** GTM fallback, rendered right after the opening <body> tag. */
export function GoogleTagManagerNoscript() {
  return (
    <noscript>
      <iframe
        title="Google Tag Manager"
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{display: 'none', visibility: 'hidden'}}
      />
    </noscript>
  );
}

function pushEvent(event: string, payload: Record<string, unknown>) {
  // Clear the previous ecommerce object first (standard GA4/GTM pattern);
  // this push must NOT carry an event name or GTM fires the tag twice.
  if ('ecommerce' in payload) window.dataLayer?.push({ecommerce: null});
  window.dataLayer?.push({event, ...payload});
}

/**
 * Re-publishes Hydrogen Analytics events (already consent-gated by the
 * provider) into the GTM dataLayer using GA4 ecommerce event names.
 */
export function GoogleTagEvents() {
  const {subscribe, register} = useAnalytics();
  const {ready} = register('GoogleTagManager');

  useEffect(() => {
    subscribe('page_viewed', (data) => {
      pushEvent('page_view', {page_location: data.url});
    });
    let lastViewedId: string | undefined;
    subscribe('product_viewed', (data) => {
      const product = data.products?.[0];
      if (!product) return;
      // The PDP replaces the URL with variant params right after mount, which
      // re-publishes product_viewed for the same product — count it once.
      if (product.id === lastViewedId) return;
      lastViewedId = product.id;
      pushEvent('view_item', {
        ecommerce: {
          currency: data.shop?.currency,
          value: Number(product.price),
          items: [
            {
              item_id: product.id,
              item_name: product.title,
              price: Number(product.price),
              quantity: product.quantity,
            },
          ],
        },
      });
    });
    subscribe('product_added_to_cart', (data) => {
      const line = data.currentLine;
      if (!line) return;
      pushEvent('add_to_cart', {
        ecommerce: {
          currency: line.cost.totalAmount.currencyCode,
          value: Number(line.cost.totalAmount.amount),
          items: [
            {
              item_id: line.merchandise.product.id,
              item_name: line.merchandise.product.title,
              price: Number(line.merchandise.price.amount),
              quantity: line.quantity,
            },
          ],
        },
      });
    });
    subscribe('product_removed_from_cart', (data) => {
      const line = data.prevLine;
      if (!line) return;
      pushEvent('remove_from_cart', {
        ecommerce: {
          currency: line.cost.totalAmount.currencyCode,
          value: Number(line.cost.totalAmount.amount),
          items: [
            {
              item_id: line.merchandise.product.id,
              item_name: line.merchandise.product.title,
              price: Number(line.merchandise.price.amount),
              quantity: line.quantity,
            },
          ],
        },
      });
    });
    subscribe('search_viewed', (data) => {
      pushEvent('search', {search_term: data.searchTerm});
    });
    subscribe('cart_viewed', (data) => {
      const cart = data.cart;
      if (!cart) return;
      pushEvent('view_cart', {
        ecommerce: {
          currency: cart.cost?.totalAmount?.currencyCode,
          value: Number(cart.cost?.totalAmount?.amount ?? 0),
        },
      });
    });
    ready();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
