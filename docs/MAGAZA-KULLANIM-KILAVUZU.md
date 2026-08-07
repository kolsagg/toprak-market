# Toprak Market — Mağaza Yönetim Kılavuzu

Bu kılavuz, siteyi güncellemek için Shopify yönetim panelinde ne yapman
gerektiğini anlatır. Kod bilgisi gerekmez.

Panel adresi: **https://admin.shopify.com** → mağaza: `toprak-market`
Site adresi: **https://toprakmarket.com**

---

## 0. Önce bilmen gereken 3 kural

**1) Her ürün ve koleksiyon "satış kanalına" yayınlanmalı.**
Sitemiz Shopify'ın hazır temasını değil, kendi özel tasarımını kullanıyor. Bu
yüzden bir ürün/koleksiyon **Hydrogen (Toprak Market) kanalına yayınlanmadıysa
sitede hiç görünmez** — panelde var olması yetmez.
Ürün sayfasında sağdaki **Publishing / Yayınlama** kutusundan kanalın işaretli
olduğundan emin ol.

**2) Değişiklik siteye 1–2 dakikada yansır.**
Hemen görmezsen sayfayı yenile (Ctrl+F5). Panik yapıp ikinci kez kaydetmeye
gerek yok.

**3) Bazı içerikler "İçerik Kartları" (metaobject) ile yönetilir.**
Ana sayfadaki kampanya görselleri, üstteki kayan yazı şeridi, "Neden Biz?"
kartları ve SSS soruları ürün değil; **Settings → Custom data → Metaobjects**
altındaki kayıtlardan gelir. Bölüm 4'te tek tek anlatılıyor.

---

## 1. Ürünler

### 1.1 Yeni ürün ekleme

**Products → Add product**

| Alan | Ne yazılır |
|---|---|
| **Title** | Ürün adı. Sitede başlık olarak görünür. |
| **Description** | Ürün açıklaması. Kalın/madde işareti kullanabilirsin. |
| **Media** | Ürün fotoğrafları. **İlk görsel** listelerde görünen kapak görselidir; sıralamayı sürükleyerek değiştirebilirsin. Kare (1:1) görseller en iyi durur. |
| **Price** | Satış fiyatı. |
| **Compare-at price** | **İndirim göstermek için** buraya eski fiyatı yaz. Site otomatik olarak eski fiyatı üstü çizili, yeni fiyatı turuncu gösterir. Boş bırakırsan normal fiyat görünür. |
| **Inventory / Track quantity** | Stok takibi yapmak istiyorsan işaretle ve adet gir. Stok 0 olunca sitede **"Stokta Yok"** yazar ve sepete eklenemez. Takip etmek istemiyorsan işareti kaldır — ürün her zaman satılabilir olur. |
| **Shipping / Weight** | Kargo ücreti hesabı için ağırlık gir. |
| **Variants** | Ürünün farklı boyut/litre/renk seçenekleri varsa (ör. 5L / 10L / 20L). Her varyanta kendi fiyatını ve stoğunu girebilirsin. |
| **Tags** | Etiketler. Aşağıdaki özel etiketlere dikkat (1.4). |
| **Publishing** | Hydrogen/Toprak Market kanalını işaretle. **Zorunlu.** |
| **Search engine listing → URL handle** | Ürünün web adresi. Bir kez yayına girdikten sonra **değiştirmemeye çalış** (eski link kırılır). |

Kaydettikten sonra ürün otomatik olarak:
- Arama sonuçlarında,
- Eklediğin koleksiyon sayfalarında,
- Ana sayfadaki "önerilen ürünler" bölümünde (en yeni ürünlerden)
görünmeye başlar.

### 1.2 Ürün düzenleme

**Products** → ürünü tıkla → alanı değiştir → **Save**.
Fiyat, açıklama, görsel, stok değişiklikleri anında siteye yansır.

### 1.3 Ürün silme veya gizleme

- **Geçici gizleme (önerilen):** ürünü aç → **Publishing** kutusundan kanalı
  kaldır, ya da sağ üstten **Status = Draft** yap. Ürün siteden kaybolur, veri
  ve geçmiş siparişler korunur.
