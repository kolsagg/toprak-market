# TMO arama çakışması, SEO eksikleri ve Merchant Center URL uyuşmazlığı

- Tarih: 2026-11-26
- Kaynak: müşteri talebi (meta description + JSON-LD, footer TMO notu, Merchant Center'da 55 onaysız ürün)
- Yöntem: üç salt-okunur ajan (kod taraması, canlı site `curl` kontrolü, Google/Shopify doküman araştırması). Kod değişikliği yapılmadı.
- Durum: yalnız teşhis. Uygulama kararı bekliyor.

## Bulgular

### F1. Meta description yok (müşteri haklı, sorun daha geniş)
- Canlı ana sayfa `<head>`: yalnız `charSet`, `viewport`, `google-site-verification`. Description, `og:*`, `twitter:*`, canonical yok.
- Kod: `app/routes/($locale)._index.tsx:37-39` yalnız başlık döndürüyor. `app/root.tsx`'te `meta` export'u yok, yani site geneli varsayılan açıklama da yok.
- 25 route yalnız başlık veriyor (ürün, koleksiyon, blog, yasal sayfalar dahil). Açıklaması olan iki sayfa: `referanslar`, `lechuzaturkiye._index`.
- Ortak SEO yardımcısı yok; `getSeoMeta` hiçbir yerde kullanılmıyor.

### F2. JSON-LD hiç yok (müşteri haklı, sorun daha geniş)
- Repo ve canlı sitede sıfır `application/ld+json`. Organization yok, Product yok, BreadcrumbList yok.
- Ürün sayfasında Product şeması olmaması Merchant Center için ayrıca zayıflık (fiyat/stok doğrulaması yapısal veriden okunur).

### F3. Footer'da şirket bilgisi yok
- `app/components/Footer.tsx` `COMPANY`'yi import etmiyor: adres, telefon, e-posta, ünvan gösterilmiyor. Yalnız bağlantılar + telif satırı.
- Repo ve canlı sitede "TMO" / "Toprak Mahsulleri" hiç geçmiyor.
- `COMPANY.legalName` bir şahıs adı, `tckn`/`taxNo` kişisel kimlik numarası. JSON-LD'ye kimlik numarası konmamalı.

### F4. Ürün sayfasının canonical etiketi bozuk
- `($locale).products.$handle.tsx:42-51` `{rel:'canonical', href:'/products/<handle>'}` döndürüyor. Canlıda `<meta rel="canonical" href="/products/...">` olarak çıkıyor: `<link>` değil ve göreli. Google bunu yok sayar.
- Lechuza sayfaları doğru (mutlak URL).

### F5. Asıl alan adı `www` değil, çıplak alan adı
- `https://www.toprakmarket.com/` → 301 → `https://toprakmarket.com/`. robots.txt ve site haritasındaki bütün URL'ler `https://toprakmarket.com/...`.
- Müşteri Merchant Center'da doğrulanmış adresin `https://www.toprakmarket.com` olduğunu söylüyor. Doğrulanmış adres ile sitenin gerçek adresi arasında zaten fark var.

### F6. Shopify'ın birincil alan adı `checkout.toprakmarket.com`
- `https://wqngeh-tq.myshopify.com/` → 301 → `https://checkout.toprakmarket.com/`.
- `checkout.toprakmarket.com/` 200 dönüyor ve bir Shopify teması render ediyor (yönlendirme yok). Ürün yolları 429 (hız sınırı) yüzünden doğrulanamadı.
- Shopify dokümanı (Hydrogen go-live): Google/Meta satış kanalı feed'leri "online store URL"lerine bağlanmaya devam eder; "third-party feed tool or rules that rewrite product URLs" ile düzeltilmesi istenir. Bu düzen (vitrin ana alan adında, checkout alt alan adında birincil) Shopify'ın belgelediği düzendir.
- Güçlü hipotez: feed'deki `link` değerleri `checkout.toprakmarket.com/products/...`. Feed görülmeden kesin değil.

## Sonuç

- Madde 1 (meta + şema) ve madde 2 (footer) kod işidir, checkout'a etkisi yok.
- Madde 3 (Merchant Center) kod işi değildir. Düzeltme Merchant Center içinde yapılır; alan adı ayarına dokunulmaz.
- Beklenti notu: bu üç adım Google'ın "toprak market" aramasında TMO'yu göstermesini tek başına durdurmaz. Arama özetini ve marka sinyalini düzeltir; sıralama Google'ın kararıdır.

## Merchant Center için seçenekler

- O1. Merchant Center özellik kuralı: `link` içinde `checkout.toprakmarket.com` → doğrulanmış alan adı. Shopify'ın belgelediği yol, geri alınabilir, checkout'a etkisi yok. Önerilen.
- O2. Ek feed ile `link` ezme. Aynı sonuç, bakım yükü var.
- O3. Kanal yerine özel feed. En çok iş, yinelenen ürün riski.
- O4. Doğrulanmış adresi `checkout.`'a çevirmek. Önerilmez.
- O5. Shopify'da birincil alan adını değiştirmek. Önerilmez, checkout'u riske atar.

## Karar öncesi müşteriden istenecekler

1. Onaysız ürünlerden birinin tam hata metni ("Mismatched domains" mı, "Mismatched checkout URL domains" mi).
2. Aynı ürünün feed'deki `link` değeri.
3. Merchant Center'da doğrulanmış adresin tam hali (`www` mi, çıplak mı).

## Doğrulanamayanlar

- `checkout.toprakmarket.com/products/<handle>` ne dönüyor (429).
- Google'ın `www` ile çıplak alan adını uyuşmazlık sayıp saymadığı (ilgili yardım sayfası okunamadı).
- Doküman alıntıları özetleyici üzerinden geldi; birebir metin canlı sayfadan teyit edilmeli.

## Kaynaklar

- https://support.google.com/merchants/answer/12158934
- https://support.google.com/merchants/answer/14994242
- https://shopify.dev/docs/storefronts/hydrogen/deploy/go-live
- https://shopify.dev/docs/storefronts/headless/hydrogen/migrate
