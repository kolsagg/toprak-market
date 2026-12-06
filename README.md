# Toprak Market — Folia Storefront

Shopify **Hydrogen** üzerine kurulu, **React Router 7** (framework mode) ile yazılmış headless mağaza. Shopify **Oxygen**'e (Cloudflare Workers) deploy edilir. Tema: Folia (tarım & bahçe marketi, tr-TR).

Veri iki Shopify GraphQL API'sinden gelir: **Storefront API** (katalog, sepet) ve **Customer Account API** (giriş, siparişler, adresler).

## Komutlar

```bash
npm run dev        # lokal dev server (GraphQL codegen watch ile)
npm run build      # production build (codegen dahil)
npm run preview    # build + mini-oxygen ile production benzeri çalıştırma
npm run lint       # eslint
npm run typecheck  # react-router typegen + tsc --noEmit
npm run codegen    # GraphQL tipleri + route tiplerini yeniden üret
npm run test:e2e   # Playwright e2e testleri (e2e/)
```

Node `^22 || ^24` gerekir.

## Ortam değişkenleri

`.env` olmadan storefront açılmaz (`SESSION_SECRET`, `PUBLIC_STORE_DOMAIN`, `PUBLIC_STOREFRONT_API_TOKEN`, `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID` …). Bu mağaza **Headless kanalını** kullanır (Hydrogen kanalı değil): `.env` değerleri Shopify admindeki Headless uygulamasından elle doldurulur; `shopify hydrogen link` çalışmaz. `/account` OAuth akışı public bir domain (tunnel veya Oxygen) ister.

## Proje yapısı

- `app/routes/` — flat-route dosyaları, tüm müşteri sayfaları `($locale)` segmenti altında
- `app/components/` — paylaşılan bileşenler; Folia tasarım bileşenleri `app/components/folia/`
- `app/lib/` — context, i18n, fragments ve client özellikleri (`wishlist.ts`, `recentlyViewed.ts`; yorumlar `judgeme.ts`)
- `app/styles/` — Tailwind v4 + `reset.css` / `app.css` (element kuralları `@layer base` içinde)
- `e2e/` — Playwright testleri

Mimari ayrıntıları ve proje kuralları için `CLAUDE.md` dosyasına bak.
