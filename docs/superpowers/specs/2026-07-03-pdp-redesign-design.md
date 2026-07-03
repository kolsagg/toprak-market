# Ürün detay sayfası (PDP) yeniden tasarımı — tasarım

Tarih: 2026-07-03 · Durum: onaylandı (kullanıcı, bu oturum)

## Amaç

Ürün detay sayfasını Folia tasarım diline tam geçirmek: skeleton kalıntısı varyant seçici stillerini değiştirmek, ortalama değerlendirme yıldızını başlık altına taşımak, çoklu görsel galerisi + lightbox, adet seçici, mobil yapışkan satın alma çubuğu ve akordeon içerik bölümleri eklemek.

## Kararlar (kullanıcı onaylı)

- Yıldız satırı **başlığın altında**: `★★★★☆ 4.5 · 12 değerlendirme`; tıklayınca alttaki değerlendirme bölümüne yumuşak kayar. **0 değerlendirmede satır tamamen gizli.**
- Galeri: **büyük görsel + thumbnail şeridi**; varyant seçilince varyant görseline atlar.
- **Adet seçici** (`− 1 +`) Sepete Ekle ile aynı satırda.
- Derinlik: **B — tam PDP inşası**: lightbox, mobil yapışkan satın alma çubuğu, akordeonlar dahil.
- Varyant seçici davranışı (URL param navigasyonu, combined-listing `Link`, tek değerli seçeneğin gizlenmesi, stok-yok soluk/disabled) **aynen korunur**; yalnız görünüm Folia'ya geçer.

## 1. Yerleşim

Desktop: iki kolon, `max-w-[1320px]`. Sol kolon yapışkan (`md:sticky md:top-[120px]`) galeri; sağ kolon bilgi: başlık (`font-display`) → yıldız satırı → fiyat → varyant seçici → adet + Sepete Ekle → favori → güven listesi (kompakt) → akordeonlar. Mobil: tek kolon, galeri üstte.

## 2. Galeri — `app/components/folia/ProductGallery.tsx`

- `PRODUCT_FRAGMENT`'a `images(first: 10) { nodes { id url altText width height } }` eklenir; `npm run codegen` ile şemaya karşı doğrulanır.
- Büyük görsel + altında tıklanabilir thumbnail şeridi. **≤1 görselde şerit gizli.**
- Seçili varyantın görseli listede varsa ona atlanır (id eşleşmesi); listede yoksa başa eklenir. Varyant değişiminde aktif görsel varyant görseline senkronlanır.
- Büyük görsele tıkla → **lightbox**: tam ekran overlay, önceki/sonraki oklar + klavye (←/→), ESC ve dışarı tıklama kapatır. Bağımlılık yok; React state + CSS. Body scroll kilitlenir.
- Görsel `@shopify/hydrogen` `<Image>` ile; `rounded-*` Tailwind sınıfları (reset `@layer base` içinde, sorun yok).

## 3. Yıldız satırı — `app/components/folia/RatingStars.tsx`

- Yeniden kullanılabilir yıldız göstergesi (`folia-gold`, alt bölümdekiyle aynı `Math.round` yuvarlaması) — alt bölüm de bu bileşeni kullanacak şekilde sadeleşir.
- Route'ta reviews zaten promise; başlık altındaki satır `Suspense`/`Await` içinde. Fallback, satırla aynı yükseklikte boş bir yer tutucu (`min-h`) — yıldızlar geç geldiğinde fiyat/başlık zıplamaz. 0 değerlendirmede yer tutucu da kalkar (satır render edilmez); bu tek durumda küçük bir yukarı kayma kabul edilir.
- Buton olarak render edilir; tıklayınca `#reviews` bölümüne `scrollIntoView({behavior:'smooth'})`. Değerlendirme bölümüne `id="reviews"` + sabit header için `scroll-mt-[120px]`.

## 4. Varyant seçici — `ProductForm` restyle

- Inline `style` (siyah border/opacity) silinir; Tailwind sınıflarına geçilir:
  - Metin değerleri: pill buton; seçili → `border-folia-ink` + koyu dolgu/beyaz metin, değil → nötr çerçeve + hover; stok yok → soluk + `disabled` (mevcut mantık).
  - Renk swatch'ları: yuvarlak renk dairesi, seçilide dış halka (`ring`).
- Seçenek adı etiketi `font-sans` küçük başlık; `<br />` ve skeleton `product-options*` sınıf bağımlılıkları kalkar (app.css'te bu sınıflara özel kural varsa temizlenir — yalnız PDP'de kullanılıyorsa).

## 5. Adet + CTA

- `− 1 +` kutusu (min 1, üst sınır yok; stok-yok'ta disabled) + Sepete Ekle aynı satırda. Adet, `AddToCartButton` `lines[0].quantity`'ye geçer.
- CTA `folia-shine` sınıfını **kullanır** (paylaşılan sınıf değiştirilmez). Stok yoksa "Tükendi" disabled.

## 6. Mobil yapışkan satın alma çubuğu

- `md` altı ekranda, satın alma formu viewport'tan çıkınca (IntersectionObserver) altta sabit çubuk: küçük görsel + fiyat + Sepete Ekle (aynı adet state'i).
- Mount-time `setState` `startTransition` içinde (hydration uyarısı gotcha'sı). Cookie banner'la çakışmaması görsel kontrolde doğrulanır.

## 7. Akordeonlar (styled `<details>/<summary>`)

| Bölüm | İçerik | Yokken |
|---|---|---|
| Ürün Açıklaması | `descriptionHtml` (`prose-folia`) | bölüm gizli |
| Bakım Rehberi | ürün metafield `custom.care_guide` (sorguya `metafield(namespace:"custom", key:"care_guide") { value }` eklenir) | bölüm gizli (fallback-safe; admin tanımı sonradan gelebilir) |
| Kargo & İade | statik metin; `/kargo-ve-iade` sayfasıyla tutarlı değerler (1–3 iş günü, ₺2.500 üzeri ücretsiz), sayfaya link | hep görünür |

Güven listesi (🌱/🚚/↩️) kompakt olarak formun altında kalır; detay Kargo & İade akordeonunda.

## 8. Değişmeyenler

Loader akışı (critical + deferred), `Analytics.ProductView`, `RecentlyViewed`, Benzer Ürünler, SEO/meta/canonical, `useOptimisticVariant` + `useSelectedOptionInUrlParam`, `redirectIfHandleIsLocalized`, wishlist kaydı.

## 9. Doğrulama

1. `npm run codegen` — yeni query alanları (`images`, `metafield`) şemaya karşı doğrulanır, `storefrontapi.generated.d.ts` yenilenir.
2. `npm run typecheck` + `npm run lint`.
3. Mevcut e2e suite yeşil kalır (add-to-cart spec'i form butonuna scoped — buton yapısı korunur).
4. Yeni e2e (katalog-agnostik): adet artır → sepete ekle → sepette adet 2; thumbnail tıkla → büyük görsel değişir (≥2 görselli üründe, yoksa skip); yıldız satırı varsa tıkla → `#reviews` görünür.
5. Görsel kontrol: dev server + tarayıcıda `getComputedStyle` (zoomed-out ekran görüntüsü değil).
