# Judge.me + Hydrogen entegrasyonu: araştırma

- Tarih: 2026-12-06
- Kaynak: müşterinin gönderdiği AI kaynaklı not, npm registry, Judge.me yardım merkezi, repo taraması
- Durum: karar bekliyor (Emre + müşteri)

## Sorun

Judge.me kurulumundaki "Mağazanızda Judge.me'yi etkinleştirin" adımı tema app embed'ini arıyor. Site headless (Hydrogen) olduğu için tema yok; adım asla yeşile dönmez. Atlanabilir; uygulama Shopify tarafında kurulu kalır.

## Mevcut durum (repo)

Sitede zaten kendi yorum sistemimiz var:

- Kayıt: `review` metaobject'i (`rating`, `title`, `body`, `author_name`, `status`, `product`), okuma `app/lib/reviews.ts:60` `getReviews()` (Storefront API, ilk 100 kayıt, JS'te ürün filtresi).
- Yazma: yalnız giriş yapmış ve siparişi teslim edilmiş müşteri, `account.orders.$id.tsx` içindeki `ReviewForm` -> `createPendingReview` (`app/lib/admin.ts:68`, Admin API, `PRIVATE_ADMIN_CLIENT_ID/SECRET`). `status: pending`; merchant panelden `approved` yapar.
- Gösterim: PDP yıldız satırı (`ProductRatingRow`) + `#reviews` bölümü. ProductCard'da yıldız yok. `aggregateRating`/`Review` JSON-LD yok.
- Eksikler: otomatik yorum isteme maili, Google yıldızları (rich snippet), kartlarda yıldız, fotoğraflı yorum.
- Sürümler: `@shopify/hydrogen` 2026.4.3, `react-router` 7.16.0.

## Notun iddiaları: doğrulama

| İddia | Sonuç |
|---|---|
| `@judgeme/shopify-hydrogen-2` paketi | Yanlış: npm'de yok (404). Tek paket `@judgeme/shopify-hydrogen`; v2.0.0 Hydrogen 2 içindir. |
| Paket güncel | Hayır: son sürüm 2.0.0, 2023-08-01. Remix dönemine ait, React Router 7 desteği belgelenmemiş, GitHub reposu bağlı değil. |
| Env değişkenleri (SHOP_DOMAIN, PUBLIC_TOKEN, CDN_HOST) | Doğru (README). |
| `defer` içinde `judgeme` ayarı | Remix için doğru; React Router 7'de `defer` yok, düz dönüş gerekir. |
| `useJudgeme(data.judgeme)` | Doğru (README). |
| 8 widget'ın hepsi ürün ID'si alır | Kısmen yanlış: yalnız ReviewWidget, PreviewBadge, VerifiedBadge ID alır; diğerleri mağaza genelidir. |
| Bilinen sorunlar (yanıp sönme, çift render) | Doğru (README). |
| CSP: `cdn.judge.me` | Doğru; `judge.me`, `api.judge.me` muhtemelen gerekir (doğrulanmadı). |

Ek bulgular:

- Paket "platform-independent widgets" ister: bu, ücretli Awesome planı gerektirir (aylık 15 USD, 15 gün deneme).
- Forever Free plan: sınırsız yorum isteme maili, fotoğraf/video yorum. Ücretsiz.
- Judge.me yorum puanını Shopify'ın standart `reviews.rating` / `reviews.rating_count` metafield'larına yazar; definition'da Storefronts erişimi açılırsa Storefront API ile okunur. Headless mağazada senkronun çalıştığı doğrulanmadı.
- API: `GET https://api.judge.me/api/v1/reviews` (public token okuma, private token sunucuda). API ile oluşturulan yorumlar "verified" olamaz.
- Doğrulanamadı: onboarding adımını atlamanın yorum maillerini etkileyip etkilemediği.

## Seçenekler

1. Judge.me resmi paketi: hızlı görünür ama 3 yıllık, React Router 7'de test edilmemiş, Awesome planı ister, yanıp sönme sorunu var. Önerilmez.
2. Judge.me + kendi çizimimiz (önerilen): Judge.me Free ile mail davetleri ve yorum toplama Judge.me'de; sitede yorumları sunucu tarafında API/metafield'dan okuyup mevcut `RatingStars` ve `#reviews` tasarımıyla gösteririz, JSON-LD ekleriz. Script yok, CSP değişikliği minimum, yanıp sönme yok.
3. Judge.me hiç kullanmamak: mevcut sistem kalır; eksik olan otomatik maili ve JSON-LD'yi biz ekleriz (Shopify Flow veya kendi mail). Ucuz ama mail tarafı bizim işimiz olur.
4. Başka uygulama (Okendo, Yotpo, Loox, Stamped, Junip): hepsi yine kod ister ve daha pahalı; bu ölçekte gerek yok.

## Açık sorular

- Mevcut `review` metaobject'lerindeki yorumlar Judge.me'ye taşınacak mı (CSV import), yoksa iki kaynak birlikte mi gösterilecek?
- Hesaptaki "yorum yaz" formu kalacak mı, yoksa yorumlar yalnız Judge.me mailinden mi gelecek?
- Judge.me yanıtlarının Türkçe çevirisi/mail şablonları müşteri panelinde ayarlanacak.

## Karar ve sonuç (2026-12-06)

- Karar: Seçenek 2 benimsendi (tamamen Judge.me, kendi çizimimiz). Resmi npm paketi reddedildi (eski, Awesome planı ister, yanıp sönme).
- Token testi: private token Free planda `/reviews` ve `/products/-1?external_id=` uçlarını okuyor; public token `/reviews`'ta 403 veriyor. Kayıtsız ürün için ürün araması 404 döner.
- Metafield senkronu headless mağazada çalışıyor: `reviews.rating` / `reviews.rating_count` Storefront API'den okunuyor.
- Eski `review` metaobject sayısı 0 olduğundan taşıma gerekmedi.
- Uygulama: `app/lib/judgeme.ts` (sunucu tarafı, 2,5 sn zaman aşımı, önbellek, yorumcu adı "Ad S." biçiminde), `ProductReviews.tsx` (iki ürün sayfası + Product JSON-LD). Eski form ve Admin API yazımı silindi.
- Açık: ürün kartlarında yıldız (ikinci aşama), 100'den fazla yorum için sayfalama, `judgeme-public-images.imgix.net` CSP ihtiyacı doğrulanmadı.
