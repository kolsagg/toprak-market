# Yayına Çıkış Kontrol Listesi (toprakmarket.com)

Staging/şifreli deployment'tan gerçek yayına geçerken tek tek işaretle.
Her madde ya **KALDIRILACAK**, ya **DEĞİŞTİRİLECEK**, ya **DOĞRULANACAK**.

---

## 🔴 PROD'DA KALDIRILACAK

### 1. Şifre koruması — `STOREFRONT_PASSWORD`
Yayın öncesi siteyi kapatan Basic Auth kapısı (`server.ts` `passwordGate`).

- Hydrogen kanalı > storefront > Environments > **Production** > Environment
  variables → `STOREFRONT_PASSWORD` **olmamalı**. Varsa sil, yeniden deploy et.
- Lokal `.env`'de kalmışsa sil.
- **Kodda değişiklik gerekmez** — değişken yoksa kapı kendiliğinden devre dışı.
- Doğrula: gizli sekmede `https://toprakmarket.com` şifre sormadan açılmalı.

### 2. Test verileri
- Test siparişlerini iptal/arşivle.
- Test için oluşturulan `review` metaobject entry'lerini sil.
- Test müşteri hesabını sil.

### 3. `.env.bak` ve benzeri yedekler
`.gitignore` yalnızca `.env`'i kapsıyor — `.env.bak` commit'lenebilir ve secret
içerir. Varsa sil.

### 4. Shopify test ödeme
Settings > Payments > **Bogus Gateway / test mode kapalı**, gerçek ödeme
sağlayıcı aktif.

---

## 🟠 PROD'DA DEĞİŞTİRİLECEK

### 5. Şirket bilgileri — `app/lib/company.ts`
Köşeli parantezli **placeholder'lar yasal olarak zorunlu** (Mesafeli Satış
Sözleşmesi, Ön Bilgilendirme). Doldurulmadan yayına çıkma:

- `legalName` — `[Toprak Market Bitki ve Bahçe Ürünleri Ticaret A.Ş.]`
- `address` — `[Mahalle, Cadde No, İlçe / İl]`
- `mersis` — `[MERSİS No]`
- `taxOffice` — `[Vergi Dairesi]`
- `taxNo` — `[Vergi No]`
- `returnAddress` — `[İade adresi]`

Bu dosya tek kaynak; yasal sayfalar ve `/iletisim` buradan okuyor.

### 6. Logo görseli
Marka adı kod genelinde `Toprak Market` olarak değiştirildi (meta başlıkları,
footer telifi, header `alt`/`aria-label`, `company.ts`). **`public/logo.webp`
hâlâ eski logo** — yeni marka logosuyla değiştir (aynı dosya adı, aynı ~56px
yükseklik oranı). Favicon `public/favicon.png` de aynı şekilde.

### 7. Shopify mağaza adı
Settings > General > Store name → `Toprak Market`. Sipariş e-postaları,
checkout başlığı ve `getShopAnalytics` bu adı kullanır; kodla tutarlı olsun.

### 8. Customer Account API URI'leri
Hydrogen kanalı > Customer Account API:
- Callback: `https://toprakmarket.com/account/authorize`
- JavaScript origin: `https://toprakmarket.com`
- Logout: `https://toprakmarket.com`

Staging/tünel URI'lerini yayından sonra listeden temizle.

### 9. Production environment değişkenleri
Hydrogen kanalı > Environments > Production:

| Key | Tip | Not |
|---|---|---|
| `SESSION_SECRET` | secret | yoksa worker boot etmez |
| `PRIVATE_ADMIN_CLIENT_ID` | secret | yorum gönderimi |
| `PRIVATE_ADMIN_CLIENT_SECRET` | secret | yorum gönderimi |
| `STOREFRONT_PASSWORD` | — | **olmamalı** (madde 1) |

---

## 🟡 DOĞRULANACAK

### 10. Metaobject içerikleri gerçekten okunuyor mu
Statik fallback görünüyorsa tanımda **Storefront access = `public_read`** yoktur.
Bir entry'yi değiştirip sitede değişti mi diye bak: marquee (`announcement`),
hero + "Neden Biz?" (`home_section`), SSS (`faq_item`).

### 11. Koleksiyon görselleri
Görseli olmayan koleksiyonda ana sayfa **Unsplash fallback** gösteriyor
(`($locale)._index.tsx` `CATEGORY_IMAGE_RULES`). Hepsine gerçek görsel yükle.
Tümü yüklendiyse `entry.server.tsx` CSP'sindeki `images.unsplash.com` izni
gereksizleşir — kaldırılabilir (opsiyonel temizlik).

### 12. `PUBLIC_STOREFRONT_ID`
Sayısal olmalı ya da hiç olmamalı. UUID ise PerfKit her sayfada
"Invalid storefrontId" loglar.

### 13. Markets
Türkiye market + kargo bölgesi aktif. Eksikse tüm ürünler "Stokta Yok".

### 14. Newsletter formu
Footer formunun backend'i **bağlı değil** (`docs/FOLIA-SETUP.md` #3). Ya bir
sağlayıcıya bağla ya da yayından önce gizle — çalışmayan form kötü izlenim.

### 15. WhatsApp butonu
`folia/WhatsAppButton.tsx` duruyor ama `PageLayout` render etmiyor. Açılacak mı,
karar ver.

### 16. Yorum akışı prod'da
Custom app müşterinin mağazasında kurulu, secret'lar Production environment'ta.
Test: sipariş → fulfil → `/account/orders/<id>` → yorum → admin'de `pending`.

### 17. E2E
`npm run test:e2e` yeşil.

### 18. SEO
`https://toprakmarket.com/robots.txt` ve `/sitemap.xml` doğru domaini veriyor.
Google Search Console'a domaini ekle.

### 19. Repo dokümanları
`CLAUDE.md`'deki "This store uses the Headless channel" notu artık geçersiz
(Hydrogen kanalına geçildi). `.env.example`'daki `SHOP_ID` açıklaması da öyle.
