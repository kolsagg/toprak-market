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
- Judge.me panelinde test yorumlarını sil.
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
✅ Tüm alanlar dolu (2026-08-26): şahıs şirketi — `legalName`, `address`,
`tckn` (MERSİS yerine), `taxOffice`, `taxNo`, `email`, `phone`,
`deliveryWindow`. Bu dosya tek kaynak; yasal sayfalar ve
`/iletisim` buradan okuyor.

### 6. Logo görseli
Marka adı kod genelinde `Toprak Market` olarak değiştirildi (meta başlıkları,
footer telifi, header `alt`/`aria-label`, `company.ts`). ✅ `public/logo.webp` ve
`public/favicon.png` yeni markayla değiştirildi (2026-09-03).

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
| `JUDGEME_SHOP_DOMAIN` | public | Judge.me yorum listesi (sunucu tarafı) |
| `JUDGEME_PRIVATE_API_TOKEN` | secret | Judge.me özel token; yalnız Oxygen Production env'inde, asla `PUBLIC_` değil |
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
✅ Footer'daki backend'siz form kaldırıldı (2026-09-03). Bülten istenirse
`Footer.tsx`'e bir sağlayıcıya bağlı olarak geri eklenir.

### 15. WhatsApp butonu
`folia/WhatsAppButton.tsx` duruyor ama `PageLayout` render etmiyor. Açılacak mı,
karar ver.

### 16. Yorum akışı prod'da
`JUDGEME_*` değişkenleri Production environment'ta. Test: Judge.me'li bir
ürünün sayfasında yıldız satırı + yorum listesi görünüyor mu (örn.
`/lechuzaturkiye/urun/lechuza-mini-deltini`); sayfa kaynağında e-posta/token yok.

### 17. E2E
`npm run test:e2e` yeşil.

### 18. SEO
`https://toprakmarket.com/robots.txt` ve `/sitemap.xml` doğru domaini veriyor.
Google Search Console'a domaini ekle.

### 19. Repo dokümanları
`CLAUDE.md` ve `.env.example` Hydrogen kanalına göre güncellendi — bu madde
kapandı. Yeni bir kanal/ortam değişikliğinde ikisini birlikte gözden geçir.
