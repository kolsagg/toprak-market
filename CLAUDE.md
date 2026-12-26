# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Shopify **Hydrogen** storefront (headless commerce) built on **React Router 7** (framework mode, the successor to Remix) and deployed to Shopify **Oxygen** (Cloudflare Workers runtime). Based on the Hydrogen "Skeleton" template. Data comes from two Shopify GraphQL APIs: the **Storefront API** (catalog, cart) and the **Customer Account API** (login, orders, addresses).

## Commands

```bash
npm run dev        # local dev server with GraphQL codegen watching
npm run build      # production build (runs codegen)
npm run preview    # build then run against mini-oxygen (production-like worker)
npm run lint       # eslint
npm run typecheck  # react-router typegen + tsc --noEmit
npm run codegen    # regenerate GraphQL types + route types
```

Tests: Playwright E2E only (`npm run test:e2e`, see [E2E](#e2e-playwright)). There is no unit test runner.

Node `^22 || ^24` required (see `engines`). The Customer Account API (`/account/*`) requires a public dev domain — see README step for setup.

## Environment

Storefront won't boot without env vars. `context.ts` throws if `SESSION_SECRET` is unset; the Storefront/Customer Account clients need `PUBLIC_STORE_DOMAIN`, `PUBLIC_STOREFRONT_API_TOKEN`, `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID`, etc.

Pull them from a linked Shopify store instead of hand-writing `.env`:

```bash
shopify hydrogen env pull   # writes .env from the linked storefront
```

## GraphQL is typed by codegen — don't hand-edit generated files

Queries/mutations are written as `#graphql`-tagged template strings inline in route loaders/actions (Storefront API) or in `app/graphql/customer-account/*.ts` (Customer Account API). Running dev/build/codegen generates:

- `storefrontapi.generated.d.ts` — Storefront API types
- `customer-accountapi.generated.d.ts` — Customer Account API types

These are committed but **regenerated** — never edit by hand. After changing any query, the generated types update automatically (dev/build watch via `--codegen`) or via `npm run codegen`. The split between the two APIs is configured in `.graphqlrc.ts` (note: `app/graphql/**` is excluded from the `default`/storefront project).

`app/+types/*` route types come from `react-router typegen` (part of `typecheck`/`codegen`), not committed.

## Architecture

**Request flow:** `server.ts` (Oxygen `fetch` entry) → `createHydrogenRouterContext` (`app/lib/context.ts`) builds the Hydrogen context (storefront client, cart, session, cache, i18n) → React Router request handler → routes. On a 404, `server.ts` falls back to `storefrontRedirect` to honor Shopify-managed URL redirects.

**Context is the data layer.** Loaders/actions receive `context` with `context.storefront` (Storefront API client), `context.cart`, `context.customerAccount`, `context.session`, `context.env`. To add third-party clients (CMS, reviews, etc.), extend `additionalContext` in `app/lib/context.ts` — it augments `HydrogenAdditionalContext` and is reachable as both `context.foo` and `context.get(...)`.

**Cart fragment augmentation:** `CART_QUERY_FRAGMENT` in `app/lib/fragments.ts` is wired into the cart client via context, and `HydrogenCustomCartFragment` is declared (in `context.ts`) so `context.cart.get()` and mutations return the extended cart type. Change the cart shape in the fragment, not ad-hoc.

**Routing** is file-based via `@react-router/fs-routes` flat-routes, wrapped by `hydrogenRoutes()` in `app/routes.ts`. Routes live in `app/routes/` using flat dotted filenames (e.g. `($locale).products.$handle.tsx`).

**Markets / i18n via URL subpath:** every customer-facing route is nested under the optional `($locale)` segment. `getLocaleFromRequest` (`app/lib/i18n.ts`) parses a `/xx-yy` path prefix (e.g. `/en-us`) into `{language, country, pathPrefix}`; default is `EN`/`US` with empty prefix. The `($locale).tsx` route validates the param and 404s on a mismatch. When generating internal links, respect `pathPrefix` so localized URLs stay consistent.

**Root** (`app/root.tsx`) loads header/footer (`HEADER_QUERY`/`FOOTER_QUERY`), shop analytics, and renders `PageLayout`. `shouldRevalidate` deliberately returns `false` for the root loader (revalidating only on mutations / same-URL) for performance — be aware root data can be stale after non-mutation navigations.

**Styling:** Tailwind CSS v4 via `@tailwindcss/vite`. Global CSS in `app/styles/` (`reset.css`, `app.css`, `tailwind.css`), all imported in `root.tsx` as `?url` stylesheets.

## Conventions

- Imports use the `~/` alias for `app/` (see `tsconfig.json`).
- Prettier config is `@shopify/prettier-config`; ESLint flat config in `eslint.config.js`.
- Write GraphQL operations as `#graphql`-prefixed template literals so codegen and the GraphQL tooling pick them up.

## This storefront (Folia) — gotchas

More gotchas in `docs/teknik-notlar.md`. Read it before touching: codegen or install errors, CSP, fixed header, cart drawer/asides, CSS that does not apply, cursors, reviews (Judge.me), Admin API writes, `hydrogen deploy`, `<Money>` or stale dev data.

- **Route `+types` imports must match the full flat filename** incl. the `($locale).` prefix: `import type {Route} from './+types/($locale).products.$handle'`. typegen emits prefixed names; a bare `./+types/products.$handle` breaks `tsc`.
- **Verify GraphQL via `npm run codegen`** — it validates `#graphql` ops against the live Storefront schema (equivalent to a doc check). `npm run typecheck` runs `react-router typegen && tsc`.
- **`reset.css` / `app.css` element rules are wrapped in `@layer base`** so Tailwind utilities (`text-*`, `leading-*`, `m-*`, `p-*`, `rounded-*`, `font-*`, `border-*`) win on classed elements while unclassed elements keep the defaults (unlayered CSS beats `@layer`, so an unlayered element rule silently no-ops the utility — it looks applied but computes to the reset value). **Body font stays unlayered on purpose** (change it there, not only in `@theme`). This was a **site-wide bug** before layering: `<h1>/<h2>/<p>` ignored `text-*`/`leading-*`/`m-*` (hero `text-[clamp]` rendered at reset's 1.6rem; every `<p mb-*>` collapsed to 0), `<img>` ignored `rounded-*` (forced 4px), and `app.css`'s `aside p`/`aside li` clobbered cart/search-drawer margins. **Any new element rule in `reset.css`/`app.css` must go inside `@layer base`** or it overrides classes everywhere. Verify with `getComputedStyle(el)`, not a zoomed-out screenshot.
- **Pre-launch password gate**: `passwordGate()` (`server.ts`) 401s every request while `STOREFRONT_PASSWORD` is set; unset = no-op. **Leaving it in `.env` makes the whole e2e suite fail with `GET 401 render /`** — the specs look broken, they aren't. Set it only in the Oxygen environment, and delete it there to launch (no code change).
- **Production env vars live in the Hydrogen channel** (Environments > Production), not `.env` — which never reaches Oxygen. `SESSION_SECRET`, `JUDGEME_SHOP_DOMAIN`, `JUDGEME_PRIVATE_API_TOKEN` must be added there by hand; a missing `SESSION_SECRET` means the worker won't boot at all (`context.ts` throws).
- **Brand name is hardcoded per route**, not read from `COMPANY.brand` — ~26 `meta` titles plus `Footer` copyright and `Header` alt/aria-label. A rebrand is a repo-wide sweep (`Folia` = design-system name, `Toprak Market` = the brand).
- **`hydrogen check routes` reports `/pages/:pageHandle` + `/policies/:policyHandle` missing — deliberate.** Legal pages are code routes (`kargo-ve-iade`, `gizlilik-politikasi`, …). Don't "fix" it unless the merchant starts managing pages in admin.
- **Store-migration and launch state live in `docs/`**: `MAGAZA-TASIMA.md` (what the code silently needs store-side) and `PROD-CHECKLIST.md` (what to remove/change/verify before launch — the password gate above all).
- **Folia code**: design components in `app/components/folia/`; client features in `app/lib/` (`wishlist.ts`, `recentlyViewed.ts`, `judgeme.ts`). Tokens in `app/styles/tailwind.css` `@theme` (`font-display`/`font-sans`, `folia-*` colors).
- **Contact/company info has one source**: `COMPANY` in `app/lib/company.ts` — change phone/e-mail/address there and the legal pages + `/iletisim` follow. WhatsApp support is currently disabled (`folia/WhatsAppButton.tsx` still exists, `PageLayout` just doesn't render it).
- **Copy changes are two-surfaced**: sections like SSS/USP come from metaobjects; the list in code is only a **fallback** (`sss.tsx` `FAQS_FALLBACK`). Removing a phrase from the site means fixing the code *and* sweeping/updating the live metaobjects — `docs/icerik-metaobjectleri.md` carries the same copy too.
- **Global product tile**: `ProductCard` (`app/components/ProductCard.tsx`) is the site-wide product card (image hover-zoom, floating wishlist, slide-up Sepete Ekle / Stokta Yok badge, underline title, price). **Reuse it anywhere products show in a grid** — don't hand-roll tiles. It takes a structural prop interface every product fragment already satisfies (no mapping). Search results are the one exception (variant-nested price/image shape).
- **A new grid using `ProductCard`** needs `selectedOrFirstAvailableVariant { id availableForSale }` on its fragment (callable with no args on `Product`) for the add-to-cart bar; without it the card silently drops the bar (the graceful fallback legacy recently-viewed entries rely on).
- **CartForm `LinesAdd` lines must include `selectedVariant`** (`useOptimisticCart` needs it) or you get a console error per render and no optimistic line until the server responds. `ProductCard` builds a synthetic one from card data — `selectedOptions: []` is required (`CartLineItem` reads `.length`); PDP (ProductForm/StickyBuyBar) passes the full variant.
- **`.predictive-search-form` (app.css) is NOT dead CSS** — it's `SearchFormPredictive`'s default `className` and `PageLayout` passes none, so the rule is live. Don't delete it in cleanup sweeps.
- **User-facing error copy is Turkish** — give thrown `Response`s a Turkish body (`throw new Response('Ürün bulunamadı', {status: 404})`); `Response(null)` leaves the root ErrorBoundary showing a bare "404". Dev-only invariant `Error`s stay English.
- **Soil-mix listing exclusion is multi-surface — easy to miss one**: the 3 ingredient collections (`SOIL_MIX_COLLECTION_HANDLES` = `ana-torf`/`duzenleyici`/**`kendin-sec-gubre`** — don't confuse with the real `gubre` category) + `kendin-sec-icerik`-tagged products must be filtered from **every** listing surface: `root.tsx` `HEADER_COLLECTIONS_QUERY` (feeds the header **Kategoriler + Arama** panels — the most-missed one), homepage (recommended `-tag:` + CategoryShowcase handle filter), predictive-search `collections`, PDP "Benzer Ürünler" (fetch `tags` + filter), `firsatlar`. `-tag:` DSL works only in `products(query:)`; collections/predictive need a client-side `.filter`. Sitemap (`getSitemap`) can't be filtered (the builder must still see those collections).
- **Lechuza (vendor `Lechuza`) is excluded from the main storefront on the same surfaces**: `app/lib/lechuza.ts` has the shared constants. `products(query:)` surfaces (homepage recommended, `collections/all`) append `LECHUZA_EXCLUDE_QUERY`; collection-based surfaces (homepage discounted, `collections/$handle`, `firsatlar`), PDP "Benzer Ürünler" and recently-viewed filter client-side with `isLechuza`. **Never put `-vendor:` into `search(query:)`** (it corrupts the term): regular + predictive search filter `isLechuza` client-side (both fragments fetch `vendor`). `/products/<handle>` of a Lechuza product 302-redirects to `/lechuzaturkiye/urun/<handle>` (locale prefix + query string kept). Lechuza *collections* (`isLechuzaCollection`: handle/title contains `lechuza`) are hidden from header, home, `/collections`, filter chips and predictive search; `/collections/<lechuza>` 302-redirects to the sub-site. `recentlyViewed`/`wishlist` filter `lechuza-` handles (`LECHUZA_HANDLE_PREFIX`) on read. Any new listing surface must fetch `vendor` (and collection `title`) and filter.
- **Google Merchant Center links Lechuza via a feed rule tied to the sub-site path**: Shopify writes feed `link`s with the primary domain `checkout.toprakmarket.com` (non-Lechuza products 301 from there to the storefront and are approved). Lechuza products needed two redirects and were rejected ("Ürün sayfası kullanılamıyor"), so Merchant Center (Settings > Data sources > Shopify App API > Attribute rules) rewrites `link` for `marka contains Lechuza`: `checkout.toprakmarket.com/products/` → `toprakmarket.com/lechuzaturkiye/urun/`. **Renaming the `/lechuzaturkiye/urun/<handle>` route silently breaks Google Shopping for all Lechuza products** — update that rule in the same change. Check: `curl -s -o /dev/null -w "%{http_code}" https://toprakmarket.com/lechuzaturkiye/urun/lechuza-classico-color-35` must print 200.

## E2E (Playwright)

- `npm run test:e2e` (config `playwright.config.ts`, specs in `e2e/`). Reuses a running dev server or starts one.
- One shared dev server backs all workers → cap `workers: 2` + `retries` to avoid parallel-load flakes.
- Keep tests **catalog-agnostic** (click first `main a[href*="/products/"]`, no hardcoded handles).
- Pre-set consent via `addInitScript` to suppress the cookie banner; wait for hydration before interacting with localStorage-driven UI; assert sort via direct `?sort=` URL (deterministic).
