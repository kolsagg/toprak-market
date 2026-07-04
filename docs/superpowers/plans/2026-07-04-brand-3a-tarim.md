# Brand Rename Folia → 3A Tarım Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Müşteriye görünen tüm "Folia" marka geçişlerini "3A Tarım" (logoda "3A TARIM") yapmak; kod içi `folia-*` adları değişmez.

**Architecture:** Üç mekanik task: (1) meta title + içerik string sweep'i, (2) header wordmark JSX'i, (3) e2e asserti + tam doğrulama. Branch `feat/brand-3a-tarim`.

**Tech Stack:** React Router 7 route dosyaları, Tailwind, Playwright.

**Spec:** `docs/superpowers/specs/2026-07-04-brand-3a-tarim-design.md`

## Global Constraints

- Yazım: logo **"3A TARIM"**, metin/meta **"3A Tarım"**.
- Kod içi adlar DEĞİŞMEZ: `folia-*` CSS, `app/components/folia/`, `folia_*` localStorage, `FOLIA-SETUP.md`, yorumlar, `FoliaLogo`/`WhyFolia` fonksiyon adları.
- Kalıntı kontrolü: iş sonunda `grep -rn "Folia" app/ e2e/` çıktısında render edilen string kalmamalı (yalnız yorum/fonksiyon adı/doküman yolu geçişleri kalır).
- Commit mesajı sonu: `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

### Task 1: Meta title + içerik sweep'i

**Files (Modify):**
- `app/routes/` altında title taşıyan 24 dosya (aşağıda), `app/components/Footer.tsx`, `app/lib/company.ts`

**Interfaces:** — / Task 3'ün e2e asserti `3A Tarım | Folia...` değil `3A Tarım |` başlıklı sayfalara dayanır.

- [ ] **Step 1: Title pattern sweep**

`'Folia | ` → `'3A Tarım | ` ve `` `Folia | `` → `` `3A Tarım | `` değişimi şu dosyalarda (grep envanteri):
`($locale)._index.tsx`, `($locale).collections._index.tsx`, `($locale).collections.all.tsx`, `($locale).collections.$handle.tsx`, `($locale).products.$handle.tsx`, `($locale).cart.tsx`, `($locale).search.tsx`, `($locale).wishlist.tsx`, `($locale).firsatlar.tsx`, `($locale).sss.tsx`, `($locale).iletisim.tsx`, `($locale).hakkimizda.tsx`, `($locale).blogs._index.tsx`, `($locale).blogs.$blogHandle._index.tsx`, `($locale).blogs.$blogHandle.$articleHandle.tsx`, `($locale).account.addresses.tsx`, `($locale).account.profile.tsx`, `($locale).account.orders._index.tsx`, `($locale).account.orders.$id.tsx`, `($locale).cerez-politikasi.tsx`, `($locale).kullanim-sartlari.tsx`, `($locale).gizlilik-politikasi.tsx`, `($locale).kargo-ve-iade.tsx`, `($locale).mesafeli-satis-sozlesmesi.tsx`

Bash (git bash, UTF-8 güvenli):

```bash
cd app/routes && grep -l "Folia | " *.tsx | xargs sed -i 's/Folia | /3A Tarım | /g'
```

- [ ] **Step 2: İçerik string'leri (tekil Edit'ler)**

| Dosya:satır | Eski | Yeni |
|---|---|---|
| `app/components/Footer.tsx:60` | `© {new Date().getFullYear()} Folia. Tüm hakları saklıdır.` | `© {new Date().getFullYear()} 3A Tarım. Tüm hakları saklıdır.` |
| `($locale).iletisim.tsx:30` | `Folia · İstanbul, Türkiye` | `3A Tarım · İstanbul, Türkiye` |
| `($locale).blogs._index.tsx:34` | `Bahçe bakımı, ilham ve rehberler — Folia dünyasından yazılar.` | `Bahçe bakımı, ilham ve rehberler — 3A Tarım dünyasından yazılar.` |
| `($locale)._index.tsx:121` | `alt={image.altText \|\| 'Folia'}` | `alt={image.altText \|\| '3A Tarım'}` |
| `($locale)._index.tsx:126` | `alt="Folia bahçe"` | `alt="3A Tarım bahçe"` |
| `($locale).hakkimizda.tsx:37` | `alt="Folia serasında yeşillik"` | `alt="3A Tarım serasında yeşillik"` |
| `app/lib/company.ts:7` | `brand: 'Folia',` | `brand: '3A Tarım',` |
| `app/lib/company.ts:8` | `legalName: '[Folia Bitki ve Bahçe Ürünleri Ticaret A.Ş.]',` | `legalName: '[3A Tarım Bitki ve Bahçe Ürünleri Ticaret A.Ş.]',` |

Ek: `($locale).hakkimizda.tsx` gövdesinde başka görünür "Folia" geçişi varsa (grep ile bak) aynı kurala göre `3A Tarım` yap.

- [ ] **Step 3: Doğrula**

```bash
npm run typecheck   # PASS
grep -rn "Folia | " app/   # boş
```

- [ ] **Step 4: Commit**

```bash
git add -A app/
git commit -m "feat(brand): rename visible Folia strings to 3A Tarim"
```

---

### Task 2: Header wordmark

**Files:**
- Modify: `app/components/Header.tsx:129-131` (NavLink) ve `:329-347` (FoliaLogo aria)

**Interfaces:** Produces: header'da görünür "3A TARIM" wordmark; link `aria-label="3A Tarım"`.

- [ ] **Step 1: NavLink'i ikon + wordmark yap**

Eski:

```tsx
          <NavLink prefetch="intent" to="/" end className="justify-self-start">
            <FoliaLogo />
          </NavLink>
