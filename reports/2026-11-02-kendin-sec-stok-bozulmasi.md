---
title: Kendin Seç karışımı ve ana sayfa kategori butonları — stok düzenlemesi sonrası kontrol
date: 2026-11-02
kaynak: Canlı Storefront API (2025-10) + Admin API (`npx shopify store execute`), `reports/ikas-migration-2026-09-08/shop_before.json` (Eylül anlık görüntüsü)
---

# Kendin Seç karışımı ve kategori butonları kontrolü

## Özet

- Ana sayfadaki kategori ikon butonları (`CategoryIconGrid`): **sağlam**. 21 butonun hepsinin koleksiyonu var ve hepsinde ürün bulunuyor.
- Kendin Seç toprak karışımı: **bozuk**. Mağaza tarafındaki veri değişmiş, kodda değişiklik yok.

## Bulgular

### F1 — 20 içerik ürününden 18'i taslağa çekilmiş
- 2026-10-24 11:02'de toplu işlemle `status: DRAFT` yapılmış, tüm satış kanallarından kaldırılmış (`resourcePublicationsCount: 0`).
- Etkilenenler: tüm Ana Torf grubu (sphagnum x2, fibra, turba biomix, cocopeat, coco husk, 3 pomza) ve tüm Düzenleyici grubu (ince/kalın perlit, leonardit, zeolit, vermikülit, sepiyolit, bentonit, meşe külü, tarım kömürü).
- Ayakta kalanlar: yalnız `deniz-yosunu` ve `solucan-gubresi` (ACTIVE).
- Ürünlerin kendisi sağlam: `kendin-sec-icerik` etiketi, `Miktar` seçeneği ve varyantları duruyor. Stok takibi kapalı (`tracked: false`, `CONTINUE`).

### F2 — Karışım koleksiyonlarına alakasız katalog ürünleri eklenmiş
Üç koleksiyon da elle yönetiliyor (`ruleSet: null`), yani bu ürünler elle eklenmiş.
- `ana-torf`: 0 ürün (içindekilerin hepsi taslakta).
- `duzenleyici` ("Düzenleyici"): 9 yabancı ürün (Biobizz Pre-Mix, Vermikulit 5/10/20 L, Agrekal, Elenmiş Perlit x4).
- `kendin-sec-gubre` ("Organik Gübre"): 46 ürün. Bunlardan yalnız `deniz-yosunu` içerik ürünü; kalan 45'i Terra Aquatica, Guanokalong, BioTabs, Biobizz, Advanced Nutrients, Green House Feeding gibi katalog ürünleri.
- `solucan-gubresi` bu koleksiyondan çıkarılmış.
- Olası sebep: koleksiyon başlıkları ("Organik Gübre", "Düzenleyici") gerçek kategori gibi görünüyor. Personel ürünleri kategoriye atıyorum sanıp bunlara eklemiş olabilir.
- Etkisi: içerikler tekrar yayına alınsa bile builder bu katalog ürünlerini karışım seçeneği olarak gösterir.

### F3 — Ana ürün (parent) stok takibine alınmış, satılamıyor
- `kendin-sec-bitki-topragi-...` ürününde `tracked: true`, `inventoryQuantity: -11`, `inventoryPolicy: DENY` var. Sonuç: `availableForSale: false`.
- Builder bu ürünün varyantını her karışıma "Hazırlama Bedeli" satırı olarak ekliyor (`buildSoilMixBase`). Bu satır satılamaz durumda olduğu için sepete ekleme bozuluyor.
- Son değişiklik 2026-10-24 11:15.

### F4 — Header menüsü
- `main-menu` hâlâ şablon değerlerinde (Ana sayfa / Katalog / İletişim). Header kategori paneli menüyü değil koleksiyon listesini kullanıyor, yani etkisi yok.

## Düzeltme (yalnız admin tarafı, kod değişikliği gerekmiyor)

1. 18 içerik ürününü ACTIVE yap ve deniz-yosunu ile aynı kanallarda yayınla (Hydrogen kanalı şart).
2. `duzenleyici` koleksiyonundan 9 yabancı ürünü, `kendin-sec-gubre` koleksiyonundan 45 yabancı ürünü çıkar. `solucan-gubresi`'ni `kendin-sec-gubre`'ye geri ekle.
3. Ana ürünün stok takibini kapat ya da "stokta yokken satmaya devam et" seçeneğini aç.
4. Tekrarı önlemek için 3 koleksiyonun başlığını "Kendin Seç – ..." diye değiştir. Handle'lara dokunma; kod handle'a bakıyor.

## Kararlar
- Kod değişikliği yapılmadı. Sorun veri tarafında, kod Eylül'deki kurulumla uyumlu.
- Emre onay verdi ve "yalnız bu 3 koleksiyon ile ana ürüne dokun" dedi. Önerinin 4 adımı da Admin API üzerinden uygulandı.

## Uygulanan düzeltme (2026-11-02)
- Önceki durumun yedeği: oturumun scratchpad dizinindeki `snapshot-before.json` (koleksiyon üyelikleri, ürün durumları, yayın kanalları, stok takibi).
- `duzenleyici` koleksiyonundan 9, `kendin-sec-gubre` koleksiyonundan 45 yabancı ürün çıkarıldı. Ürünlerin kendisine dokunulmadı. `solucan-gubresi` geri eklendi.
- Koleksiyon başlıkları değişti: `Kendin Seç - Ana Torf`, `Kendin Seç - Düzenleyici`, `Kendin Seç - Organik Gübre`. Handle'lar aynı kaldı.
- 18 içerik ürünü ACTIVE yapıldı ve deniz-yosunu ile aynı kanallarda yayınlandı: Online Mağaza, Point of Sale, toprak-market.
- Ana ürünün stok takibi kapatıldı (`tracked: false`).
- Storefront doğrulaması: Ana Torf 9/9, Düzenleyici 9/9, Gübre 2/2. Hepsi etiketli, hepsinde `Miktar` seçeneği var, hepsi satılabilir. Ana ürün `availableForSale: true`. Bu sayılar Eylül'deki kurulumla birebir aynı.
