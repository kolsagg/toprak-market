# Mağaza Taşıma — Dev Store → Müşterinin Mağazası

Dev store devredilmiyor; veri müşterinin mevcut ücretli mağazasına taşınacak,
storefront Hydrogen kanalı + Oxygen üzerinden yayınlanacak. Bu dosya **kodun
Shopify tarafında beklediği her şeyi** listeler. Bir madde eksikse ilgili bölüm
sessizce fallback'e düşer (hata vermez) — bu yüzden tek tek doğrula.

Kaynak sabitler: `app/lib/soilMix.ts`, `app/lib/collectionOrder.ts`,
`app/lib/{announcements,homeSections,faq,reviews}.ts`, `app/root.tsx`.

---

## 1. Ürünler

| Ne | Zorunlu detay |
|---|---|
| Tüm katalog | Handle'lar birebir korunmalı |
| "Kendin Seç" parent ürünü | Handle **tam olarak** `kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi` (`SOIL_MIX_HANDLE`) |
| Karışım içerik ürünleri (~33 adet) | Tag `kendin-sec-icerik`; option adı **tam olarak** `Litre`; her varyanta kendi fiyatı |
| Ürün görselleri | CSV import görselleri kaynak URL'den çeker — dev store canlıyken import et |
| Ürün metafield'ı | `custom.care_guide` (PDP bakım rehberi) |

## 2. Koleksiyonlar

Handle'lar kodda aranıyor, birebir olmalı:

| Handle | Kullanan yer |
|---|---|
| `ana-torf` | Karışım builder — Ana Torf grubu |
| `duzenleyici` | Karışım builder — Düzenleyici grubu |
| `kendin-sec-gubre` | Karışım builder — Gübre grubu (gerçek `gubre` kategorisiyle karıştırma) |
| `firsatlar` | `/firsatlar` kampanya sayfası |

Ayrıca kategori koleksiyonları (header "Kategoriler", arama paneli, ana sayfa
showcase). Bunların **başlıkları** `app/lib/collectionOrder.ts` içindeki
regex'lerle eşleşiyor ve sırayı belirliyor:
`toprak düzenleyici`, `taze toprak|toprak serisi`, `hidroponik`, `gübre`,
`dekoratif|saksı`. Başlık değişirse sıra bozulur (site kırılmaz).

- **Koleksiyon görsellerini yükle.** Görsel yoksa kod Unsplash fallback'i gösterir
  (`CATEGORY_IMAGE_RULES`, `app/routes/($locale)._index.tsx`).
- Koleksiyon metafield'ı: `custom.campaign_ends` (date) — `/firsatlar` geri sayımı.

## 3. Metaobject tanımları

Hepsi **Storefront access = `public_read`** olmalı. Alan `key`'leri birebir.

| Type | Alanlar (key) |
|---|---|
| `announcement` | `message`, `position` |
| `home_section` | `type` (hero/usp), `eyebrow`, `heading`, `body`, `cta_label`, `cta_url`, `image` (file), `position` |
| `faq_item` | `question`, `answer`, `position` |
| `review` | `rating`, `title`, `body`, `author_name`, `status` (pending/approved), `product` (product reference) |

Entry içerikleri ve örnek metinler: `docs/icerik-metaobjectleri.md`.

## 4. Metafield tanımları

- `custom.campaign_ends` — collection, date, Storefront access
- `custom.care_guide` — product, Storefront access

## 5. Menüler

- `main-menu` (header), `footer` (footer "Mağaza" sütunu). `app/root.tsx`.

## 6. Mağaza ayarları

- **Markets**: Türkiye + TRY + kargo bölgesi. **Eksikse tüm ürünler
  `availableForSale: false` döner ve site komple "Stokta Yok" gösterir.**
- Hydrogen kanalını kur; **tüm ürün ve koleksiyonları bu kanala publish et**.
  Publish edilmeyen kayıt Storefront API'den dönmez.
- Customer accounts (yeni müşteri hesapları) aktif — `/account` akışı.
- Customer Privacy / çerez banner ayarları — KVKK banner'ı bu API'yi kullanıyor.
- Ödeme, kargo, vergi, checkout, iade politikaları.
- URL redirects (varsa) — CSV export/import var.

## 7. Kod tarafında kalanlar

- `.env`: `shopify hydrogen link` + `shopify hydrogen env pull`, ardından elle
  `SESSION_SECRET`, `PRIVATE_ADMIN_CLIENT_ID`, `PRIVATE_ADMIN_CLIENT_SECRET`.
- Prod değişkenleri Hydrogen kanalı > Environments altına ayrıca girilmeli.
- `context.ts` `useCustomAuthDomain` ve `.env.example` `SHOP_ID` notu — Hydrogen
  kanalına geçince gözden geçir.

---

## Tuzaklar

1. **Koleksiyonlar native export edilemez.** Admin'de CSV export/import yok;
   Matrixify ya da elle. Handle'ı elle ayarlarken bir harf kayarsa karışım
   builder ve toprak-karışımı filtreleri her yüzeyde bozulur.
2. **Import sonrası kanal publish'i unutulur.** Matrixify varsayılan olarak satış
   kanalına publish etmez. Ürünler admin'de görünür, sitede görünmez.
3. **Metaobject `public_read` yoksa sessizce statik fallback görünür.** Site
   "çalışıyor" gibi durur ama içerik CMS'ten gelmez. Bir entry'yi değiştirip
   sitede değişti mi diye bak.
4. **Yorumları (`review`) en sona bırak.** `product` alanı ürün GID'sine referans
   verir; ürünler taşınınca GID'ler değişir. Ürünler yeni mağazada oluştuktan
   sonra yorumları oluştur, referansları yeniden bağla.
5. **`Litre` option adı birebir** (büyük/küçük harf dahil) — `SOIL_MIX_OPTION_NAME`.
   Farklıysa builder litre seçemiyor.
6. **`kendin-sec-icerik` tag'i eksikse** içerik ürünleri katalog, arama, ana sayfa
   ve "Benzer Ürünler"de görünür.
7. **Dev store'u erken kapatma.** Görsel importları kaynak URL'den çekiliyor;
   mağaza kapanınca URL'ler ölür. Sırayı: import → doğrula → sonra kapat.
8. **Para birimi TRY olmalı.** Import edilen fiyatlar hedef mağazanın para
   biriminde yorumlanır.
9. **Siparişler import edilemez.** Shopify native import yok; dev store'da
   gerçek sipariş varsa sadece CSV arşiv olarak sakla.
10. **Dev subrequest cache boş sonucu tutar.** Yeni eklenen koleksiyon/ürün hemen
    görünmeyebilir; bir-iki reload at, sonra canlı API'yi `curl` ile karşılaştır.

## Önerilen sıra

1. Hydrogen kanalını kur, storefront oluştur.
2. Markets + Türkiye + kargo bölgesi.
3. Metafield ve metaobject **tanımlarını** aç (`public_read` dahil).
4. Ürünleri import et → kanala publish et.
5. Koleksiyonları oluştur/import et (handle'lar!) → publish et → görselleri yükle.
6. Menüleri kur (`main-menu`, `footer`).
7. Metaobject entry'lerini gir (announcement, home_section, faq_item).
8. Yorumları (`review`) en son, ürün referanslarıyla.
9. `shopify hydrogen link` + `env pull`, eksik secret'ları ekle, `npm run dev` ile doğrula.
10. Prod env değişkenleri + deploy + domain.