- **Kalıcı silme:** ürün sayfasının en altında **Delete product**. Ürünün linki
  bundan sonra 404 verir. Sadece yanlış girilmiş ürünler için kullan.

### 1.4 Özel etiketler (tags) — dikkat

| Etiket | Etkisi |
|---|---|
| `kendin-sec-icerik` | Ürünü **tüm katalog ve arama listelerinden gizler**; sadece "Kendin Seç Karışım" sayfasında malzeme olarak görünür. Normal satış ürünlerine **asla eklemeyin.** |

Diğer etiketleri serbestçe kullanabilirsin (ör. `organik`, `iç mekan`); bunlar
sadece senin filtrelemen ve otomatik koleksiyonlar için işe yarar.

---

## 2. Koleksiyonlar (kategoriler)

Koleksiyon = kategori. Sitedeki kategori menüsü, ana sayfadaki kategori
bölümleri ve kategori sayfaları koleksiyonlardan gelir.

### 2.1 Yeni koleksiyon oluşturma

**Products → Collections → Create collection**

1. **Title** — kategori adı (menüde bu görünür).
2. **Description** — kategori sayfasının üstünde çıkan tanıtım metni (opsiyonel).
3. **Collection type**
   - **Manual:** ürünleri elle tek tek eklersin. Kontrol sende.
   - **Automated:** kural yazarsın (ör. "etiketi `organik` olan tüm ürünler"),
     yeni ürünler otomatik düşer.
4. **Image** — kategori görseli. Ana sayfadaki kategori bölümünde ve menüde bu
   görsel kullanılır. **Görsel yüklemezsen o kategori görselsiz görünür** —
   kodda yedek görsel yok, mutlaka yükle.
5. **Publishing** — Hydrogen/Toprak Market kanalını işaretle. **Zorunlu.**
6. **Search engine listing → URL handle** — adres eki. Aşağıdaki özel
   handle'lara dikkat.

### 2.2 Koleksiyona ürün ekleme / çıkarma

Manuel koleksiyonda: koleksiyonu aç → **Add products** / satırın sonundaki
**×**. Otomatik koleksiyonda: ürünün etiketini/koşulunu değiştir.

### 2.3 Sitenin beklediği özel handle'lar

Bu handle'lar koda yazılı. Handle'ı değiştirirsen ilgili bölüm siteden kaybolur
(site kırılmaz, bölüm sessizce gizlenir).

| Handle | Nerede kullanılır |
|---|---|
| `indirimli-urunler` | Ana sayfadaki **indirimli ürünler** bölümü. Bu koleksiyon boşsa/yoksa bölüm hiç görünmez. |
| `firsatlar` | **/firsatlar** kampanya sayfası. |
| `ana-torf`, `duzenleyici`, `kendin-sec-gubre` | "Kendin Seç Karışım" sayfasının 3 malzeme grubu. Bunlar **kategori değildir**, menüde/ana sayfada gösterilmez. (`kendin-sec-gubre` ile normal `gubre` kategorisini karıştırma.) |

Ana sayfa ikon ızgarasındaki kategori kutucukları da sabit handle'lara bağlıdır
(ör. `dekoratif-saksilar`, `budama-makaslari`, `tarim-perliti` …). Bir ikona
tıklanınca "sayfa bulunamadı" geliyorsa o handle'a sahip koleksiyon henüz
oluşturulmamış demektir — koleksiyonu oluştur, handle'ı birebir aynı yap.

### 2.4 Koleksiyon silme

Koleksiyonu silmek **ürünleri silmez**, sadece gruplamayı kaldırır. Menüde o
kategoriye link varsa (Bölüm 5) linki de kaldır.

### 2.5 Menü ve ana sayfa sırası

Kategori menüsü mağazadaki koleksiyonlardan otomatik dolar (ilk 12 koleksiyon).
Sıralama koda yazılı bir tercih listesine göre yapılır (toprak düzenleyiciler →
toprak serisi → hidroponik → gübre → saksı, sonra diğerleri). Sırayı
değiştirmek istersen bize haber ver — panelden ayarlanamıyor.

