# Statik sayfalar + blog düzenlemesi — tasarım

Tarih: 2026-07-02 · Durum: onaylandı (kullanıcı, bu oturum)

## Amaç

Footer'da linklenen ama eksik/kırık olan yasal ve kurumsal sayfaları repo içeriğiyle yayına almak; blog rotalarını Folia tasarım diline çekmek; kullanılmayan Shopify CMS rotalarını kaldırmak.

## Kararlar (kullanıcı onaylı)

- İçerik kaynağı: **repo'da hazır TR metinler** (Shopify admin bağımlılığı yok). Şirket bilgileri placeholder, tek dosyadan doldurulur.
- Hakkımızda: **tasarımlı marka sayfası** (sade metin değil).
- Blog: **üç rota da** Folia tasarımı.
- URL şeması: **TR kök slug'lar** (`/iletisim`, `/sss` ile tutarlı). Kullanılmayan `policies`/`pages` rotaları silinir.
- Yapı: **A yaklaşımı** — ayrı route dosyaları + ortak `LegalPage` layout bileşeni (tek dinamik route veya markdown pipeline değil).
- `SearchResults` kırık blog URL fix'i bu kapsama dahil.

## 1. Yasal sayfalar

Yeni ortak parçalar:

- `app/components/folia/LegalPage.tsx` — başlık, "Son güncelleme" tarihi, bölümlü düzyazı düzeni. Tipografi mevcut policy/pages rotalarındaki prose sınıflarıyla aynı dil (`[&_h2]`, `[&_p]` vb. yerine JSX ile doğrudan sınıflar — içerik zaten JSX).
- `app/lib/company.ts` — satıcı bilgileri sabitleri: ünvan, adres, MERSİS, vergi dairesi/no, e-posta, telefon, iade adresi. Placeholder değerlerle başlar; tüm yasal metinler buradan okur.

Rotalar (hepsi `($locale).` önekli, statik içerik, loader yok):

| Rota | İçerik |
|---|---|
| `/mesafeli-satis-sozlesmesi` | 6502 sayılı kanun + Mesafeli Sözleşmeler Yönetmeliği'ne uygun standart şablon: taraflar, konu, ürün/teslimat, cayma hakkı (14 gün), cayma istisnaları, uyuşmazlık (tüketici hakem heyetleri) |
| `/kullanim-sartlari` | site kullanım koşulları, fikri mülkiyet, sorumluluk sınırı, değişiklik hakkı |
| `/gizlilik-politikasi` | KVKK odaklı: veri sorumlusu, işlenen veriler, amaçlar, hukuki sebepler, aktarım, saklama, ilgili kişi hakları (KVKK m.11), başvuru yolu |
| `/kargo-ve-iade` | teslimat süresi 1–3 iş günü, ₺2.500 üzeri ücretsiz kargo (PDP'deki değerlerle tutarlı), kargo süreci, cayma/iade adımları, iade adresi |
| `/cerez-politikasi` | çerez nedir, kategoriler (zorunlu / analitik / pazarlama — consent banner kategorileriyle bire bir), çerez tablosu (ad, amaç, süre; `folia_*` localStorage anahtarları dahil), tercih yönetimi |

Metinler hukuki şablon niteliğinde; yayın öncesi avukat kontrolü kullanıcının sorumluluğunda (sayfada belirtilmez, README/spec notu).

## 2. Hakkımızda (`/hakkimizda`)

Tasarımlı marka sayfası, statik içerik:

- Hero: tam genişlik Unsplash görseli (CSP `imgSrc` zaten izinli) + başlık/slogan.
- Marka hikayesi: 2 kolon (görsel + metin).
- Değerler: 3–4 kart (ör. özenli yetiştiricilik, sürdürülebilir paketleme, canlı ürün garantisi, uzman destek).
- Sayı şeridi: bitki türü sayısı, mutlu müşteri, teslimat süresi gibi 3–4 istatistik.
- CTA: `/collections/all` + `/iletisim`.
- Ton: aside'daki hakkımızda drawer'ı ve home showcase ile tutarlı; `folia-*` token'ları, `font-display`/`font-sans`.

## 3. Blog

- `/blogs` (`($locale).blogs._index.tsx`): düz blog listesi yerine dergi landing. Top-level `articles` query (Storefront API `QueryRoot.articles`, `sortKey: PUBLISHED_AT, reverse: true` — codegen ile doğrulanır): en yeni yazı büyük hero kart (görsel + özet), kalanlar 3'lü görselli grid (tarih, excerpt). Pagination `PaginatedResourceSection` ile korunur.
- `/blogs/:blogHandle` (`._index.tsx`): mevcut kart grid'e rötuş — `excerpt` alanı eklenir, kullanılmayan ağır `contentHtml` fragment'tan çıkar; başlık altına blog tanıtım satırı.
- `/blogs/:blogHandle/:articleHandle`: hero görsel düzeni iyileştirilir, üstte blog'a geri linki, meta satırı (tarih · yazar), içerik sonunda "İlgili Yazılar" — aynı blogdan son 3 yazı (query'ye `blog.articles(first: 4)` eklenir, mevcut yazı filtrelenir).

Query değişiklikleri `npm run codegen` ile şemaya karşı doğrulanır; `storefrontapi.generated.d.ts` yeniden üretilir.

## 4. Temizlik + link güncellemeleri

Silinecek rotalar (kullanım kalmıyor; gerekirse git'ten geri gelir):

- `app/routes/($locale).policies.$handle.tsx`
- `app/routes/($locale).policies._index.tsx`
- `app/routes/($locale).pages.$handle.tsx`

Güncellenecek linkler:

- `Footer.tsx`: Hakkımızda → `/hakkimizda`, Kullanım Şartları → `/kullanim-sartlari`, Gizlilik → `/gizlilik-politikasi`, Kargo & İade → `/kargo-ve-iade`, Çerez → `/cerez-politikasi`, Mesafeli Satış → `/mesafeli-satis-sozlesmesi`.
- `CookieConsent.tsx`: `/pages/cerez-politikasi` → `/cerez-politikasi`.
- Repo genelinde `/policies` ve `/pages/` referans taraması yapılır (Header/PageLayout dahil); kalan referanslar yeni slug'lara çevrilir.

`SearchResults.tsx` fix'i: arama query'sinin article fragment'ına `blog { handle }` eklenir (codegen), `SearchResultsArticles` URL'i `/blogs/${article.blog.handle}/${article.handle}` olur.

## 5. Doğrulama

- `npm run codegen` (query değişiklikleri şemaya karşı) + `npm run typecheck`.
- E2E (`e2e/storefront.spec.ts` veya yeni `e2e/pages.spec.ts`): 6 yeni sayfa için smoke (200 + `h1` görünür + footer linkinden ulaşılabilirlik), `/blogs` grid render. Katalog-agnostik kalır.
- Brave + Claude extension ile görsel tur (kullanıcının test tercihi).

## Kapsam dışı

- Shopify admin'e içerik girişi / metaobject tanımları.
- `/iletisim`, `/sss` değişikliği (mevcut, çalışıyor).
- Sitemap özelleştirmesi.
- Yasal metinlerin hukuki onayı (kullanıcı sorumluluğu).
