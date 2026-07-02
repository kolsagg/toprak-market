# Statik Sayfalar + Blog Düzenlemesi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Footer'da linklenen 5 yasal sayfa + tasarımlı Hakkımızda sayfasını repo içeriğiyle yayına almak, 3 blog rotasını Folia tasarımına çekmek, kullanılmayan policies/pages rotalarını silmek, arama sonucundaki kırık blog URL'ini düzeltmek.

**Architecture:** Statik içerikli custom route'lar (loader yok) + ortak `LegalPage` layout bileşeni + tek `COMPANY` sabiti. Blog rotalarında mevcut loader/pagination iskeleti korunur, query alanları değişir (codegen zorunlu). Spec: `docs/superpowers/specs/2026-07-02-static-pages-blog-design.md`.

**Tech Stack:** Hydrogen + React Router 7 (flat routes), Tailwind v4 (`folia-*` token'ları), Shopify Storefront API (`#graphql` literalleri + codegen), Playwright e2e.

## Global Constraints

- Route `+types` importları tam flat dosya adıyla: `./+types/($locale).kargo-ve-iade` gibi (CLAUDE.md gotcha).
- GraphQL değişikliğinden sonra `npm run codegen` çalıştırılır (şema doğrulaması); `storefrontapi.generated.d.ts` yeniden üretilir, elle düzenlenmez. Bu dosyada **önceden mevcut drift var** — codegen sonrası commit'lere dahil et.
- Query/fragment adları proje genelinde benzersiz olmalı (codegen kuralı).
- Tüm müşteri kopyası Türkçe; tipografi `font-display` (başlık) / `font-sans` (gövde); renkler `folia-ink`, `folia-mist`, `folia-teal`, `folia-teal-dark`, `folia-terracotta`.
- `reset.css`/`app.css`'e yeni element kuralı EKLENMEZ (eklenirse `@layer base` içine — CLAUDE.md gotcha). Bu planda global CSS değişikliği yok.
- E2E katalog-agnostik: ürün/yazı handle'ı hardcode edilmez; hydration beklenir; consent `addInitScript` ile bastırılır.
- Commit'ler feature branch'te: `feat/static-pages-blog` (Task 1'de açılır). Commit mesaj sonu: `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- Dev server `:3000`'de çalışıyor olmalı (e2e reuse eder): `npm run dev`.

## File Map

| Dosya | İş |
|---|---|
| `app/lib/company.ts` | Create — satıcı bilgileri sabiti |
| `app/components/folia/LegalPage.tsx` | Create — yasal sayfa layout'u |
| `app/routes/($locale).mesafeli-satis-sozlesmesi.tsx` | Create |
| `app/routes/($locale).kullanim-sartlari.tsx` | Create |
| `app/routes/($locale).gizlilik-politikasi.tsx` | Create |
| `app/routes/($locale).kargo-ve-iade.tsx` | Create |
| `app/routes/($locale).cerez-politikasi.tsx` | Create |
| `app/routes/($locale).hakkimizda.tsx` | Create — tasarımlı marka sayfası |
| `e2e/pages.spec.ts` | Create — smoke testler |
| `app/components/Footer.tsx` | Modify — link array'leri (satır 15–28) |
| `app/components/Header.tsx` | Modify — mobil nav linki (satır 157) |
| `app/components/PageLayout.tsx` | Modify — AboutAside linki (satır 267) |
| `app/components/folia/CookieConsent.tsx` | Modify — çerez politikası linki (satır 90) |
| `app/routes/[robots.txt].tsx` | Modify — `Disallow: /policies/` satırı silinir (satır 73) |
| `app/routes/($locale).policies.$handle.tsx` | Delete |
| `app/routes/($locale).policies._index.tsx` | Delete |
| `app/routes/($locale).pages.$handle.tsx` | Delete |
| `app/routes/($locale).blogs._index.tsx` | Modify — dergi landing (yeniden yazım) |
| `app/routes/($locale).blogs.$blogHandle._index.tsx` | Modify — excerpt, `contentHtml` kaldır |
| `app/routes/($locale).blogs.$blogHandle.$articleHandle.tsx` | Modify — geri linki, ilgili yazılar |
| `app/routes/($locale).search.tsx` | Modify — `SearchArticle` fragment'ına `blog { handle }` |
| `app/components/SearchResults.tsx` | Modify — article URL fix (satır 53) |

Bilinen kabul edilmiş trade-off: aramadaki Shopify PAGE sonuçları (`/pages/…` linkleri) kodda kalır; admin'de sayfa olmadığı için pratikte hiç render edilmez. Route silindiği için ileride admin'e sayfa eklenirse 404 olur — bilinçli, spec "kapsam dışı" notuna uygun.

---

### Task 1: Temel — `COMPANY` sabiti + `LegalPage` bileşeni

**Files:**
- Create: `app/lib/company.ts`
- Create: `app/components/folia/LegalPage.tsx`

**Interfaces:**
- Produces: `COMPANY` sabiti (aşağıdaki alanlar); `LegalPage({title, updatedAt, children})` ve `LegalSection({title, children})` bileşenleri. Sonraki tüm yasal sayfa task'ları bunları import eder: `import {COMPANY} from '~/lib/company';` ve `import {LegalPage, LegalSection} from '~/components/folia/LegalPage';`

- [ ] **Step 1: Branch aç**

```bash
git checkout -b feat/static-pages-blog
```

- [ ] **Step 2: `app/lib/company.ts` yaz**

```ts
/**
 * Satıcı/şirket bilgileri — tüm yasal sayfalar buradan okur.
 * Köşeli parantezli değerler placeholder'dır; gerçek bilgiler girilene
 * kadar tek yerden güncellenir. (Yayın öncesi doldurulması zorunlu.)
 */
export const COMPANY = {
  brand: 'Folia',
  legalName: '[Folia Bitki ve Bahçe Ürünleri Ticaret A.Ş.]',
  address: '[Mahalle, Cadde No, İlçe / İl]',
  email: '[destek@folia.com.tr]',
  phone: '[+90 850 000 00 00]',
  mersis: '[MERSİS No]',
  taxOffice: '[Vergi Dairesi]',
  taxNo: '[Vergi No]',
  returnAddress: '[İade adresi — anlaşmalı kargo ile]',
  website: 'folia.com.tr',
  freeShippingThreshold: '₺2.500',
  deliveryWindow: '1–3 iş günü',
  withdrawalDays: 14,
} as const;
```

- [ ] **Step 3: `app/components/folia/LegalPage.tsx` yaz**

```tsx
import type {ReactNode} from 'react';

/**
 * Yasal sayfaların ortak düzeni: başlık + son güncelleme tarihi + bölümler.
 * İçerik JSX olarak gelir; prose stilleri LegalSection içinde.
 */
export function LegalPage({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <header className="mb-10">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          {title}
        </h1>
        <p className="mt-2 font-sans text-[13px] text-folia-mist">
          Son güncelleme: {updatedAt}
        </p>
      </header>
      <div className="font-sans text-[15px] leading-relaxed text-folia-ink">
        {children}
      </div>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-display text-[22px] font-semibold">{title}</h2>
      <div className="space-y-4 [&_a]:text-folia-teal [&_a]:underline [&_li]:mb-1 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: PASS (0 error).

- [ ] **Step 5: Commit**

```bash
git add app/lib/company.ts app/components/folia/LegalPage.tsx
git commit -m "feat(legal): COMPANY constant + LegalPage layout component"
```

---

### Task 2: 5 yasal sayfa rotası (TDD: önce e2e smoke)

**Files:**
- Create: `e2e/pages.spec.ts`
- Create: `app/routes/($locale).mesafeli-satis-sozlesmesi.tsx`
- Create: `app/routes/($locale).kullanim-sartlari.tsx`
- Create: `app/routes/($locale).gizlilik-politikasi.tsx`
- Create: `app/routes/($locale).kargo-ve-iade.tsx`
- Create: `app/routes/($locale).cerez-politikasi.tsx`

**Interfaces:**
- Consumes: Task 1'den `COMPANY`, `LegalPage`, `LegalSection`.
- Produces: 5 route (`/mesafeli-satis-sozlesmesi`, `/kullanim-sartlari`, `/gizlilik-politikasi`, `/kargo-ve-iade`, `/cerez-politikasi`). Task 4 footer linkleri bu path'lere işaret edecek. `/hakkimizda` testi de bu spec dosyasına eklenir ama rota Task 3'te gelir.

- [ ] **Step 1: Failing e2e testi yaz — `e2e/pages.spec.ts`**

```ts
import {test, expect} from '@playwright/test';

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

// Statik yasal + kurumsal sayfalar: 200 dönmeli ve h1 render etmeli.
const STATIC_PAGES = [
  '/mesafeli-satis-sozlesmesi',
  '/kullanim-sartlari',
  '/gizlilik-politikasi',
  '/kargo-ve-iade',
  '/cerez-politikasi',
  '/hakkimizda',
];

test.describe('Statik sayfalar', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  for (const path of STATIC_PAGES) {
    test(`${path} renders`, async ({page}) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }
});
```

- [ ] **Step 2: Testin fail ettiğini doğrula**

Run: `npx playwright test e2e/pages.spec.ts`
Expected: 12 test (desktop+mobile × 6) FAIL — status 404 (rotalar yok).

- [ ] **Step 3: `($locale).mesafeli-satis-sozlesmesi.tsx` yaz**

```tsx
import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Folia | Mesafeli Satış Sözleşmesi'}];

export default function MesafeliSatisSozlesmesi() {
  return (
    <LegalPage title="Mesafeli Satış Sözleşmesi" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Taraflar">
        <p>
          İşbu Mesafeli Satış Sözleşmesi ("Sözleşme"); bir tarafta{' '}
          {COMPANY.legalName} ("Satıcı") ile diğer tarafta {COMPANY.website}{' '}
          sitesi üzerinden sipariş veren müşteri ("Alıcı") arasında, 6502
          sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler
          Yönetmeliği hükümlerine uygun olarak elektronik ortamda kurulmuştur.
        </p>
        <ul>
          <li>Satıcı unvanı: {COMPANY.legalName}</li>
          <li>Adres: {COMPANY.address}</li>
          <li>MERSİS: {COMPANY.mersis}</li>
          <li>E-posta: {COMPANY.email}</li>
          <li>Telefon: {COMPANY.phone}</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Konu">
        <p>
          Sözleşmenin konusu, Alıcı'nın Satıcı'ya ait internet sitesinden
          elektronik ortamda siparişini verdiği, sipariş özetinde nitelikleri
          ve satış fiyatı belirtilen ürünlerin satışı ve teslimi ile ilgili
          tarafların hak ve yükümlülüklerinin belirlenmesidir.
        </p>
      </LegalSection>
      <LegalSection title="3. Ürün, Fiyat ve Teslimat">
        <p>
          Ürünlerin cinsi, adedi ve vergiler dâhil satış fiyatı sipariş
          özetinde ve Alıcı'ya iletilen sipariş onayı e-postasında yer alır.
          Siparişler ödemenin onaylanmasını takiben {COMPANY.deliveryWindow}{' '}
          içinde kargoya verilir; teslimat süresi her hâlükârda 30 günü aşamaz.
          {' '}{COMPANY.freeShippingThreshold} ve üzeri siparişlerde kargo
          ücretsizdir; altındaki siparişlerde kargo bedeli ödeme adımında
          gösterilir.
        </p>
        <p>
          Canlı bitkiler taşıma sırasında zarar görmeyecek şekilde özel
          ambalajla gönderilir. Teslim anında hasarlı olduğu tespit edilen
          paketler için kargo görevlisine tutanak tutturulmalı ve{' '}
          {COMPANY.email} adresine bildirilmelidir.
        </p>
      </LegalSection>
      <LegalSection title="4. Cayma Hakkı">
        <p>
          Alıcı, ürünün kendisine tesliminden itibaren{' '}
          {COMPANY.withdrawalDays} gün içinde hiçbir gerekçe göstermeksizin
          cayma hakkını kullanabilir. Cayma bildirimi {COMPANY.email} adresine
          yazılı olarak iletilir. Cayma hakkının kullanılması hâlinde ürün, iade
          talimatlarına uygun şekilde {COMPANY.returnAddress} adresine
          gönderilir; ödemeler bildirimin ulaşmasından itibaren 14 gün içinde
          iade edilir. Detaylı süreç için{' '}
          <Link to="/kargo-ve-iade">Kargo ve İade</Link> sayfasına bakınız.
        </p>
      </LegalSection>
      <LegalSection title="5. Cayma Hakkının İstisnaları">
        <p>
          Mesafeli Sözleşmeler Yönetmeliği m.15 uyarınca; çabuk bozulabilen
          veya son kullanma tarihi geçebilecek mallar ile Alıcı'nın istekleri
          doğrultusunda hazırlanan kişiye özel ürünlerde cayma hakkı
          kullanılamaz. Kesme çiçek ve raf ömrü kısa canlı ürünler bu kapsamda
          değerlendirilir; saksılı bitkilerde sağlıklı teslim edilen ürünün
          bakım hatasından kaynaklanan bozulmalar iade kapsamı dışındadır.
        </p>
      </LegalSection>
      <LegalSection title="6. Uyuşmazlık">
        <p>
          İşbu Sözleşme'den doğan uyuşmazlıklarda, Ticaret Bakanlığı'nca ilan
          edilen parasal sınırlar dâhilinde Alıcı'nın yerleşim yerindeki
          Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.
        </p>
      </LegalSection>
      <LegalSection title="7. Yürürlük">
        <p>
          Alıcı, sipariş onayı öncesinde işbu Sözleşme'nin tüm koşullarını
          okuduğunu ve kabul ettiğini beyan eder. Sözleşme, sipariş tarihinde
          yürürlüğe girer.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
```

- [ ] **Step 4: `($locale).kullanim-sartlari.tsx` yaz**

```tsx
import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Folia | Kullanım Şartları'}];

export default function KullanimSartlari() {
  return (
    <LegalPage title="Kullanım Şartları" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Genel">
        <p>
          Bu internet sitesi {COMPANY.legalName} tarafından işletilmektedir.
          Siteyi ziyaret ederek veya alışveriş yaparak aşağıdaki koşulları
          kabul etmiş sayılırsınız.
        </p>
      </LegalSection>
      <LegalSection title="2. Fikri Mülkiyet">
        <p>
          Sitedeki tüm içerik (metin, görsel, logo, tasarım) {COMPANY.brand}
          'ya aittir veya lisanslıdır; izinsiz kopyalanamaz, çoğaltılamaz ve
          ticari amaçla kullanılamaz.
        </p>
      </LegalSection>
      <LegalSection title="3. Kullanım Kuralları">
        <ul>
          <li>Site yalnızca hukuka uygun amaçlarla kullanılabilir.</li>
          <li>
            Sitenin işleyişini bozacak müdahaleler (zararlı yazılım, aşırı
            otomatik istek vb.) yasaktır.
          </li>
          <li>
            Hesap bilgilerinin gizliliğinden kullanıcı sorumludur.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="4. Fiyat ve Stok">
        <p>
          Ürün fiyatları ve stok durumu önceden bildirilmeksizin
          değiştirilebilir. Açık maddi hatalardan (örn. sıfır fiyat)
          kaynaklanan siparişler iptal edilebilir; tahsil edilen tutar iade
          edilir.
        </p>
      </LegalSection>
      <LegalSection title="5. Sorumluluk Sınırı">
        <p>
          {COMPANY.brand}, sitenin kesintisiz veya hatasız çalışacağını taahhüt
          etmez. Bakım rehberlerindeki bilgiler genel niteliktedir; bitkinin
          bulunduğu ortama göre sonuçlar değişebilir.
        </p>
      </LegalSection>
      <LegalSection title="6. Değişiklikler ve İletişim">
        <p>
          {COMPANY.brand} bu şartları güncelleyebilir; güncel sürüm bu sayfada
          yayımlanır. Sorularınız için{' '}
          <Link to="/iletisim">iletişim sayfasını</Link> kullanabilir veya{' '}
          {COMPANY.email} adresine yazabilirsiniz.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
```

- [ ] **Step 5: `($locale).gizlilik-politikasi.tsx` yaz**

```tsx
import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Folia | Gizlilik Politikası'}];

export default function GizlilikPolitikasi() {
  return (
    <LegalPage title="Gizlilik Politikası" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Veri Sorumlusu">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca
          kişisel verileriniz, veri sorumlusu sıfatıyla {COMPANY.legalName}
          {' '}({COMPANY.address}) tarafından aşağıda açıklanan kapsamda
          işlenmektedir.
        </p>
      </LegalSection>
      <LegalSection title="2. İşlenen Kişisel Veriler">
        <ul>
          <li>Kimlik ve iletişim: ad-soyad, e-posta, telefon, adres.</li>
          <li>
            İşlem güvenliği ve sipariş: sipariş geçmişi, fatura ve teslimat
            bilgileri, IP adresi.
          </li>
          <li>
            Pazarlama (açık rızaya bağlı): e-bülten tercihi, kampanya
            etkileşimleri.
          </li>
          <li>
            Çerez verileri: detay için{' '}
            <Link to="/cerez-politikasi">Çerez Politikası</Link>.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="3. İşleme Amaçları ve Hukuki Sebepler">
        <p>
          Verileriniz; siparişin kurulması ve ifası (KVKK m.5/2-c),
          yasal yükümlülüklerin yerine getirilmesi (m.5/2-ç), meşru menfaat
          kapsamında site güvenliği ve hizmet iyileştirme (m.5/2-f) ve açık
          rızanıza bağlı pazarlama iletişimi (m.5/1) amaçlarıyla işlenir.
        </p>
      </LegalSection>
      <LegalSection title="4. Aktarım">
        <p>
          Veriler; teslimat için kargo firmalarına, ödeme için ödeme
          kuruluşlarına, altyapı hizmeti için Shopify Inc.'e (yurt dışı
          aktarım, KVKK m.9 kapsamında) ve yasal zorunluluk hâlinde yetkili
          kurumlara aktarılabilir.
        </p>
      </LegalSection>
      <LegalSection title="5. Saklama Süresi">
        <p>
          Veriler, ilgili mevzuatta öngörülen süreler (örn. 6563 sayılı kanun
          ve vergi mevzuatı) boyunca; süre öngörülmeyen hâllerde işleme
          amacının gerektirdiği süre kadar saklanır ve sonrasında silinir,
          yok edilir veya anonim hâle getirilir.
        </p>
      </LegalSection>
      <LegalSection title="6. Haklarınız (KVKK m.11)">
        <p>
          Verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya
          silinmesini isteme, aktarıldığı üçüncü kişileri bilme, otomatik
          sistemlerce analiz sonucuna itiraz etme ve zararın giderilmesini
          talep etme haklarına sahipsiniz. Başvurularınızı {COMPANY.email}{' '}
          adresine veya {COMPANY.address} adresine yazılı olarak
          iletebilirsiniz; başvurular en geç 30 gün içinde yanıtlanır.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
```

- [ ] **Step 6: `($locale).kargo-ve-iade.tsx` yaz**

```tsx
import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Folia | Kargo ve İade'}];

export default function KargoVeIade() {
  return (
    <LegalPage title="Kargo ve İade" updatedAt="2 Temmuz 2026">
      <LegalSection title="Teslimat">
        <p>
          Siparişler ödemenin onaylanmasını takiben {COMPANY.deliveryWindow}{' '}
          içinde kargoya verilir. Türkiye genelinde teslimat yapıyoruz. Canlı
          bitkiler, taşıma sırasında zarar görmemesi için özel tasarlanmış
          kutularda gönderilir.
        </p>
      </LegalSection>
      <LegalSection title="Kargo Ücreti">
        <p>
          {COMPANY.freeShippingThreshold} ve üzeri siparişlerde kargo
          ücretsizdir. Bu tutarın altındaki siparişlerde kargo bedeli ödeme
          adımında ayrıca gösterilir.
        </p>
      </LegalSection>
      <LegalSection title="Hasarlı Teslimat">
        <p>
          Paketiniz hasarlı ulaştıysa teslim anında kargo görevlisine tutanak
          tutturun ve 7 gün içinde fotoğrafla birlikte {COMPANY.email}{' '}
          adresine ulaşın; ürünü ücretsiz değiştirelim veya bedelini iade
          edelim.
        </p>
      </LegalSection>
      <LegalSection title="Cayma ve İade Süreci">
        <ul>
          <li>
            Teslimden itibaren {COMPANY.withdrawalDays} gün içinde{' '}
            {COMPANY.email} adresine cayma bildiriminizi iletin.
          </li>
          <li>
            Ürünü orijinal ambalajı ve aksesuarlarıyla birlikte{' '}
            {COMPANY.returnAddress} adresine gönderin.
          </li>
          <li>
            İade onayından sonra ödemeniz 14 gün içinde, ödediğiniz yöntemle
            iade edilir.
          </li>
        </ul>
        <p>
          Çabuk bozulabilen ürünlerde (kesme çiçek vb.) cayma hakkı istisnaları
          için{' '}
          <Link to="/mesafeli-satis-sozlesmesi">
            Mesafeli Satış Sözleşmesi
          </Link>
          'ne bakınız.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
```

- [ ] **Step 7: `($locale).cerez-politikasi.tsx` yaz**

Tablo, consent banner'daki kategorilerle bire bir: zorunlu / analitik / pazarlama.

```tsx
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Folia | Çerez Politikası'}];

const COOKIE_ROWS: Array<[name: string, purpose: string, duration: string]> = [
  [
    'folia_cookie_consent_v1',
    'Çerez tercihinizi saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'folia_wishlist_v1',
    'Favori ürünlerinizi cihazınızda saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'folia_recently_viewed_v1',
    'Son gezdiğiniz ürünleri cihazınızda saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'cart / Shopify çerezleri',
    'Sepetinizi ve oturumunuzu yönetir (zorunlu)',
    'Oturum / 14 gün',
  ],
  [
    'Analitik çerezler',
    'Site kullanımını anonim ölçer (izne bağlı)',
    'Değişken',
  ],
  [
    'Pazarlama çerezleri',
    'İlgi alanına göre kampanya gösterimi (izne bağlı)',
    'Değişken',
  ],
];

export default function CerezPolitikasi() {
  return (
    <LegalPage title="Çerez Politikası" updatedAt="2 Temmuz 2026">
      <LegalSection title="Çerez Nedir?">
        <p>
          Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınıza
          kaydedilen küçük metin dosyalarıdır. {COMPANY.brand}, benzer amaçla
          tarayıcının localStorage alanını da kullanır; bu politika her
          ikisini de kapsar.
        </p>
      </LegalSection>
      <LegalSection title="Kullandığımız Kategoriler">
        <ul>
          <li>
            <strong>Zorunlu:</strong> sepet, oturum ve tercihler — site bunlar
            olmadan çalışmaz, izne tabi değildir.
          </li>
          <li>
            <strong>Analitik:</strong> siteyi nasıl kullandığınızı anonim
            olarak ölçer — yalnızca izin verirseniz çalışır.
          </li>
          <li>
            <strong>Pazarlama:</strong> ilgi alanınıza uygun kampanyalar —
            yalnızca izin verirseniz çalışır.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="Çerez Tablosu">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-neutral-300">
                <th className="py-2 pr-4 font-semibold">Ad</th>
                <th className="py-2 pr-4 font-semibold">Amaç</th>
                <th className="py-2 font-semibold">Süre</th>
              </tr>
            </thead>
            <tbody>
              {COOKIE_ROWS.map(([name, purpose, duration]) => (
                <tr key={name} className="border-b border-neutral-200">
                  <td className="py-2 pr-4 align-top font-medium">{name}</td>
                  <td className="py-2 pr-4 align-top">{purpose}</td>
                  <td className="py-2 align-top">{duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LegalSection>
      <LegalSection title="Tercihlerinizi Yönetme">
        <p>
          İlk ziyaretinizde çıkan bantta analitik ve pazarlama çerezlerini ayrı
          ayrı kabul veya reddedebilirsiniz. Kararınızı daha sonra sayfa
          altındaki "Çerez Tercihleri" bağlantısından değiştirebilirsiniz.
          Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya
          engelleyebilirsiniz; zorunlu çerezlerin engellenmesi sitenin
          çalışmasını bozabilir.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
```

- [ ] **Step 8: E2e'nin 5/6 geçtiğini doğrula**

Run: `npx playwright test e2e/pages.spec.ts`
Expected: `/hakkimizda` testleri hâlâ FAIL (Task 3'te gelecek), diğer 10 test PASS.

- [ ] **Step 9: Typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add e2e/pages.spec.ts "app/routes/(\$locale).mesafeli-satis-sozlesmesi.tsx" "app/routes/(\$locale).kullanim-sartlari.tsx" "app/routes/(\$locale).gizlilik-politikasi.tsx" "app/routes/(\$locale).kargo-ve-iade.tsx" "app/routes/(\$locale).cerez-politikasi.tsx"
git commit -m "feat(legal): mesafeli satis, kullanim sartlari, gizlilik, kargo-iade, cerez pages"
```

---

### Task 3: Hakkımızda sayfası (`/hakkimizda`)

**Files:**
- Create: `app/routes/($locale).hakkimizda.tsx`

**Interfaces:**
- Consumes: yok (statik sayfa; Task 2'deki e2e `/hakkimizda` testini yeşile çevirir).
- Produces: `/hakkimizda` rotası. Task 4'te Header/PageLayout/Footer linkleri buraya döner.

- [ ] **Step 1: Rotayı yaz**

Unsplash görselleri CSP `imgSrc`'de izinli. Ton: home showcase + AboutAside draweri.

```tsx
import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';

export const meta = () => [{title: 'Folia | Hakkımızda'}];

const VALUES: Array<[title: string, body: string]> = [
  [
    'Özenli Yetiştiricilik',
    'Her bitki, anlaşmalı yetiştiricilerimizin serasından sağlıklı ve köklü olarak çıkar.',
  ],
  [
    'Canlı Ürün Garantisi',
    'Hasarlı ulaşan her bitkiyi 7 gün içinde ücretsiz değiştiriyoruz.',
  ],
  [
    'Sürdürülebilir Paketleme',
    'Geri dönüştürülebilir kutular ve plastiksiz dolgu malzemesi kullanıyoruz.',
  ],
  [
    'Uzman Desteği',
    'Bakım rehberleri ve WhatsApp üzerinden bitki uzmanlarımız yanında.',
  ],
];

const STATS: Array<[value: string, label: string]> = [
  ['200+', 'bitki türü'],
  ['10.000+', 'mutlu bitki ebeveyni'],
  ['1–3 gün', 'kapına teslim'],
];

export default function Hakkimizda() {
  return (
    <div>
      <section className="relative h-[46vh] min-h-[320px] w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1920&q=80"
          alt="Folia serasında yeşillik"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-folia-ink/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <h1 className="font-display text-[clamp(30px,4.5vw,52px)] font-semibold">
            Hakkımızda
          </h1>
          <p className="mt-3 max-w-[560px] font-sans text-[15px] leading-relaxed md:text-[17px]">
            Evini yeşillendirenlerin yanındayız — seradan kapına, özenle.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-12">
        <img
          src="https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=1200&q=80"
          alt="Saksıda yeşil bitkiler"
          className="aspect-[4/5] w-full object-cover"
        />
        <div>
          <h2 className="font-display text-[clamp(24px,3vw,36px)] font-semibold">
            Hikayemiz
          </h2>
          <p className="mt-5 font-sans text-[15px] leading-relaxed text-folia-ink">
            {COMPANY.brand}, "herkesin evinde yaşayan bir yeşil köşe olsun"
            fikriyle kuruldu. Şehir hayatının içinde doğayla bağ kurmanın en
            kolay yolunun sağlıklı, iyi paketlenmiş ve doğru bakım rehberiyle
            gelen bitkiler olduğuna inanıyoruz.
          </p>
          <p className="mt-4 font-sans text-[15px] leading-relaxed text-folia-ink">
            Anlaşmalı yetiştiricilerden seçtiğimiz bitkileri, tohum aşamasından
            kapınıza kadar takip ediyoruz. Amacımız bitki satmak değil; yıllarca
            büyüyecek bir yol arkadaşı teslim etmek.
          </p>
        </div>
      </section>

      <section className="bg-folia-teal/5 py-16">
        <div className="mx-auto max-w-[1320px] px-6 md:px-12">
          <h2 className="mb-10 text-center font-display text-[clamp(24px,3vw,36px)] font-semibold">
            Değerlerimiz
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([title, body]) => (
              <div key={title} className="bg-white p-7">
                <h3 className="font-display text-[18px] font-semibold">
                  {title}
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-relaxed text-folia-mist">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1320px] flex-wrap justify-center gap-x-16 gap-y-8 px-6 py-16 text-center md:px-12">
        {STATS.map(([value, label]) => (
          <div key={label}>
            <div className="font-display text-[clamp(28px,3.4vw,40px)] font-semibold text-folia-teal">
              {value}
            </div>
            <div className="mt-1 font-sans text-[14px] uppercase tracking-[0.12em] text-folia-mist">
              {label}
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-neutral-200 py-16 text-center">
        <h2 className="font-display text-[clamp(22px,2.8vw,32px)] font-semibold">
          Yeşil yolculuğuna bugün başla
        </h2>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link
            to="/collections/all"
            prefetch="intent"
            className="inline-block bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
          >
            ÜRÜNLERİ KEŞFET
          </Link>
          <Link
            to="/iletisim"
            prefetch="intent"
            className="inline-block border-2 border-folia-ink px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-folia-ink transition hover:bg-folia-ink hover:text-white"
          >
            BİZE ULAŞ
          </Link>
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 2: E2e'nin tamamının geçtiğini doğrula**

Run: `npx playwright test e2e/pages.spec.ts`
Expected: 12/12 PASS.

- [ ] **Step 3: Typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add "app/routes/(\$locale).hakkimizda.tsx"
git commit -m "feat(about): designed hakkimizda brand page"
```

---

### Task 4: Link güncellemeleri + ölü rotaların silinmesi

**Files:**
- Modify: `app/components/Footer.tsx:15-28`
- Modify: `app/components/Header.tsx:157`
- Modify: `app/components/PageLayout.tsx:267`
- Modify: `app/components/folia/CookieConsent.tsx:90`
- Modify: `app/routes/[robots.txt].tsx:73`
- Delete: `app/routes/($locale).policies.$handle.tsx`, `app/routes/($locale).policies._index.tsx`, `app/routes/($locale).pages.$handle.tsx`
- Test: `e2e/pages.spec.ts` (footer testi eklenir)

**Interfaces:**
- Consumes: Task 2–3'ün rotaları.
- Produces: yok (temizlik).

- [ ] **Step 1: Failing e2e — footer linkleri yeni rotalara işaret etmeli**

`e2e/pages.spec.ts` describe bloğunun içine ekle:

```ts
  test('footer legal links point to local routes', async ({page}) => {
    await page.goto('/');
    const footer = page.locator('footer');
    for (const path of STATIC_PAGES) {
      await expect(footer.locator(`a[href="${path}"]`)).toHaveCount(1);
    }
  });
```

Run: `npx playwright test e2e/pages.spec.ts -g "footer legal"`
Expected: FAIL (footer hâlâ `/policies/...` ve `/pages/...` hedefliyor).

- [ ] **Step 2: `Footer.tsx` link array'lerini güncelle**

```tsx
const EXPLORE_LINKS: FooterLink[] = [
  {label: 'Hakkımızda', url: '/hakkimizda'},
  {label: 'Kullanım Şartları', url: '/kullanim-sartlari'},
  {label: 'Gizlilik Politikası', url: '/gizlilik-politikasi'},
  {label: 'Kargo & İade', url: '/kargo-ve-iade'},
  {label: 'Çerez Politikası', url: '/cerez-politikasi'},
];

const MORE_LINKS: FooterLink[] = [
  {label: 'Hesabım', url: '/account'},
  {label: 'İletişim', url: '/iletisim'},
  {label: 'SSS', url: '/sss'},
  {label: 'Mesafeli Satış Sözleşmesi', url: '/mesafeli-satis-sozlesmesi'},
];
```

- [ ] **Step 3: Diğer link noktalarını güncelle**

- `Header.tsx:157`: `['Hikayemiz', '/pages/hakkimizda']` → `['Hikayemiz', '/hakkimizda']`
- `PageLayout.tsx:267`: `['Hikayemiz', '/pages/hakkimizda']` → `['Hikayemiz', '/hakkimizda']`
- `CookieConsent.tsx:90`: `to="/pages/cerez-politikasi"` → `to="/cerez-politikasi"`
- `[robots.txt].tsx:73`: `Disallow: /policies/` satırını sil.

- [ ] **Step 4: Ölü rotaları sil**

```bash
git rm "app/routes/(\$locale).policies.\$handle.tsx" "app/routes/(\$locale).policies._index.tsx" "app/routes/(\$locale).pages.\$handle.tsx"
```

- [ ] **Step 5: Kalan referans taraması**

Run: `Grep pattern="/policies|/pages/" path=app` — beklenen kalanlar YALNIZCA `SearchResults.tsx:86` ve `SearchResultsPredictive.tsx:190` (`/pages/` arama sonuçları — kabul edilmiş trade-off, File Map notu). Başka kalan varsa güncelle.

- [ ] **Step 6: Codegen + typecheck**

Run: `npm run codegen` (silinen rotalardaki query'ler generated tiplerden düşer), sonra `npm run typecheck`
Expected: her ikisi PASS. Silinen `Policy`/`Policies`/`Page` tipleri başka yerde kullanılmıyorsa hata çıkmaz; çıkarsa kullanan yeri bu task'ta düzelt.

- [ ] **Step 7: E2e**

Run: `npx playwright test e2e/pages.spec.ts`
Expected: hepsi PASS (footer testi dâhil).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "refactor(routes): TR slugs for legal pages, drop unused policies/pages routes"
```

---

### Task 5: `/blogs` dergi landing

**Files:**
- Modify: `app/routes/($locale).blogs._index.tsx` (yeniden yazım)
- Test: `e2e/pages.spec.ts` (blog smoke eklenir)

**Interfaces:**
- Consumes: yok.
- Produces: `BLOG_ARTICLES_QUERY` (`query BlogIndexArticles`) + `BlogIndexArticleFragment` generated tipi. Sadece bu dosya kullanır.

- [ ] **Step 1: Failing e2e — `e2e/pages.spec.ts` describe içine ekle**

```ts
  test('/blogs renders the magazine landing', async ({page}) => {
    const response = await page.goto('/blogs');
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', {name: 'Keşfet', exact: true}),
    ).toBeVisible();
    // Dergi landing tek makale grid'i gösterir; eski "blog listesi" değil.
    await expect(page.locator('main')).not.toContainText('→');
  });
```

Run: `npx playwright test e2e/pages.spec.ts -g "magazine"`
Expected: FAIL (mevcut sayfa blog listesi, `→` içeriyor).

- [ ] **Step 2: Rotayı yeniden yaz**

Top-level `articles` bağlantısı (QueryRoot.articles) en yeni yazıları blog ayrımı olmadan getirir; tek blog senaryosuna uygun. İlk kart (index 0, yalnızca ilk sayfada) geniş hero olur.

```tsx
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/($locale).blogs._index';
import {Image, getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import type {BlogIndexArticleFragment} from 'storefrontapi.generated';

export const meta: Route.MetaFunction = () => {
  return [{title: `Folia | Keşfet`}];
};

export async function loader(args: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(args.request, {
    pageBy: 9,
  });

  const [{articles}] = await Promise.all([
    args.context.storefront.query(BLOG_ARTICLES_QUERY, {
      variables: {...paginationVariables},
    }),
  ]);

  return {articles};
}

export default function Blogs() {
  const {articles} = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h1 className="mb-3 font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
        Keşfet
      </h1>
      <p className="mb-10 max-w-[640px] font-sans text-[15px] leading-relaxed text-folia-mist">
        Bahçe bakımı, ilham ve rehberler — Folia dünyasından yazılar.
      </p>
      {articles.nodes.length === 0 ? (
        <p className="py-16 text-center font-sans text-[15px] text-folia-mist">
          Henüz yazı yok — çok yakında.
        </p>
      ) : (
        <PaginatedResourceSection<BlogIndexArticleFragment>
          connection={articles}
          resourcesClassName="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {({node: article, index}) => (
            <ArticleCard
              article={article}
              featured={index === 0}
              key={article.id}
              loading={index < 3 ? 'eager' : 'lazy'}
            />
          )}
        </PaginatedResourceSection>
      )}
    </div>
  );
}

function ArticleCard({
  article,
  featured,
  loading,
}: {
  article: BlogIndexArticleFragment;
  featured?: boolean;
  loading?: 'eager' | 'lazy';
}) {
  const publishedAt = new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  return (
    <Link
      to={`/blogs/${article.blog.handle}/${article.handle}`}
      prefetch="intent"
      className={`group block ${featured ? 'sm:col-span-2 lg:col-span-3' : ''}`}
    >
      <div
        className={
          featured ? 'gap-8 lg:grid lg:grid-cols-2 lg:items-center' : ''
        }
      >
        {article.image && (
          <div className="overflow-hidden">
            <Image
              alt={article.image.altText || article.title}
              aspectRatio={featured ? '16/10' : '3/2'}
              data={article.image}
              loading={loading}
              sizes={
                featured
                  ? '(min-width: 1024px) 50vw, 100vw'
                  : '(min-width: 768px) 33vw, 100vw'
              }
              className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <div className={featured ? 'mt-5 lg:mt-0' : 'mt-4'}>
          <small className="block font-sans text-[13px] uppercase tracking-[0.12em] text-folia-mist">
            {publishedAt}
          </small>
          <h3
            className={`mt-2 font-display font-medium ${
              featured ? 'text-[clamp(22px,2.6vw,32px)]' : 'text-[18px]'
            }`}
          >
            {article.title}
          </h3>
          {article.excerpt && (
            <p
              className={`mt-2 font-sans text-[14px] leading-relaxed text-folia-mist ${
                featured ? 'max-w-[520px]' : 'line-clamp-2'
              }`}
            >
              {article.excerpt}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/articles
const BLOG_ARTICLES_QUERY = `#graphql
  query BlogIndexArticles(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    articles(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      sortKey: PUBLISHED_AT,
      reverse: true
    ) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        ...BlogIndexArticle
      }
    }
  }
  fragment BlogIndexArticle on Article {
    id
    title
    handle
    excerpt
    publishedAt
    image {
      id
      altText
      url
      width
      height
    }
    blog {
      handle
    }
  }
` as const;
```

- [ ] **Step 3: Codegen (query şemaya karşı doğrulanır)**

Run: `npm run codegen`
Expected: PASS; `BlogIndexArticleFragment` `storefrontapi.generated.d.ts`'e eklenir. `articles` bağlantısı `sortKey`/`reverse` kabul etmezse hata verir — bu durumda `sortKey: PUBLISHED_AT, reverse: true` argümanlarını kaldırıp yeniden dene (varsayılan sıralama zaten yayın tarihine göredir) ve planın bu adımına not düş.

- [ ] **Step 4: Typecheck + e2e**

Run: `npm run typecheck` sonra `npx playwright test e2e/pages.spec.ts`
Expected: PASS (blog testi dâhil).

- [ ] **Step 5: Commit**

```bash
git add "app/routes/(\$locale).blogs._index.tsx" e2e/pages.spec.ts storefrontapi.generated.d.ts
git commit -m "feat(blog): magazine landing for /blogs with featured article"
```

---

### Task 6: Blog yazı listesi rötuşu + yazı detayı (ilgili yazılar)

**Files:**
- Modify: `app/routes/($locale).blogs.$blogHandle._index.tsx`
- Modify: `app/routes/($locale).blogs.$blogHandle.$articleHandle.tsx`

**Interfaces:**
- Consumes: yok.
- Produces: `ArticleItemFragment` değişir (`contentHtml` çıkar, `excerpt` girer); `Article` query'sine `relatedArticles: articles(first: 4, sortKey: PUBLISHED_AT, reverse: true)` eklenir. İkisi de yalnızca kendi dosyalarında kullanılır.

- [ ] **Step 1: `blogs.$blogHandle._index.tsx` — fragment + kart**

`ArticleItem` fragment'ında `contentHtml` satırını `excerpt` ile değiştir:

```graphql
  fragment ArticleItem on Article {
    author: authorV2 {
      name
    }
    excerpt
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    title
    blog {
      handle
    }
  }
```

`ArticleItem` bileşeninde başlığın altına excerpt ekle (mevcut `<small>` bloğunun üstüne, `<h3>`'ün altına):

```tsx
        <h3 className="mt-4 font-display text-[18px] font-medium">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-2 line-clamp-2 font-sans text-[14px] leading-relaxed text-folia-mist">
            {article.excerpt}
          </p>
        )}
        <small className="mt-1 block font-sans text-[13px] text-folia-mist">
          {publishedAt}
        </small>
```

Ayrıca query'nin `pageInfo` bloğundaki yinelenen `hasNextPage` satırından birini sil (mevcut kopyala-yapıştır hatası, aynı dosyada).

- [ ] **Step 2: `blogs.$blogHandle.$articleHandle.tsx` — geri linki + ilgili yazılar**

`ARTICLE_QUERY`'de `blog` seçimine `title` ve ilgili yazılar bağlantısını ekle:

```graphql
    blog(handle: $blogHandle) {
      handle
      title
      articleByHandle(handle: $articleHandle) {
        # ...mevcut alanlar değişmez...
      }
      relatedArticles: articles(first: 4, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          id
          title
          handle
          publishedAt
          image {
            id
            altText
            url
            width
            height
          }
        }
      }
    }
```

Loader'da `article` ile birlikte blog bilgisi ve ilgili yazıları döndür (mevcut `return {article};` satırı değişir):

```ts
  const article = blog.articleByHandle;
  const related = blog.relatedArticles.nodes
    .filter((node) => node.handle !== article.handle)
    .slice(0, 3);

  return {article, blog: {handle: blog.handle, title: blog.title}, related};
```

Bileşende: başlığın üstüne geri linki, sona ilgili yazılar. Tam yeni gövde:

```tsx
export default function Article() {
  const {article, blog, related} = useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  const publishedDate = new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  return (
    <article className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <div className="mb-6">
        <Link
          to={`/blogs/${blog.handle}`}
          prefetch="intent"
          className="font-sans text-[14px] text-folia-mist transition hover:text-folia-teal"
        >
          ← {blog.title}
        </Link>
      </div>
      <header className="mb-8">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          {title}
        </h1>
        <div className="mt-3 font-sans text-[14px] text-folia-mist">
          <time dateTime={article.publishedAt}>{publishedDate}</time>
          {author?.name ? (
            <>
              {' · '}
              <address className="inline not-italic">{author.name}</address>
            </>
          ) : null}
        </div>
      </header>

      {image && (
        <Image
          data={image}
          sizes="90vw"
          loading="eager"
          aspectRatio="16/9"
          className="mb-8 w-full object-cover"
        />
      )}
      <div
        dangerouslySetInnerHTML={{__html: contentHtml}}
        className="font-sans text-[15px] leading-relaxed text-folia-ink [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-semibold [&_p]:mb-4 [&_a]:text-folia-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-1 [&_img]:my-6"
      />

      {related.length > 0 && (
        <aside className="mt-14 border-t border-neutral-200 pt-10">
          <h2 className="mb-6 font-display text-[22px] font-semibold">
            İlgili Yazılar
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {related.map((node) => (
              <Link
                key={node.id}
                to={`/blogs/${blog.handle}/${node.handle}`}
                prefetch="intent"
                className="group block"
              >
                {node.image && (
                  <div className="overflow-hidden">
                    <Image
                      alt={node.image.altText || node.title}
                      aspectRatio="3/2"
                      data={node.image}
                      loading="lazy"
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <h3 className="mt-3 font-display text-[16px] font-medium">
                  {node.title}
                </h3>
              </Link>
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}
```

`Link` importu dosyada yoksa ekle: `import {Link, useLoaderData} from 'react-router';`

- [ ] **Step 3: Codegen + typecheck**

Run: `npm run codegen` sonra `npm run typecheck`
Expected: PASS. (`Blog.articles` `sortKey` kabul etmezse Task 5 Step 3'teki fallback uygulanır.)

- [ ] **Step 4: Mevcut blog e2e'lerinin kırılmadığını doğrula**

Run: `npx playwright test e2e/pages.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add "app/routes/(\$locale).blogs.\$blogHandle._index.tsx" "app/routes/(\$locale).blogs.\$blogHandle.\$articleHandle.tsx" storefrontapi.generated.d.ts
git commit -m "feat(blog): excerpt cards, article back link + related articles"
```

---

### Task 7: SearchResults kırık blog URL fix'i

**Files:**
- Modify: `app/routes/($locale).search.tsx:146-154` (`SEARCH_ARTICLE_FRAGMENT`)
- Modify: `app/components/SearchResults.tsx:53`

**Interfaces:**
- Consumes: yok.
- Produces: `SearchArticleFragment` artık `blog { handle }` içerir.

- [ ] **Step 1: Fragment'a `blog { handle }` ekle**

`($locale).search.tsx` içinde:

```graphql
const SEARCH_ARTICLE_FRAGMENT = `#graphql
  fragment SearchArticle on Article {
    __typename
    handle
    id
    title
    trackingParameters
    blog {
      handle
    }
  }
` as const;
```

- [ ] **Step 2: URL'i düzelt**

`SearchResults.tsx:53`:

```ts
            baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
```

- [ ] **Step 3: Codegen + typecheck**

Run: `npm run codegen` sonra `npm run typecheck`
Expected: PASS; `article.blog.handle` tipi generated fragment'tan gelir.

- [ ] **Step 4: Commit**

```bash
git add "app/routes/(\$locale).search.tsx" app/components/SearchResults.tsx storefrontapi.generated.d.ts
git commit -m "fix(search): article results link to /blogs/:blog/:article"
```

---

### Task 8: Final doğrulama + PR

**Files:** yok (doğrulama).

- [ ] **Step 1: Tam süit**

Run: `npm run codegen && npm run typecheck && npm run lint`
Expected: codegen + typecheck PASS. Lint'te YALNIZCA pre-existing sorunlar (e2e parser hatası ×2 — yeni `e2e/pages.spec.ts` de aynı parser hatasını verir, bilinen config sorunu — ve `_index`/`firsatlar`/PDP warning'leri). Yeni app kodu hatası varsa düzelt.

- [ ] **Step 2: Tam e2e**

Run: `npm run test:e2e`
Expected: tüm testler PASS (mevcut 20+ ve yeni sayfalar).

- [ ] **Step 3: Brave + Claude extension görsel tur**

Kullanıcının test tercihi. Gezilecekler: 6 yeni sayfa (tipografi/spacing), footer linkleri, `/blogs` hero+grid, bir yazı detayı (geri linki + ilgili yazılar), aramada makale linki. `getComputedStyle` şüphesinde CLAUDE.md CSS tanı yöntemleri.

- [ ] **Step 4: Push + PR**

```bash
git push -u origin feat/static-pages-blog
gh pr create --title "feat(pages): TR legal pages, hakkimizda, blog redesign" --body-file <(özet)  # body dosyayla verilir (quoting)
```

PR body: özet + test planı + "🤖 Generated with [Claude Code](https://claude.com/claude-code)". Merge kararı kullanıcıya sorulur.

---

## Self-Review Notları

- Spec kapsama: yasal 5 sayfa (Task 2), hakkımızda (Task 3), blog 3 rota (Task 5–6), temizlik+linkler (Task 4), search fix (Task 7), doğrulama (Task 8). Robots.txt satırı Task 4'te. Boşluk yok.
- `QueryRoot.articles` ve `Blog.articles`'ın `sortKey` desteği codegen'de doğrulanır; fallback adımlarda tanımlı.
- Tip tutarlılığı: `BlogIndexArticleFragment` (Task 5) yalnız kendi dosyasında; `related` loader dönüşü (Task 6) bileşenle uyumlu; `COMPANY`/`LegalPage` imzaları Task 1'de tanımlı ve sonraki task'larda aynı.
