# İçerik Metaobjectleri — Doldurma Rehberi (Toprak Market)

Ana sayfa ve SSS içeriği Shopify **metaobject**'lerinden okunur. Tanım açık ve
`public_read` erişimli değilse kod **statik fallback** metinleri gösterir (site
kırılmaz). Bu dosya her metaobject'in **nerede, hangi alanlarla, nasıl**
doldurulacağını ve canlıya yakın örnek metinleri verir.

Alan anahtarları (`key`) koddaki okuyucularla **birebir** eşleşmeli:
`app/lib/announcements.ts`, `app/lib/homeSections.ts`, `app/lib/faq.ts`.

---

## Genel adımlar (her metaobject için aynı)

1. Shopify admin → **Settings → Custom data → Metaobjects → Add definition**.
2. **Name** ve **Type** (aşağıdaki tabloda `type =` değeri) gir. Type, koddaki
   sorgu adıyla **aynı** olmalı: `announcement`, `home_section`, `faq_item`.
3. **Add field** ile aşağıdaki alanları, belirtilen anahtar (`key`) ve türle ekle.
   > Alan **key**'i büyük/küçük ve alt çizgi dahil birebir olmalı
   > (ör. `cta_label`, `cta_url`). Görünen ad (name) fark etmez, key önemli.
4. Definition'ı kaydettikten sonra sağ üstten **Storefront access = Read** (yani
   `public_read`) ver. **Bu olmadan storefront okuyamaz.**
5. **Entries** sekmesinden içerik ekle (aşağıdaki örnek tablolar).
6. Yayınla; storefront'u yenile. (Metaobject girildiğinde fallback devre dışı kalır.)

`position` alanı **sıralama** içindir (küçük → büyük). `cta_url` gibi yol
alanlarına **locale önekisiz** yaz (`/collections/all`); kod öneki kendi ekler.

---

## 1) `announcement` — en üstteki siyah kayan şerit (marquee)

**Type:** `announcement`

| key | tür | zorunlu |
|---|---|---|
| `message` | single line text | ✓ |
| `position` | integer | opsiyonel (sıralama) |

Her satır **ayrı bir entry**'dir. Şerit hızı içerik genişliğine göre otomatik
ayarlanır (sabit ~45 px/sn); kaç madde eklersen ekle hız değişmez.

**Örnek entries:**

| position | message |
|---|---|
| 1 | Türkiye geneli 1–3 iş günü içinde hızlı teslimat |
| 2 | Tüm siparişlerde kargo ücretsiz |
| 3 | Toptan safran ve safran soğanı tedariği için bize ulaşın |
| 4 | Uluslararası sertifikalı üretim kalitesi |
| 5 | Profesyonel toprak, gübre ve tohum çözümleri |

---

## 2) `home_section` — ana sayfa bölümleri (tek tanım, `type` ile ayrışır)

**Type:** `home_section`

| key | tür | kullanan bölüm |
|---|---|---|
| `type` | single line text | zorunlu — `hero` / `usp` |
| `eyebrow` | single line text | hero |
| `heading` | single line text | hero, usp |
| `body` | single line (veya multi) | usp |
| `cta_label` | single line text | hero |
| `cta_url` | single line text (URL) | hero |
| `image` | **file** (görsel) | hero (slide arka planı) |
| `position` | integer | hero slide + usp kart sırası |

Tek tanım; entry'nin `type` alanına göre farklı bölümü besler.

### 2a) hero — **kampanya slider'ı** (her slide bir entry, `type = hero`)

Hero artık otomatik dönen bir slider. **Birden fazla `hero` entry** eklersen
her biri bir slide olur (position ile sıralanır); oklar + noktalar çıkar ve
~6 saniyede bir otomatik geçer. Tek entry varsa sabit tek hero gösterilir.

- **`image`** (file): her slide'ın arka plan görseli. **Boş bırakırsan** koddaki
  varsayılan görsel kullanılır.