---

## 3. Siparişler

**Orders** → sipariş numarasına tıkla. Buradan siparişi hazırla
(**Fulfill items**), kargo takip numarası gir, iade/iptal işle.

### "Kendin Seç" karışım siparişleri

Müşteri kendi toprak karışımını yaptığında sipariş satırlarında karışım
ürününün kendisi görünmez; **her malzeme ayrı satır** olarak düşer. Satırların
altında şu bilgiler yazar:

- **Karışım** — ör. `Kendin Seç #a3f91b2c` — hangi karışıma ait olduğunu söyler
- **Karışım Rolü** — Ana Torf / Düzenleyici / Gübre

**Aynı "Karışım" etiketini taşıyan satırlar birlikte karıştırılıp tek pakette
gönderilir.** Farklı etiket taşıyorlarsa müşteri ayrı karışım istemiş demektir —
ayrı hazırla.

---

## 4. İçerik kartları (Metaobjects) — ana sayfa, kayan yazı, SSS, yorumlar

**Settings → Custom data → Metaobjects**

Burada 4 tanım (definition) var. Her tanımın altında **Entries** (kayıtlar)
bulunur; bir kayıt = sitede bir satır / bir slayt / bir soru.

> Boş bıraktığın bölümlerde site, koda yazılı yedek metinleri gösterir — yani
> hiçbir zaman boş/kırık görünmez. Kayıt eklediğin anda yedek metin devre dışı
> kalır.

Bütün kayıtlarda ortak alan: **`position`** (sıra numarası). Küçük numara üstte
/ önce gösterilir.

### 4.1 `announcement` — en üstteki kayan siyah şerit

Her mesaj ayrı bir kayıt.

| Alan | Ne yazılır |
|---|---|
| `message` | Şeritte akacak yazı |
| `position` | Sıra (1, 2, 3 …) |

Örnek: `Tüm siparişlerde kargo ücretsiz`

Kaç mesaj eklersen ekle, şeridin akış hızı sabit kalır.

### 4.2 `home_section` — ana sayfa kampanya slaytları ve "Neden Biz?" kartları

Tek tanım, iki iş yapar. Ayrım **`type`** alanıyla olur: `hero` veya `usp`.

**A) Kampanya slaytı — `type = hero`**

Her slayt ayrı bir kayıt. **Birden fazla eklersen ana sayfa otomatik dönen bir
slider olur** (yaklaşık 6 saniyede bir geçer, oklar ve noktalar çıkar).

| Alan | Ne yazılır |
|---|---|
| `type` | `hero` (birebir, küçük harf) |
| `eyebrow` | Üstteki küçük yazı, ör. `SINIRLI SÜRE` |
| `heading` | Büyük başlık cümlesi |
| `cta_label` | Buton yazısı, ör. `ÜRÜNLERİ KEŞFET` |
| `cta_url` | Butonun gideceği adres, ör. `/collections/all` veya `/firsatlar` |
| `image` | Slaytın arka plan görseli. Boş bırakırsan varsayılan görsel kullanılır. Geniş (yatay) görsel yükle. |
| `position` | Slayt sırası |

`cta_url` yazarken **site adresinin tamamını değil, sadece eğik çizgiden sonrasını**
yaz: `/collections/dekoratif-saksilar` gibi.

**B) "Neden Biz?" kartı — `type = usp`**

Her kart ayrı kayıt. Ana sayfada 3 kart gösterilir.

| Alan | Ne yazılır |
|---|---|
| `type` | `usp` |
| `heading` | Kart başlığı, ör. `Hızlı ve Güvenli Teslimat` |
| `body` | 1–2 cümle açıklama |
| `position` | Kart sırası |

### 4.3 `faq_item` — Sıkça Sorulan Sorular (/sss)

Her soru ayrı kayıt.

| Alan | Ne yazılır |
|---|---|
| `question` | Soru |
| `answer` | Cevap (uzun metin yazabilirsin) |
| `position` | Sıra |

### 4.4 `review` — ürün yorumları

