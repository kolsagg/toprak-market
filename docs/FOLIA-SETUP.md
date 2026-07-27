# Folia — Kurulum & Kalan İşler (Devir Notu)

Bu doküman, Folia storefront'unun **kod tarafı tamamlanan** kısmını ve **dış girdi
bekleyen** (mağaza/merchant/karar) kalan adımları listeler. Her kalan madde, onu
açacak somut eylemle birlikte verilmiştir.

## Kod tarafı tamamlandı (test edildi: `npm run typecheck`, `npm run test:e2e`)

- Folia UI: Header (curtain + marquee + nav), Footer (4 sütun + newsletter + TR yasal linkler), home section'ları, PDP (2-kolon), koleksiyon (sıralama).
- TR-TR locale + TRY, `lang="tr"`, sitemap TR-TR.
- KVKK çerez onay banner (kategori bazlı, Shopify Customer Privacy API).
- Wishlist (localStorage) + `/wishlist`, son görülenler, ürün önerileri (`productRecommendations`). (WhatsApp butonu şimdilik pasif — bileşen duruyor, `PageLayout`'ta render edilmiyor.)
- `/sss`, `/iletisim` sayfaları.
- Koleksiyon sıralama (Shopify-native `sortKey`/`reverse`).
- Playwright E2E (20 test, desktop + mobil).

## Kalan işler — dış girdi gerekiyor

### 1. Gerçek mağaza bağlantısı (şu an mock.shop)
Şu an giyim demo verisi görünüyor. Gerçek bitki kataloğu + TRY fiyatlar için:
```bash
shopify hydrogen env pull   # .env'i bağlı mağazadan çek
```
Bağlandıktan sonra ürünler/fiyatlar/menüler otomatik gelir.

### 2. Metaobject tanımları (Reviews + içerik) — Shopify Admin'de oluşturulmalı
Storefront API metaobject'leri yalnızca **okur**; tanımları admin'de açmak gerekir.
Açıldığında ilgili okuma katmanını (fallback'li) birlikte bağlarız. Önerilen şema:

- **`review`**: `rating` (integer 1–5), `title` (single line), `body` (multi line), `author_name` (single line), `product` (product reference), `status` (single line: pending/approved), `created_at` (date), `media` (file list, opsiyonel).
- **`home_section`**: `type` (single line: hero/usp/promo/rooms/giveaway), `heading`, `body`, `media` (file), `cta_label`, `cta_url` (url), `products`/`collection` (reference), `position` (integer).
- **`announcement`**: `messages` (list.single_line).
- **`lookbook`**: `image` (file), `products` (list.product_reference).
- **`faq_item`**: `question`, `answer` (multi line), `category`, `position`.

> Mevcut home/PDP içerikleri şimdilik koddaki Folia metinleriyle render ediliyor;
> metaobject tanımları açılınca okuma katmanı eklenip bu içerikler CMS'e taşınır.

### 3. Newsletter sağlayıcı kararı
Footer formu UI olarak hazır; backend bağlanmadı. Seçenekler:
- Shopify customer marketing consent (native) — basit, mağaza içinde.
- Klaviyo / Mailchimp — gelişmiş otomasyon.
Karar verilince form action'ı bağlanır (KVKK rıza metniyle).

### 4. TR yasal metinler (merchant)
Sayfa/akış hazır; **hukuki içerik** merchant'tan: Mesafeli Satış Sözleşmesi, Ön
Bilgilendirme, İade/Cayma, Gizlilik + KVKK Aydınlatma, Çerez Politikası, Kullanım
Koşulları, şirket bilgileri (unvan, vergi/mersis, adres). Shopify policies + pages
ile yönetilir; `/pages/cerez-politikasi`, `/pages/hakkimizda` handle'ları beklenir.

### 5. Mobil tasarım
Responsive temel hazır ve test edildi. Mobil-özel tasarım gelince ince ayar yapılır.

### 6. Sonraki faz (P2)
Çoklu dil/market UI (altyapı kurulu), abonelik (selling plans), gift card satışı.