```

Yeni:

```tsx
          <NavLink
            prefetch="intent"
            to="/"
            end
            aria-label="3A Tarım"
            className="flex items-center gap-2 justify-self-start"
          >
            <FoliaLogo />
            <span className="hidden font-display text-[17px] font-bold tracking-[0.18em] sm:inline">
              3A TARIM
            </span>
          </NavLink>
```

- [ ] **Step 2: FoliaLogo SVG'sini dekoratif yap**

Eski (svg attribute'u): `aria-label="Folia"` → Yeni: `aria-hidden="true"` (erişilebilir ad artık NavLink'te; ikon dekoratif).

- [ ] **Step 3: Doğrula**

`npm run typecheck` PASS. Dev server'da (`:3000`) header'da ikon + "3A TARIM" görünür; kayan/solid header her iki durumda renk mevcut kurala uyar (`text-white`/`folia-ink` sınıfları NavLink dışından geliyor — dokunulmadı).

- [ ] **Step 4: Commit**

```bash
git add app/components/Header.tsx
git commit -m "feat(brand): 3A TARIM wordmark in the header logo"
```

---

### Task 3: E2e asserti + tam doğrulama

**Files:**
- Modify: `e2e/storefront.spec.ts:35`

**Interfaces:** Consumes: Task 1'in title'ları.

- [ ] **Step 1: Title assertini güncelle**

Eski: `await expect(page).toHaveTitle(/Folia/);`
Yeni: `await expect(page).toHaveTitle(/3A Tarım/);`

- [ ] **Step 2: Tam doğrulama**

```bash
npm run typecheck   # PASS
npm run lint        # 0 hata (5 pre-existing warning OK)
npm run test:e2e    # tam suite yeşil (skip'ler OK)
grep -rn "Folia" app/ e2e/  # yalnız yorum/fonksiyon adı/FOLIA-SETUP referansı kalır
```

- [ ] **Step 3: Commit**

```bash
git add e2e/storefront.spec.ts
git commit -m "test(e2e): brand title assertion 3A Tarim"
```

---

## Tamamlama sonrası

Push + PR (`feat/brand-3a-tarim` → `main`) + merge + branch sil (kullanıcı bu tur için yetki verdi). Sonra `feat/customer-reviews`e dönülür.
