# Kendin Seç Toprak Karışımı — Shopify Admin Kurulumu

Builder tamamen admin verisinden beslenir; kodda içerik/fiyat hardcode edilmez.
Aşağıdaki adımlar tamamlanmadan sayfa "Karışım seçenekleri yakında" gösterir.

## 1. İçerik ürünlerini oluştur

Her içerik ayrı bir üründür. Products → Add product.

- **Başlık:** içeriğin tam adı, örn. `Sphagnum Torf (0-15 mm)`
- **Variants:** tek option ekle — option adı **tam olarak** `Litre`
  (büyük/küçük harf dahil). Değerler: `5L`, `10L`, `20L` … (içeriğe göre değişebilir)
- Her varyanta **kendi fiyatını** gir. Litre başı fiyat içeriğe göre farklıdır.
- **Tags:** `kendin-sec-icerik` ekle. (Bu tag ürünü katalog/arama listelerinden gizler.)
- **Sales channels:** Headless/Storefront kanalına **publish et**. Publish edilmeyen
  ürün Storefront API'den dönmez, builder'da görünmez.

Girilecek içerikler:

- **Ana torf grubu:** Sphagnum Torf (0-15 mm), Sphagnum Torf (0-30 mm), Fibra Asidik
  Torf (pH 2.5-3.5), Turba Biomix Torf NPK 14-16-18 (0-10 mm), Cocopeat Torfu,
  Coco Husk Chips, Coco Fiber, Kırmızı "Lav" Pomza Kumu (0–4 mm), Kırmızı Pomza
  (4–8 mm), Beyaz Pomza (4–8 mm)
- **Düzenleyici grubu:** İnce Perlit (0.5–2.0 mm), Kalın Perlit (2.0–8.0 mm),
  Leonardit, Zeolit, Vermikülit, Sepiyolit, Bentonit, Meşe Odunu Külü, Tarım Kömürü
- **Gübre grubu:** Solucan Gübresi, Koyun Gübresi (Yanmış), Deniz Yosunu, Humus Pro Plus

## 2. Üç koleksiyonu oluştur

Collections → Create collection (manuel tip). Handle'ı **elle** ayarla
(Search engine listing → Edit → URL handle):

| Koleksiyon başlığı | Handle (zorunlu) | İçerik |
|---|---|---|
| Ana Torf | `ana-torf` | ana torf grubu ürünleri |
| Toprak Düzenleyiciler | `duzenleyici` | düzenleyici grubu ürünleri |
| Organik Gübre | `kendin-sec-gubre` | gübre grubu ürünleri |

Handle birebir bu şekilde olmalı — kod bu üç handle'ı arar.
Koleksiyonları da Headless/Storefront kanalına publish et.

## 3. Parent ürünü doğrula

"Kendin Seç" ürününün handle'ı şu olmalı:

```
kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi
```

Products → ürünü aç → Search engine listing → URL handle. Farklıysa ya handle'ı
buna çevir ya da `app/lib/soilMix.ts` içindeki `SOIL_MIX_HANDLE` sabitini güncelle.

## 4. Doğrula

`/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi`
adresini aç. Üç bölüm ve içerikler görünmeli. Görünmüyorsa:

- Ürünler/koleksiyonlar Storefront kanalına publish edildi mi?
- Koleksiyon handle'ları birebir `ana-torf` / `duzenleyici` / `kendin-sec-gubre` mi?
- Ürünlerin `Litre` option'ı ve fiyatlı varyantları var mı?

## Sipariş tarafı

Müşteri karışımı sepete eklediğinde her içerik ayrı satır olarak siparişe düşer:
içerik adı, litre (varyant) ve fiyatı. "Kendin Seç" ürününün kendisi sepete
eklenmediği için, hangi satırın hangi karışıma/ürüne ait olduğunu belirtmek amacıyla
her satırda üç bilgi taşınır:

- `Karışım` — `Kendin Seç #a3f91b2c` gibi, satırın ait olduğu karışımı adıyla
  belirtir (müşteri de görür, siparişte ve checkout'ta görünür)
- `Karışım Rolü` — Ana Torf / Düzenleyici / Gübre (müşteri de görür)
- `_mix_id` — aynı karışıma ait satırları gruplar (müşteriye gizli, admin'de görünür)

Aynı `_mix_id`'ye sahip satırlar tek karışımdır ve karıştırılarak gönderilir.
Müşteri ayrı paketleme isterse ikinci bir karışım oluşturur — o satırlar farklı
bir `_mix_id` (ve dolayısıyla farklı bir `Karışım` etiketi) taşır.