Müşteri sitede yorum yazdığında burada **yeni bir kayıt** oluşur ve **`status`
alanı `pending` (onay bekliyor)** olarak gelir. Yorum, sen onaylayana kadar
sitede görünmez.

**Yorumu yayınlamak:** kaydı aç → `status` alanını **`approved`** yap → kaydet.
**Yayınlamamak:** kaydı sil, ya da `status`'u `pending` bırak.

| Alan | Anlamı |
|---|---|
| `rating` | Puan (1–5). Ürün sayfasındaki yıldız ortalamasını bu belirler. |
| `title` | Yorum başlığı |
| `body` | Yorum metni |
| `author_name` | Yorumu yazan kişi |
| `product` | Yorumun ait olduğu ürün |
| `status` | `pending` = beklemede, `approved` = yayında |

### 4.5 Metaobject alan adlarını değiştirme

Soldaki alan adları (`message`, `cta_url`, `position` …) koda yazılı. Görünen
etiketi değiştirebilirsin ama **alan anahtarını (key) değiştirirsen o içerik
siteden kaybolur.** Yeni alan eklemek de tek başına işe yaramaz — kodun da onu
okuması gerekir; yeni bir alan gerekiyorsa bize söyle.

---

## 5. Menüler

**Content → Menus**

- **Main menu** — üst menüdeki linkler.
- **Footer menu** (handle: `footer`) — sayfa altındaki linkler.

Link eklerken koleksiyon, ürün ya da elle yazılmış adres seçebilirsin.

---

## 6. Panelden değiştirilemeyen şeyler (bize söyle)

Bunlar tasarımın/kodun içinde:

- **Hukuki sayfalar** — Kargo & İade, Gizlilik Politikası, Mesafeli Satış vb.
  Shopify'ın **Pages / Policies** bölümünden değiştirilemez; metinleri biz
  güncelliyoruz.
- **İletişim bilgileri** — telefon, e-posta, adres. Tek bir yerden yönetiliyor;
  değişince bize ilet, hem iletişim sayfası hem hukuki sayfalar birlikte
  güncellenir.
- **Ana sayfa bölüm sırası**, kategori menüsü sıralaması, kategori ikonları,
  renkler, yazı tipleri, logo.
- **Kargo ücretleri ve teslimat bölgeleri** — bunlar panelde ama
  **Settings → Shipping and delivery** altında; ürün sayfasında değil (Bölüm 7'ye bak).

---

## 7. Sorun giderme

**"Eklediğim ürün/kategori sitede görünmüyor."**
1. Hydrogen/Toprak Market **satış kanalına yayınlandı mı?** (en sık sebep)
2. Status **Active** mi, Draft mı?
3. Sayfayı Ctrl+F5 ile yenile, 1–2 dakika bekle.
4. Kategori sayfası açılmıyorsa **handle** doğru mu (Bölüm 2.3)?

**"Tüm ürünlerde 'Stokta Yok' yazıyor, ama stok takibi bile açık değil."**
Sebep stok değil, **teslimat bölgesi**: Settings → Shipping and delivery
altında Türkiye'nin bir kargo bölgesinde tanımlı olması gerekir. Bölge yoksa
Shopify ürünü "satılamaz" sayar.

**"Ana sayfadaki indirimli ürünler bölümü yok."**
`indirimli-urunler` koleksiyonu boş ya da hiç yok. Koleksiyonu oluştur, indirimli
ürünleri ekle, kanala yayınla.

**"Ürün indirimli görünmüyor."**
İndirim, **Compare-at price** alanına eski fiyatı yazmakla olur. Sadece fiyatı
düşürmek üstü çizili eski fiyatı göstermez.

**"Yorum yazıldı ama sitede yok."**
Normal. `review` kaydının `status` alanını `approved` yapman gerekiyor (4.4).

**"Kayan şeritteki / ana sayfadaki eski yazı hâlâ duruyor."**
O yazı, ilgili metaobject kaydı olmadığında gösterilen yedek metindir. Kendi
kaydını eklediğin anda yedek metin kaybolur.
