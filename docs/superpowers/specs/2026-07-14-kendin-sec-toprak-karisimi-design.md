# Kendin Seç Bitki Toprağı Karışımı — Tasarım

**Tarih:** 2026-07-14
**Durum:** Onay bekliyor

## Amaç

Müşterinin, organik/doğal içeriklerden kendi toprak karışımını oluşturabildiği özelleştirme (configurator) sistemi. Kullanıcı ana torf + toprak düzenleyici + organik gübre seçer, her içerik için litre belirler, sepete tek "karışım" olarak ekler. Sepette tek ürün gibi görünür, düzenlenebilir; ama Shopify siparişinde her içerik ayrı satır olarak (litre + fiyat) görünür — merchant ne seçildiğini net görebilir.

## Kararlar (Q&A ile netleşen)

- **Litre modeli:** Her içerik kendi litresini alır. Litre = Shopify **variant**. Toplam fiyat = seçili varyant fiyatlarının toplamı. (Tek toplam hacim + oran modeli **reddedildi**.)
- **Litre değerleri:** İçeriğe göre ayrı düşünülür — her ürünün varyantları admin'den okunur, hardcode yok. Her içeriğin litre-başı fiyatı farklı.
- **Litre option adı:** `Litre`.
- **Sipariş mekanizması:** Cart Transform / bundle **kullanılmaz**. Çoklu cart line + `_mix_id` attribute ile gruplama. (Hız + düşük risk için seçildi; ödün: checkout ekranı ve sipariş mailinde içerikler ayrı satır görünür — Orders'ta gruplama `_mix_id` ile korunur.)
- **Giriş noktası:** Mevcut "Kendin Seç" ürün PDP'si. Handle: `kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi`.
- **Düzenleme UX:** Sepet kartındaki "Düzenle" → builder'ı `?mix=<id>` ile önceden-dolu açar (inline sepet düzenleme **reddedildi**).
- **Admin durumu:** Hiçbir şey hazır değil — kod fallback-safe yazılır, ayrıca admin veri-girme rehberi verilir.
- **Listeleme hariç tutma:** İçerik ürünleri + 3 collection, catalog ve search listelemelerinden hariç tutulur.

## Veri modeli (admin, kodsuz)

Kullanıcı/merchant Shopify admin'de girecek:

1. **Her içerik = ayrı Product.** Örn: "Sphagnum Torf (0-15mm)", "İnce Perlit (0.5-2.0mm)", "Solucan Gübresi"...
2. **Litreler = variant.** Ürüne tek option ekle: adı `Litre`, değerleri `5L`, `10L`, `20L` (içeriğe göre değişebilir). Her varyantın kendi fiyatı.
3. **3 collection (elle handle ver):**
   - `ana-torf` — 1. grup içerikleri (torf, pomza, cocopeat...)
   - `duzenleyici` — 2. grup (perlit, zeolit, vermikülit...)
   - `gubre` — 3. grup (solucan gübresi, deniz yosunu...)
   İçerik ürünlerini ilgili collection'a ata.
4. **Ortak tag:** Her içerik ürününe `kendin-sec-icerik` tag'i (listeleme hariç tutma için).
5. **Publish:** İçerik ürünleri Storefront/Headless sales channel'a publish edilir (yoksa Storefront API çekmez).
6. Parent "Kendin Seç" ürünü zaten mevcut; ekstra bir şey gerekmez.

Sabitler (kodda tek yerde):
```
SOIL_MIX_HANDLE = 'kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi'
SOIL_MIX_COLLECTIONS = { anaTorf: 'ana-torf', duzenleyici: 'duzenleyici', gubre: 'gubre' }
SOIL_MIX_INGREDIENT_TAG = 'kendin-sec-icerik'
SOIL_MIX_ATTR = { mixId: '_mix_id', role: 'Karışım Rolü' }
```

## Mimari

### A. Giriş kapısı — `app/routes/($locale).products.$handle.tsx`

- **Loader:** `params.handle === SOIL_MIX_HANDLE` ise, normal ürün yüklemesine ek olarak 3 collection'ı (ürün + tüm litre varyantları: `id`, `title`, `availableForSale`, `price`, `selectedOptions`) çeker. `?mix=<id>` varsa `context.cart.get()`'ten o `_mix_id`'li line'ları okuyup `editMix` prefill verisi (rol → {productId, variantId, litre}) hazırlar.
- **Action (yeni, sadece bu route):** Karışım güncelleme için custom action. Input: `{removeLineIds: string[], newLines: CartLineInput[]}`. `cart.removeLines(removeLineIds)` sonra `cart.addLines(newLines)`. Yeni ekleme bu action'a gerek duymaz — standart `CartForm LinesAdd` /cart route'una gider.
- **Component:** soil-mix ürünüyse buy bölümü yerine `<SoilMixBuilder>` render; başlık/açıklama/görsel kabuğu korunur. Değilse mevcut PDP aynen.

### B. `<SoilMixBuilder>` — `app/components/folia/SoilMixBuilder.tsx`

- Props: 3 grup içerikleri (loader'dan), opsiyonel `editMix` prefill.
- State: her grup için seçim. Ana Torf tekli `{productId, variantId}`. Düzenleyici + Gübre çoklu `Map<productId, variantId>`.
- Render: 3 bölüm. Her içerik kartı — görsel, ad, `Litre` dropdown (o ürünün varyantları), seç/kaldır kontrolü.
- Canlı **toplam fiyat** = seçili varyantların `price` toplamı (`<Money>`).
- Kural: Ana Torf zorunlu (1 içerik + litre seçili). Sağlanmazsa "Sepete Ekle" disabled.
- Submit:
  - **Yeni:** `crypto.randomUUID().slice(0,8)` ile `mixId` üret. Her seçili içerik = 1 line. `CartForm LinesAdd` (route `/cart`).
  - **Düzenle:** mevcut `mixId` kullanılır; route'un custom action'ına `{removeLineIds, newLines}` gönderir.
- Her line:
  ```
  {
    merchandiseId: variant.id,
    quantity: 1,
    attributes: [
      {key: '_mix_id', value: mixId},
      {key: 'Karışım Rolü', value: 'Ana Torf' | 'Düzenleyici' | 'Gübre'},
    ],
    selectedVariant: { ...variant, selectedOptions: [{name:'Litre', value:'10L'}] }, // optimistic için (CLAUDE.md gotcha)
  }
  ```

### C. Sepet gruplama — `app/components/CartMain.tsx` + yeni `app/components/folia/SoilMixCartLine.tsx`

- `CartMain`: `rootLines`'ı partition et — `_mix_id` attribute'u olanları grupla (`Map<mixId, lines[]>`), olmayanları normal bırak.
- Her mix grubu için tek `<SoilMixCartLine>`:
  - Başlık: "Kendin Seç Bitki Toprağı Karışımı"
  - İçerik listesi: her line → `product.title` + Litre (`selectedOptions`) + satır fiyatı.
  - Birleşik toplam = grup line `cost.totalAmount` toplamı.
  - **Kaldır:** `CartForm LinesRemove`, gruptaki tüm `lineIds`.
  - **Düzenle:** `Link` → `/products/{SOIL_MIX_HANDLE}?mix={mixId}` (aside ise sepeti kapat).
- Normal (mix'siz) line'lar mevcut `<CartLineItem>` ile aynen.
- Adet kontrolü mix kartında yok — düzenleme builder üzerinden (basitlik).

### D. Düzenleme akışı (uçtan uca)

1. Sepet kartı "Düzenle" → `PDP?mix=<id>`.
2. Loader sepeti okur, `_mix_id` eşleşen line'lardan seçimi geri kurar (`merchandise.id` → variant, `attributes` → rol, `selectedOptions` → litre).
3. Builder prefill ile açılır, başlık "Karışımı Güncelle".
4. Kullanıcı değiştirir, submit → custom action: eski mix line'ları sil + yenilerini ekle (aynı `mixId`).

### E. Listeleme hariç tutma

Her yüzey farklı mekanizma gerektirir — `-tag:` DSL'i sadece `products(query:)`'de çalışır:

- `collections.all.tsx`: `products(query: "-tag:kendin-sec-icerik")` — DSL destekli, doğrudan sorguda.
- `search.tsx`: `search(query:)` full-text, `-tag:` DSL'i **desteklemez**. Ürün fragment'ine `tags` eklenip loader'da `kendin-sec-icerik` taşıyan node'lar filtrelenir (hem regular hem predictive).
- `collections.$handle.tsx`: içerikler sadece 3 içerik collection'ına atanacağı için normal collection'larda görünmezler. Doğrudan `/collections/ana-torf` ziyaretine karşı: bu 3 handle → `/products/{SOIL_MIX_HANDLE}` redirect.
- `collections._index.tsx` + `CATEGORY_NAV_QUERY` (CollectionFilterBar): dönen listeden 3 handle client-side filtrelenir.

### F. Fallback-safe davranış

- 3 collection'dan biri boş/yok → o bölüm "Bu grupta seçenek yakında" gösterir, crash yok.
- Ana Torf collection boşsa → "Sepete Ekle" disabled + bilgi mesajı.
- `context.cart.get()` null ise edit prefill boş, normal (yeni) mod.

## Dosya değişiklikleri

| Dosya | Değişiklik |
|---|---|
| `app/routes/($locale).products.$handle.tsx` | Gate: soil-mix handle'da collection'ları yükle + builder render + edit prefill + custom update action |
| `app/components/folia/SoilMixBuilder.tsx` | **Yeni** — configurator UI + sepete ekle/güncelle |
| `app/components/folia/SoilMixCartLine.tsx` | **Yeni** — sepette tek karışım kartı |
| `app/components/CartMain.tsx` | `_mix_id` partition + mix kartı render |
| `app/lib/soilMix.ts` | **Yeni** — sabitler + line kurma + cart'tan seçim geri kurma yardımcıları |
| `app/routes/($locale).collections.all.tsx` | `-tag:kendin-sec-icerik` filtresi |
| `app/routes/($locale).collections.$handle.tsx` | `-tag:kendin-sec-icerik` filtresi |
| `app/routes/($locale).search.tsx` | `-tag:kendin-sec-icerik` filtresi |
| `app/routes/($locale).collections._index.tsx` | 3 collection handle'ını listeden çıkar |

## Gotcha / riskler

- **Optimistic cart:** `LinesAdd` line'ları `selectedVariant` + `selectedOptions:[]` (dolu) içermeli, yoksa konsol hatası + optimistic line görünmez (CLAUDE.md).
- **`<Money>` currencyCode:** varyant `price.currencyCode` enum gelir (Storefront), cast gerekmez; localStorage yok bu akışta.
- **Publish zorunlu:** İçerikler storefront channel'a publish edilmezse Storefront API boş döner → builder boş görünür (fallback devreye girer ama ürün gelmez). Rehberde vurgula.
- **Search filtresi:** Predictive search ayrı sorgu — gerekirse oraya da `-tag` eklenir (kapsama göre).

## Admin veri-girme rehberi (spec'in parçası, implementasyonda README/not olarak)

1. Products → her içerik için ürün oluştur. Variants: option `Litre`, değerler + fiyatlar.
2. Her içerik ürününe tag `kendin-sec-icerik` ekle.
3. Collections → 3 manuel collection oluştur, handle'ları `ana-torf`/`duzenleyici`/`gubre` yap, içerikleri ata.
4. Ürünleri Headless/Storefront sales channel'a publish et.
5. Parent "Kendin Seç" ürününün yayında olduğunu doğrula.

## Kapsam dışı (YAGNI)

- Cart Transform Function / gerçek bundle (sonra upgrade edilebilir, builder UI aynı kalır).
- Litre oran/yüzde modeli.
- Mix kartında adet kontrolü.
- İçeriklerin ayrı paketlenmesi seçeneği (kullanıcı yeni karışım = yeni `_mix_id` ile hallediyor).
