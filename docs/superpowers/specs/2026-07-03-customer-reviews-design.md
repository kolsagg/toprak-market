# Müşteri yorum gönderimi (Siparişlerim üzerinden) — tasarım

Tarih: 2026-07-03 · Durum: onaylandı (kullanıcı, bu oturum)

## Amaç

Ürünü satın almış ve teslim almış müşterinin, hesabındaki sipariş detayından ürün için yorum bırakabilmesi. Yorum `review` metaobject'ine `pending` olarak yazılır; mağaza sahibi admin'de `approved` yapınca PDP'de (mevcut okuma katmanıyla) yayınlanır.

## Kararlar (kullanıcı onaylı)

- Giriş noktası **PDP değil, `/account/orders/:id`**: müşteri sipariş no / e-posta girmez — kimlik Customer Account API login'inden gelir ("müşteriyi yorma" ilkesi).
- "Değerlendir" butonu yalnız **teslim edilmiş** siparişin ürün satırlarında görünür; sunucu aynı koşulları **yeniden** doğrular (UI'a güven yok).
- Moderasyon: her gönderim `status: "pending"`; yayın karar admin'de (`approved`). Mevcut `getReviews` yalnız `approved` gösteriyor — değişiklik gerekmez.
- Doğrulama zinciri sunucuda: login → sipariş müşterinin kendi Customer Account token'ıyla çekilir (başkasının siparişi teknik olarak erişilemez) → line item'da ürün eşleşmesi → teslim durumu → ancak o zaman Admin API `metaobjectCreate`.
- Admin API scope **yalnız `write_metaobjects`** (sipariş verisi Customer Account API'den geldiği için `read_orders` gerekmez).
- KVKK: sipariş no / e-posta metaobject'e **yazılmaz**; formda "adımın yorumla birlikte yayınlanmasını kabul ediyorum" onay kutusu + gizlilik politikası linki.
- Uçtan uca test bu oturumda **tunnel** üzerinden (ngrok sabit domain) — `/account` OAuth callback'i public domain ister.

## 1. Shopify tarafı kurulum (mağaza sahibi checklist'i)

1. **Custom app (Dev Dashboard üzerinden)**: Admin'deki eski "Uygulama geliştir" yolu 1 Ocak 2026'da yeni oluşturmaya kapandı (admin'deki uyarı bu). Yerine **dev.shopify.com (Dev Dashboard)** → mağaza hesabınla giriş → yeni uygulama (`folia-reviews`, custom/tek mağaza dağıtımı) → Admin API scope **yalnız `write_metaobjects`** → `e-merchant-elfo` mağazasına yükle → uygulamanın **Settings** sekmesinden **Client ID** ve **Client secret**'ı kopyala (Dev Dashboard app'leri statik bir `shpat_...` Admin token göstermez). (Mevcut Headless app'e dokunulmaz — o Storefront/Customer Account API için kalır; Admin API kimlik bilgisi vermez.) Kesin tık-yolu implementation sırasında birlikte yürünecek.
2. **`.env`'e elle ekle** (hook nedeniyle araçla yazılamaz; dev server restart gerekir): `PRIVATE_ADMIN_CLIENT_ID="..."` ve `PRIVATE_ADMIN_CLIENT_SECRET="..."`. İleride Oxygen deploy'da aynı isimlerle secret olarak eklenecek. Kod bu client id/secret'ı OAuth **client credentials grant** ile değiştirip 24 saatlik bir Admin API token'ı kendisi üretir ve süresi dolmadan (5 dk önce) yeniler — statik bir `shpat_...` token Dev Dashboard'da yoktur. Client id/secret yalnız sunucuda kullanılır, tarayıcıya asla gitmez.
3. **Tunnel + Customer Account callback**: ngrok hesabı + ücretsiz **sabit** domain (quick-tunnel URL'i her açılışta değişir, callback kaydını bozar). Headless app → Customer Account API ayarlarına tunnel domain'iyle callback/JavaScript origin/logout URI kayıtları (tam URI listesi implementation planında).
4. **Test verisi**: test ürününü (`multi-resim-test-urun`) içeren gerçek bir sipariş + admin'de fulfillment oluşturup **teslim edildi** işaretle.
5. **Moderasyon akışı**: İçerik → Metaobjects → review → pending kaydı aç → `status` alanını `approved` yap.

## 2. Veri akışı

```
/account/orders/:id  (teslim edilmiş satırda "Değerlendir")
  → form (fetcher.Form, aynı route'un action'ına POST)
  → action: girdi doğrulama (rating 1–5, yorum, ad, onay kutusu, honeypot)
  → customerAccount.isLoggedIn kontrolü
  → CUSTOMER_ORDER_QUERY (müşterinin kendi token'ı) → sipariş + line item'lar + fulfillment
  → line item'da productId eşleşmesi + teslim koşulu
  → Admin API metaobjectCreate (type: "review", fields: rating/title/body/author_name/status=pending/product=gid)
  → başarı: "Yorumun alındı 🌱 Onaydan sonra yayınlanacak" (satırın formu kapanır, buton "Gönderildi"ye döner)
```

- Teslim koşulunun kesin alanı (Customer Account API `Fulfillment.status` vb.) implementation planında canlı şemaya karşı (`npm run codegen`) doğrulanır; anlamsal gereksinim: **kargo teslim edilmiş olmalı**.
- `CUSTOMER_ORDER_QUERY` line item fragment'ına `productId` eklenir (metaobject product referansı için; şu an fragment'ta yok).

## 3. Bileşenler

| Birim | Sorumluluk |
|---|---|
| `app/lib/admin.ts` | Minimal Admin API GraphQL helper: `adminMutate(env, mutation, variables)`. `PRIVATE_ADMIN_API_TOKEN` / `PUBLIC_STORE_DOMAIN` env'den; token yoksa açıklayıcı hata fırlatır. Context'e eklenmez (tek tüketici — YAGNI). **Admin mutation string'i bilerek `#graphql` etiketi TAŞIMAZ**: etiketli string'leri codegen Storefront şemasına karşı doğrular ve `metaobjectCreate` o şemada olmadığı için build kırılır. |
| `app/components/folia/ReviewForm.tsx` | Satır altında açılan form: yıldız seçici (1–5, buton grubu, zorunlu), başlık (opsiyonel), yorum (zorunlu, textarea), yayınlanacak ad (müşteri profil adıyla ön-dolu, düzenlenebilir, zorunlu), onay kutusu (gizlilik linkli, zorunlu), honeypot (gizli alan). fetcher state'e göre gönderim/başarı/hata durumları. |
| `($locale).account.orders.$id.tsx` | Loader'a teslim-durumu + productId verisi; her teslim edilmiş satıra "Değerlendir" toggle; route'a `action` (doğrulama zinciri + metaobjectCreate). |
| PDP (`($locale).products.$handle.tsx`) | Değerlendirmeler bölümüne tek satır link: "Bu ürünü satın aldıysan siparişlerinden değerlendirebilirsin →" (`/account/orders`). |

## 4. Hata durumları (TR, alan/aksiyon bazlı)

- Eksik/geçersiz alan → alan altında mesaj (rating seçilmedi, yorum boş, onay yok).
- Login yok → action `401` yerine login'e yönlendirme (Hydrogen `customerAccount` standard akışı).
- Sipariş bulunamadı / üründe eşleşme yok → "Bu siparişte bu ürün bulunamadı."
- Teslim edilmemiş → "Siparişin henüz teslim edilmedi — teslimattan sonra değerlendirebilirsin."
- Admin API hatası (token eksik/yanlış, ağ) → genel "Yorum gönderilemedi, daha sonra tekrar dene." + sunucu log'u. Honeypot doluysa sessizce başarı görünümü (bot'a sinyal verilmez).

## 5. Güvenlik / KVKK

- `PRIVATE_ADMIN_API_TOKEN` yalnız `context.env` üzerinden action'da; hiçbir loader/client bundle'a sızmaz.
- Yorum metaobject'i kişisel veri olarak yalnız müşterinin **kendi yazdığı yayın adını** içerir; e-posta/sipariş bilgisi yazılmaz.
- Kimlik + satın alma + teslim kontrolü sunucuda; UI görünürlüğü (buton) yalnız kolaylık.
- Aynı ürün için tekrar gönderim v1'de engellenmez (moderasyonda elenir) — bilinçli kapsam dışı.

## 6. Test / doğrulama

1. `npm run codegen` (customer-account fragment değişikliği + admin mutation tipi elle değil: admin şeması codegen kapsamında değil — mutation string'i planda Admin API dokümanına/canlı çağrıya karşı doğrulanır) → `typecheck` → `lint`.
2. E2e (login gerektirmeyen): PDP Değerlendirmeler bölümünde siparişler linki görünür; `/account` yönlendirmesi login'e gider (mevcut davranış bozulmamış).
3. **Manuel uçtan uca (bu oturum, tunnel ile)**: login → sipariş detayı → teslim edilmiş satırda buton → gönder → admin'de pending kaydı → `approved` yap → PDP'de yorum + yıldız ortalaması güncellenir.

## Kapsam dışı (bilinçli)

- Teslimat sonrası otomatik "yorum bırak" maili (B yaklaşımı — bu altyapı üstüne sonra eklenebilir).
- "Doğrulanmış alıcı" rozeti (bu akışta her yorum doğrulanmış).
- Tekrar-yorum engeli, yorum düzenleme/silme, fotoğraflı yorum.