- Görsel üstüne `eyebrow` + `heading` + `cta_label` → `cta_url` gelir.

**Örnek (2 kampanya):**

| position | eyebrow | heading | cta_label | cta_url | image |
|---|---|---|---|---|---|
| 0 | `TARIM VE BAHÇEDE GÜVENİLİR ADRES` | `Sağlıklı toprak, bereketli hasat — üretimin için ihtiyacın olan her şey.` | `ÜRÜNLERİ KEŞFET` | `/collections/all` | (bir görsel yükle / boş) |
| 1 | `SINIRLI SÜRE` | `Yeni sezon safran soğanları stoklarda — toptan alımda özel fiyat.` | `FIRSATLARI GÖR` | `/firsatlar` | (kampanya görseli) |

### 2b) usp — "Neden Biz?" kartları (her kart ayrı entry, `type = usp`)

| position | heading | body |
|---|---|---|
| 1 | Doğrudan Üreticiden | Toprak, gübre ve tohumu aracısız; en taze haliyle, en uygun fiyatla tedarik ediyoruz. |
| 2 | Hızlı ve Güvenli Teslimat | Siparişlerin özenle paketlenip Türkiye genelinde 1–3 iş günü içinde kapına ulaşır. |
| 3 | Uzman Desteği | Ürün seçimi ve kullanımında telefon ya da e-posta ile uzman ekibimiz her zaman yanında. |

> Ana sayfada 3 kart gösterilir; istersen 4. kartı `Uluslararası Kalite` /
> `Sertifikalı üretim ve global standartlara uygun tedarik.` (position 4) ekle.

> Not: `giveaway` (orta kayan şerit) kaldırıldı; yerine ana sayfaya indirimli
> ürünler bölümü gelecek.

---

## 3) `faq_item` — SSS (Sıkça Sorulan Sorular)

**Type:** `faq_item`

| key | tür | zorunlu |
|---|---|---|
| `question` | single line text | ✓ |
| `answer` | multi-line text | ✓ |
| `position` | integer | opsiyonel (sıralama) |

Her soru **ayrı bir entry**.

| position | question | answer |
|---|---|---|
| 1 | Ürünlerim nasıl paketlenip gönderiliyor? | Her ürün, taşıma sırasında zarar görmemesi için özenle paketlenir; siparişler 1–3 iş günü içinde kargoya verilir. |
| 2 | Toptan safran / safran soğanı alımı yapıyor musunuz? | Evet. Üretici, restoran ve ihracat firmalarına yönelik toptan tedarik sağlıyoruz; fiyat ve stok için telefon veya e-posta ile bize ulaşın. |
| 3 | Hangi bölgelere teslimat yapıyorsunuz? | Türkiye genelinde teslimat yapıyoruz ve tüm siparişlerde kargo ücretsizdir. |
| 4 | Ürün kullanımı konusunda destek alabilir miyim? | Evet. Her siparişe ücretsiz kullanım rehberi ekliyoruz ve uzmanlarımıza telefon ya da e-posta ile ulaşabilirsin. |
| 5 | Ürünüm hasarlı gelirse ne yapmalıyım? | Teslimattan sonraki 7 gün içinde fotoğrafla bize ulaş; ürünü ücretsiz değiştirelim veya bedelini iade edelim. |
| 6 | İade ve cayma hakkım nedir? | Mesafeli satış mevzuatı gereği teslimden itibaren 14 gün içinde cayma hakkını kullanabilirsin; detaylar Kargo & İade sayfamızdadır. |

---

## Notlar

- Bir metaobject girildiğinde ilgili **statik fallback** otomatik devre dışı
  kalır (kod: `*_FALLBACK` sabitleri). Boş bırakırsan fallback görünür.
- Alan `key`'lerini değiştirme; kod bu anahtarlarla sorguluyor.
- Görseller (koleksiyon görseli, hero görseli vb.) bu metaobject'lerde değil;
  koleksiyon görselini Shopify koleksiyonundan, ürün görselini üründen yönet.
