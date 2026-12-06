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

No test runner is configured. `eslint-plugin-jest` is present but there are no test files.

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

## Working guidelines

Bias toward caution over speed; use judgment on trivial tasks.

1. **Think before coding.** State assumptions explicitly; ask when uncertain. If multiple interpretations exist, present them — don't pick silently. If a simpler approach exists, say so. If something is unclear, stop and name it.
2. **Simplicity first.** Minimum code that solves the problem. No speculative features, single-use abstractions, unrequested configurability, or error handling for impossible scenarios. If 200 lines could be 50, rewrite.
3. **Surgical changes.** Touch only what the request requires. Don't improve adjacent code, refactor what isn't broken, or reformat. Match existing style. Remove orphans *your* change created; mention pre-existing dead code instead of deleting it. Every changed line should trace to the request.
4. **Goal-driven execution.** Turn tasks into verifiable goals (e.g. "fix the bug" → "write a failing test that reproduces it, then make it pass"). For multi-step work, state a brief plan with a verify step per item, then loop until verified.

## This storefront (Folia) — gotchas

- **Route `+types` imports must match the full flat filename** incl. the `($locale).` prefix: `import type {Route} from './+types/($locale).products.$handle'`. typegen emits prefixed names; a bare `./+types/products.$handle` breaks `tsc`.
- **Verify GraphQL via `npm run codegen`** — it validates `#graphql` ops against the live Storefront schema (equivalent to a doc check). `npm run typecheck` runs `react-router typegen && tsc`.
- **rollup native binary** can go missing (npm optional-deps bug) and breaks typegen/codegen/vite: `rm -rf node_modules/@rollup/rollup-win32-x64-msvc && npm i @rollup/rollup-win32-x64-msvc@<rollup ver> --no-save`.
- **codegen needs `@shopify/hydrogen-react/storefront.schema.json` at TOP-LEVEL `node_modules`** (npm only installs it nested under `@shopify/hydrogen`). If codegen errors "Cannot find module …storefront.schema.json": `cp -r node_modules/@shopify/hydrogen/node_modules/@shopify/hydrogen-react node_modules/@shopify/hydrogen-react`. Do NOT `npm i <pkg> --no-save` to fix it — npm re-resolves and downgrades other deps (e.g. hydrogen-codegen 0.3.3→0.2.x).
- **CSP**: external resources allowed in `createContentSecurityPolicy` (`app/entry.server.tsx`) — `styleSrc`/`fontSrc` (Google Fonts), `imgSrc` (`images.unsplash.com` for hero/gifting + `cdn.shopify.com`).
- **`@total-typescript/ts-reset` makes `JSON.parse` return `unknown`** — cast localStorage reads.
- **Wrap mount-time `setState` (scroll listeners, localStorage hooks) in `startTransition`** to avoid "Suspense boundary received an update before it finished hydrating" dev warnings.
- **`reset.css` / `app.css` element rules are wrapped in `@layer base`** so Tailwind utilities (`text-*`, `leading-*`, `m-*`, `p-*`, `rounded-*`, `font-*`, `border-*`) win on classed elements while unclassed elements keep the defaults (unlayered CSS beats `@layer`, so an unlayered element rule silently no-ops the utility — it looks applied but computes to the reset value). **Body font stays unlayered on purpose** (change it there, not only in `@theme`). This was a **site-wide bug** before layering: `<h1>/<h2>/<p>` ignored `text-*`/`leading-*`/`m-*` (hero `text-[clamp]` rendered at reset's 1.6rem; every `<p mb-*>` collapsed to 0), `<img>` ignored `rounded-*` (forced 4px), and `app.css`'s `aside p`/`aside li` clobbered cart/search-drawer margins. **Any new element rule in `reset.css`/`app.css` must go inside `@layer base`** or it overrides classes everywhere. Verify with `getComputedStyle(el)`, not a zoomed-out screenshot.
- **Fixed header**: `PageLayout` pads non-home `<main>` with `pt-[112px]`. Text is **white over the hero** (transparent) and **`folia-ink`** once the **white** curtain shows (scrolled/hovered/non-home via `useHeaderSolid`). Keep the curtain white — don't darken it.
- **Seamless marquee**: build the track from **two identical halves** and animate `translateX(0→-50%)`; each half must be **wider than the widest viewport** (scale repeat count to message count, e.g. `perHalf = max(8, ceil(24/n))`) or wide screens show a gap/"reset".
- **.env changes need a dev-server restart** (not HMR). The `block-env` hook blocks writing `.env` via tools — edit it manually.
- **Windows dev-server orphans**: stopping the `npm run dev` task leaves child watch processes (vite/`--watch`) alive holding file locks → `npm ci` fails `EPERM unlink` (e.g. lightningcss) — and the orphan tree keeps **port 3000** held. Find: `Get-NetTCPConnection -LocalPort 3000 -State Listen`; kill the tree: `taskkill /PID <pid> /T /F` (project node PIDs only, not the MCP node procs). Or use `npm install` (less destructive) instead of `npm ci`.
- **The store runs on the Hydrogen channel** (moved off Headless 2026-07): storefront `toprak-market` on `wqngeh-tq.myshopify.com`, live at **toprakmarket.com**. `npx shopify hydrogen link` / `env pull` work and own `.env` — hand-editing it loses values on the next pull. `SHOP_ID` is gone; `PUBLIC_CUSTOMER_ACCOUNT_API_URL` replaces it. `/account` OAuth still needs the callback/origin/logout URIs registered per domain.
- **Writing to the Admin API (metaobjects etc.)**: `shopify` is not on PATH → use `npx shopify`. Auth: `npx shopify store auth --store <shop>.myshopify.com --scopes read_metaobjects,write_metaobjects` (there is **no** `login` subcommand, `--scopes` is required, and it opens a browser → the user must run it via `!`). Then `store execute --json --allow-mutations --query '...'` — mutations are off by default and the **query must be a single line** (a multi-line string makes the CLI fail with `Syntax Error: Expected Name, found <EOF>`). The Storefront token is read-only; it can't write content.
- **`PUBLIC_STOREFRONT_ID` must be numeric or unset** — `env pull` now supplies a real one. A UUID makes PerfKit log "Invalid storefrontId" on every page (the script validates `isNaN(Number(id))`); comment it out and `getShopAnalytics` falls back to `"0"`, which passes.
- **Pre-launch password gate**: `passwordGate()` (`server.ts`) 401s every request while `STOREFRONT_PASSWORD` is set; unset = no-op. **Leaving it in `.env` makes the whole e2e suite fail with `GET 401 render /`** — the specs look broken, they aren't. Set it only in the Oxygen environment, and delete it there to launch (no code change).
- **`hydrogen deploy` gotchas**: needs `--env production` (an interactive prompt fails outright); `npx shopify hydrogen env list` shows handles + the Oxygen URL. It also refuses to deploy with a dirty tree, and **every build rewrites `storefrontapi.generated.d.ts` with LF** (git wants CRLF) → `git checkout -- storefrontapi.generated.d.ts`; the content diff is always empty.
- **Production env vars live in the Hydrogen channel** (Environments > Production), not `.env` — which never reaches Oxygen. `SESSION_SECRET`, `JUDGEME_SHOP_DOMAIN`, `JUDGEME_PRIVATE_API_TOKEN` must be added there by hand; a missing `SESSION_SECRET` means the worker won't boot at all (`context.ts` throws).
- **Brand name is hardcoded per route**, not read from `COMPANY.brand` — ~26 `meta` titles plus `Footer` copyright and `Header` alt/aria-label. A rebrand is a repo-wide sweep (`Folia` = design-system name, `Toprak Market` = the brand).
- **`hydrogen check routes` reports `/pages/:pageHandle` + `/policies/:policyHandle` missing — deliberate.** Legal pages are code routes (`kargo-ve-iade`, `gizlilik-politikasi`, …). Don't "fix" it unless the merchant starts managing pages in admin.
- **Image work: Python + PIL only** — no numpy, no ImageMagick, no sharp. PIL alone handles background knock-out (`ImageChops.difference` vs. the sampled corner colour → alpha ramp) and resizing.
- **Store-migration and launch state live in `docs/`**: `MAGAZA-TASIMA.md` (what the code silently needs store-side) and `PROD-CHECKLIST.md` (what to remove/change/verify before launch — the password gate above all).
- **Folia code**: design components in `app/components/folia/`; client features in `app/lib/` (`wishlist.ts`, `recentlyViewed.ts`, `judgeme.ts`). Tokens in `app/styles/tailwind.css` `@theme` (`font-display`/`font-sans`, `folia-*` colors).
- **Contact/company info has one source**: `COMPANY` in `app/lib/company.ts` — change phone/e-mail/address there and the legal pages + `/iletisim` follow. WhatsApp support is currently disabled (`folia/WhatsAppButton.tsx` still exists, `PageLayout` just doesn't render it).
- **Copy changes are two-surfaced**: sections like SSS/USP come from metaobjects; the list in code is only a **fallback** (`sss.tsx` `FAQS_FALLBACK`). Removing a phrase from the site means fixing the code *and* sweeping/updating the live metaobjects — `docs/icerik-metaobjectleri.md` carries the same copy too.
- **Reviews come from Judge.me** (`app/lib/judgeme.ts`, shared UI `components/folia/ProductReviews.tsx` for both PDPs). The **private** token (`JUDGEME_PRIVATE_API_TOKEN`) is server-only — the public token 403s on `/reviews`. Only the PII-free `PublicReview` shape may reach the client (never reviewer email/phone/ip). Rating row + JSON-LD `aggregateRating` come from the `reviews.rating`/`reviews.rating_count` Storefront metafields, not from the fetched list. Other merchant-owned metaobjects (`announcement`, `home_section`, `faq_item`) are queried by plain `type:` (no `$app:` prefix); definition needs Storefront access `public_read`; reads are fallback-safe.
- **CSS comments must not contain `*/`** — writing a Tailwind utility like `bg-*/80` inside a comment closes it early; Lightning CSS (Tailwind v4) then **silently drops the next rule block** (no error, re-syncs at the following selector). Symptom: a class's base rule is missing from the CSSOM while its `::before`/`::after` survive. Write `bg-<color>/80`.
- **`folia-shine` is shared** (home CTAs + `CartMain`/`CartSummary`): editing its `::before`/`::after` affects all. For a different hover (e.g. opacity-reveal `.folia-soft` — translucent `bg-*/80` + an opaque `::before` curtain that wipes out left→right via `folia-uncover`), add a **new class** rather than changing the shared one.
- **Diagnosing CSS-not-applying**: when the claude-in-chrome extension is down, Playwright MCP `browser_evaluate` works (dev server already on `:3000`). Use `getComputedStyle(el)` to read the *resolved* value; enumerating `document.styleSheets` is unreliable (bundled dev CSS often throws on `.cssRules`, so the walk returns empty — don't conclude "no rule matches" from that). To tell **"utility globally broken"** from **"this element's context overrides it"** (e.g. an `aside p` rule clobbering `mb-6`→4px), append a bare probe — `el=document.createElement('p'); el.className='mb-6 text-[15px]'; body.append(el)` — and measure it in isolation.
- **Custom CSS cursors: use raster PNG, not SVG data-URI** — Chrome renders SVG-as-`cursor` unreliably (shows on first hover, reverts to default on next mouse move). The aside outside-panel X cursor (`.overlay.expanded .close-outside` in `app.css`) is a base64 PNG for this reason; set the cursor on the actual hit-target element, not only inherited from a parent.
- **Global product tile**: `ProductCard` (`app/components/ProductCard.tsx`) is the site-wide product card (image hover-zoom, floating wishlist, slide-up Sepete Ekle / Stokta Yok badge, underline title, price). **Reuse it anywhere products show in a grid** — don't hand-roll tiles. It takes a structural prop interface every product fragment already satisfies (no mapping). Search results are the one exception (variant-nested price/image shape).
- **A new grid using `ProductCard`** needs `selectedOrFirstAvailableVariant { id availableForSale }` on its fragment (callable with no args on `Product`) for the add-to-cart bar; without it the card silently drops the bar (the graceful fallback legacy recently-viewed entries rely on).
- **CartForm `LinesAdd` lines must include `selectedVariant`** (`useOptimisticCart` needs it) or you get a console error per render and no optimistic line until the server responds. `ProductCard` builds a synthetic one from card data — `selectedOptions: []` is required (`CartLineItem` reads `.length`); PDP (ProductForm/StickyBuyBar) passes the full variant.
- **`<Money>` wants a `CurrencyCode` enum** (`@shopify/hydrogen/storefront-api-types`), not `string` — cast client-side/localStorage data (`recentlyViewed`) at the boundary (`as CurrencyCode`), else `tsc` errors on `minVariantPrice.currencyCode`.
- **Aside drawer close animation**: `.overlay` must transition **`visibility`** alongside `opacity` (`app.css`) — visibility flips instantly otherwise, hiding the panel before its slide-out plays (open looks fine, close snaps). Per-drawer size/layout via a scoped `--aside-width` / `.overlay.<type>` override, never the global var (cart/search share it).
- **`.predictive-search-form` (app.css) is NOT dead CSS** — it's `SearchFormPredictive`'s default `className` and `PageLayout` passes none, so the rule is live. Don't delete it in cleanup sweeps.
- **User-facing error copy is Turkish** — give thrown `Response`s a Turkish body (`throw new Response('Ürün bulunamadı', {status: 404})`); `Response(null)` leaves the root ErrorBoundary showing a bare "404". Dev-only invariant `Error`s stay English.
- **Soil-mix listing exclusion is multi-surface — easy to miss one**: the 3 ingredient collections (`SOIL_MIX_COLLECTION_HANDLES` = `ana-torf`/`duzenleyici`/**`kendin-sec-gubre`** — don't confuse with the real `gubre` category) + `kendin-sec-icerik`-tagged products must be filtered from **every** listing surface: `root.tsx` `HEADER_COLLECTIONS_QUERY` (feeds the header **Kategoriler + Arama** panels — the most-missed one), homepage (recommended `-tag:` + CategoryShowcase handle filter), predictive-search `collections`, PDP "Benzer Ürünler" (fetch `tags` + filter), `firsatlar`. `-tag:` DSL works only in `products(query:)`; collections/predictive need a client-side `.filter`. Sitemap (`getSitemap`) can't be filtered (the builder must still see those collections).
- **Lechuza (vendor `Lechuza`) is excluded from the main storefront on the same surfaces**: `app/lib/lechuza.ts` has the shared constants. `products(query:)` surfaces (homepage recommended, `collections/all`) append `LECHUZA_EXCLUDE_QUERY`; collection-based surfaces (homepage discounted, `collections/$handle`, `firsatlar`), PDP "Benzer Ürünler" and recently-viewed filter client-side with `isLechuza`. **Never put `-vendor:` into `search(query:)`** (it corrupts the term): regular + predictive search filter `isLechuza` client-side (both fragments fetch `vendor`). `/products/<handle>` of a Lechuza product 302-redirects to `/lechuzaturkiye/urun/<handle>` (locale prefix + query string kept). Lechuza *collections* (`isLechuzaCollection`: handle/title contains `lechuza`) are hidden from header, home, `/collections`, filter chips and predictive search; `/collections/<lechuza>` 302-redirects to the sub-site. `recentlyViewed`/`wishlist` filter `lechuza-` handles (`LECHUZA_HANDLE_PREFIX`) on read. Any new listing surface must fetch `vendor` (and collection `title`) and filter.
- **Google Merchant Center links Lechuza via a feed rule tied to the sub-site path**: Shopify writes feed `link`s with the primary domain `checkout.toprakmarket.com` (non-Lechuza products 301 from there to the storefront and are approved). Lechuza products needed two redirects and were rejected ("Ürün sayfası kullanılamıyor"), so Merchant Center (Settings > Data sources > Shopify App API > Attribute rules) rewrites `link` for `marka contains Lechuza`: `checkout.toprakmarket.com/products/` → `toprakmarket.com/lechuzaturkiye/urun/`. **Renaming the `/lechuzaturkiye/urun/<handle>` route silently breaks Google Shopping for all Lechuza products** — update that rule in the same change. Check: `curl -s -o /dev/null -w "%{http_code}" https://toprakmarket.com/lechuzaturkiye/urun/lechuza-classico-color-35` must print 200.
- **Drawer heights use `dvh`, not `vh`** (`app.css` `aside` + `.overlay.cart aside main`): on Android Chrome `100vh` is the toolbar-hidden height, so with the URL bar showing the cart summary/"Ödemeye Geç" fell below the screen and `html` overflow is locked. Playwright can't emulate the URL bar; `e2e/cart-drawer.spec.ts` only guards the layout.
- **Cart drawer horizontal padding** lives in two places: `app.css` `aside main { margin: 1rem }` (all asides) + `CartMain.tsx` body wrapper `px-*` (aside layout only). If cart lines hug the panel edge, change the CartMain wrapper `px-*`; don't touch the global `aside main`.
- **Local image assets**: `import x from '~/assets/foo.png'` works (Vite, typechecks). Render non-CDN local images with a plain `<img>`, NOT Hydrogen `<Image>` (that's for Shopify CDN data).
- **Dev storefront subrequest cache serves stale-empty results**: after adding a collection/product, the query caches the empty result and stale-while-revalidate only fills it after a reload or two. When a section "doesn't show", reload + compare against the live API (`curl` with the storefront token) before suspecting the code.
- **`ProductCard` supports an optional `compareAtPriceRange`**: pass it on the fragment and an on-sale product shows the old price struck through + the new price in terracotta; omit it and the card renders the plain price (other usages unaffected).

## E2E (Playwright)

- `npm run test:e2e` (config `playwright.config.ts`, specs in `e2e/`). Reuses a running dev server or starts one.
- One shared dev server backs all workers → cap `workers: 2` + `retries` to avoid parallel-load flakes.
- Keep tests **catalog-agnostic** (click first `main a[href*="/products/"]`, no hardcoded handles).
- Pre-set consent via `addInitScript` to suppress the cookie banner; wait for hydration before interacting with localStorage-driven UI; assert sort via direct `?sort=` URL (deterministic).
