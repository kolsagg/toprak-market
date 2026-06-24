---
name: codegen-sync
description: Regenerate GraphQL + route types after editing any #graphql query/mutation or route. Use when a #graphql template literal changed, a new query/mutation was added under app/graphql/customer-account, or generated types look stale.
disable-model-invocation: true
---

# codegen-sync

This Hydrogen project types its GraphQL via codegen. After changing any `#graphql`-tagged
operation (Storefront API, inline in route loaders/actions) or any file under
`app/graphql/customer-account/`, the generated types must be regenerated.

## Run

```bash
npm run codegen
```

This runs `shopify hydrogen codegen` + `react-router typegen`, refreshing:

- `storefrontapi.generated.d.ts` — Storefront API types
- `customer-accountapi.generated.d.ts` — Customer Account API types
- `app/+types/*` — route types

## Rules

- **Never hand-edit** the `*.generated.d.ts` files — they are overwritten.
- `npm run dev` / `npm run build` already watch via `--codegen`; run this skill only when
  working without the dev server or when types look out of sync.
- The Storefront vs Customer Account split is configured in `.graphqlrc.ts`
  (`app/graphql/**` is excluded from the default/storefront project).

## Verify

```bash
npm run typecheck
```

Passing typecheck confirms the regenerated types match the queries.
