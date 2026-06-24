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
