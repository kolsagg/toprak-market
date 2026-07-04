# Marka değişimi: Folia → 3A Tarım (görünür katman) — tasarım

Tarih: 2026-07-04 · Durum: onaylandı (kullanıcı, bu oturum)

## Amaç

Sitenin müşteriye görünen marka adını "Folia"dan "3A Tarım"a çevirmek. Kod içi tasarım adları (CSS token'ları, klasörler, localStorage anahtarları) bilinçli olarak değişmez.

## Kararlar (kullanıcı onaylı)

- Kapsam: **yalnız görünür marka + içerik**. `folia-*` CSS token/sınıfları, `app/components/folia/` klasörü, `folia_*` localStorage anahtarları, `docs/FOLIA-SETUP.md`, kod içi yorumlar ve fonksiyon adları (`FoliaLogo`, `WhyFolia`) KALIR.
- Yazım: **logoda "3A TARIM"** (büyük), **metin ve meta title'larda "3A Tarım"**.
- Header: mevcut yaprak ikonu kalır, yanına `font-display` bold harf aralıklı "3A TARIM" wordmark eklenir; `aria-label="3A Tarım"`. Dar ekranda yazı gizlenebilir (yalnız ikon).

## Değişiklik envanteri

| Yer | Eski → Yeni |
|---|---|
| Meta title'lar (~25 route: home, koleksiyonlar, ürün, sepet, arama, blog ×3, hesap ×4, yasal ×5, sss/iletisim/firsatlar/wishlist/hakkimizda) | `Folia \| X` → `3A Tarım \| X` |
| `Header.tsx` logo bloğu | ikon + "3A TARIM" wordmark; `aria-label="3A Tarım"` |
| `Footer.tsx` telif satırı | `© {yıl} 3A Tarım. Tüm hakları saklıdır.` |
| `($locale).iletisim.tsx` | `3A Tarım · İstanbul, Türkiye` |
| `($locale).blogs._index.tsx` intro | `— 3A Tarım dünyasından yazılar.` |
| `($locale)._index.tsx` | `alt="3A Tarım"` / `alt="3A Tarım bahçe"` |
| `($locale).hakkimizda.tsx` | `alt="3A Tarım serasında yeşillik"` + gövde metnindeki marka geçişleri |
| `app/lib/company.ts` | `brand: '3A Tarım'`; `legalName: '[3A Tarım ve Bahçe Ürünleri Ticaret A.Ş.]'` (köşeli parantezli placeholder kalır — yasal sayfalar COMPANY'den okur, otomatik düzelir) |
| `e2e/storefront.spec.ts` | `toHaveTitle(/Folia/)` → `toHaveTitle(/3A Tarım/)` (describe/yorum metinleri dev-facing, dokunulmaz) |

Tarama komutu esas alınır: `grep -n "Folia" app/` çıktısındaki **kullanıcıya render edilen** her geçiş güncellenir; kod içi yorum satırları atlanır.

## Doğrulama

1. `npm run typecheck` + `npm run lint` PASS.
2. `npm run test:e2e` — tam suite yeşil (title asserti güncellenmiş halde).
3. Görsel kontrol: header wordmark desktop + mobil; footer telif; bir meta title.
4. Kalıntı kontrolü: `grep -rn "Folia" app/ e2e/` çıktısında yalnız kod içi yorum/fonksiyon adı/dosya adı geçişleri kalmalı — render edilen string kalmamalı.

## Kapsam dışı

- `folia-*`/`folia_*` kod adları, klasör adları, `FOLIA-SETUP.md` (ayrı bir "deep rename" işi olarak istenirse sonra).
- Logo ikonunun yeniden çizimi (mevcut yaprak ikonu kalıyor).
- Shopify admin taraf ayarları (mağaza adı vb. — kullanıcı admin'den yönetir).
