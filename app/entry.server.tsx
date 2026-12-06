import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {
  createContentSecurityPolicy,
  type HydrogenRouterContextProvider,
} from '@shopify/hydrogen';
import type {EntryContext} from 'react-router';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: HydrogenRouterContextProvider,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
    // Allow Google Fonts (Quicksand + Jost) used by the Folia design.
    styleSrc: [
      "'self'",
      "'unsafe-inline'",
      'https://cdn.shopify.com',
      'https://fonts.googleapis.com',
    ],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    // Allow the default hero photo (Unsplash) used when no collection image set.
    // Google tag (gtag.js) sends measurement pixels via img requests.
    imgSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://images.unsplash.com',
      // Judge.me yorum fotoğrafları: Amazon'dan aktarılanlar + Judge.me'nin imgix barındırması.
      'https://m.media-amazon.com',
      'https://judgeme.imgix.net',
      'https://*.google-analytics.com',
      'https://*.googletagmanager.com',
      'https://pagead2.googlesyndication.com',
      'https://www.google.com',
      'https://www.google.com.tr',
      'https://google.com',
      'https://*.g.doubleclick.net',
      'https://www.googleadservices.com',
      'https://*.merchant-center-analytics.goog',
      'data:',
    ],
    // Google tag scripts load after hydration (no nonce), so the domain must
    // be allowed explicitly.
    scriptSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://*.googletagmanager.com',
      'https://www.googleadservices.com',
      'https://www.google.com',
      'https://pagead2.googlesyndication.com',
      'https://googleads.g.doubleclick.net',
    ],
    // The GTM container also fires a Google Ads tag (AW-…): conversion pings go
    // to googlesyndication / google.com / doubleclick.
    connectSrc: [
      "'self'",
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com',
      'https://pagead2.googlesyndication.com',
      'https://www.google.com',
      'https://www.google.com.tr',
      'https://google.com',
      'https://*.g.doubleclick.net',
      'https://ad.doubleclick.net',
      'https://www.googleadservices.com',
      'https://*.merchant-center-analytics.goog',
    ],
    // The GTM <noscript> fallback renders an iframe.
    frameSrc: ["'self'", 'https://www.googletagmanager.com'],
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}
