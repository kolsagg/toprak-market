# Folia PDP Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ürün detay sayfasını Folia tasarımına geçirmek: başlık altı yıldız satırı, çoklu görsel galerisi + lightbox, adet seçici, Folia stilinde varyant seçici, mobil yapışkan satın alma çubuğu, akordeon içerik bölümleri.

**Architecture:** Mevcut route (`($locale).products.$handle.tsx`) ve loader akışı korunur; sunum katmanı değişir. Yeni bileşenler `app/components/folia/` altına (`RatingStars`, `ProductGallery`, `StickyBuyBar`), `ProductForm` yerinde yeniden yazılır, `ProductImage` silinir (tek kullanıcısı PDP). GraphQL fragment'a `images` + `careGuide` metafield eklenir; tipler codegen ile üretilir.

**Tech Stack:** Hydrogen (React Router 7), Storefront API + codegen, Tailwind v4 (`folia-*` token'ları), Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-07-03-pdp-redesign-design.md`

## Global Constraints

- Unit test runner yok; doğrulama = `npm run codegen` (GraphQL şema kontrolü) + `npm run typecheck` + Playwright e2e (`npm run test:e2e`, tek dev server, `workers: 2`).
- Route `+types` import'u tam flat dosya adıyla: `./+types/($locale).products.$handle`.
- `folia-shine` paylaşılan sınıf (home CTA + cart) — **kullan, değiştirme**.
- `reset.css`/`app.css`'e yeni element kuralı eklenmeyecek; eklenirse `@layer base` içine (bu planda eklenmiyor, sadece siliniyor).
- CSS yorumlarında `*/` üreten `bg-*/80` benzeri yazım yasak.
- Mount-time `setState` (IntersectionObserver dahil) `startTransition` içinde.
- `<Money>` `CurrencyCode` enum ister; bu planda tüm `price` verisi GraphQL'den geldiği için cast gerekmez.
- E2e katalog-agnostik: ilk `main a[href*="/products/"]` tıklanır, handle hardcode edilmez; consent `addInitScript` ile bastırılır.
- Commit'ler `feat/pdp-redesign` branch'inde; mesaj sonu `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- `storefrontapi.generated.d.ts` elle düzenlenmez; codegen çıktısı commit'lenir. (Dikkat: çalışma ağacında bu dosyada oturum öncesinden kalma bir `M` değişikliği var — Task 1'de codegen üzerine yazar, birlikte commit'lenir.)

---

### Task 1: GraphQL fragment genişletme (images + care_guide metafield)

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx` (PRODUCT_FRAGMENT, ~satır 352)
- Regenerate: `storefrontapi.generated.d.ts` (codegen çıktısı)

**Interfaces:**
- Consumes: —
- Produces: `ProductFragment['images']['nodes']` → `Array<{id, url, altText, width, height}>`; `ProductFragment['careGuide']` → `{value: string} | null`. Task 4 (galeri) ve Task 6 (akordeon) bu alanları kullanır.

- [ ] **Step 1: Fragment'a alanları ekle**

`PRODUCT_FRAGMENT` içinde `descriptionHtml`/`description` satırlarından sonra ekle:

```graphql
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    careGuide: metafield(namespace: "custom", key: "care_guide") {
      value
    }
```

- [ ] **Step 2: Codegen çalıştır ve doğrula**

Çalıştır: `npm run codegen`
Beklenen: hata yok; `storefrontapi.generated.d.ts` içinde `ProductFragment`'a `images` ve `careGuide` alanları eklenir. (`metafield` tanımı admin'de yoksa runtime'da `null` döner — şema doğrulaması yine geçer.)

- [ ] **Step 3: Typecheck**

Çalıştır: `npm run typecheck`
Beklenen: PASS (yeni alanlar henüz kullanılmıyor).

- [ ] **Step 4: Commit**

```bash
git add "app/routes/(\$locale).products.\$handle.tsx" storefrontapi.generated.d.ts
git commit -m "feat(pdp): add product images and care_guide metafield to query"
```

---

### Task 2: RatingStars bileşeni + değerlendirme bölümüne `id="reviews"`

**Files:**
- Create: `app/components/folia/RatingStars.tsx`
- Modify: `app/routes/($locale).products.$handle.tsx` (`ProductReviews`, ~satır 220–276)

**Interfaces:**
- Consumes: —
- Produces: `RatingStars({rating: number, className?: string})` — altın dolu + nötr boş yıldız şeridi, `Math.round` yuvarlama. Task 3 aynı bileşeni kullanır. Değerlendirme bölümü `<section id="reviews" className="... scroll-mt-[120px]">` olur; Task 3'ün scroll hedefi.

- [ ] **Step 1: RatingStars bileşenini yaz**

`app/components/folia/RatingStars.tsx`:

```tsx
/**
 * Gold star strip used wherever a review average shows (PDP rating row +
 * reviews section). Rounds to the nearest whole star — keep every call site
 * on this same rounding so numbers never disagree with the stars.
 */
export function RatingStars({
  rating,
  className = '',
}: {
  rating: number;
  className?: string;
}) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <span
      aria-hidden="true"
      className={`tracking-[3px] text-folia-gold ${className}`}
    >
      {'★'.repeat(filled)}
      <span className="text-neutral-300">{'☆'.repeat(5 - filled)}</span>
    </span>
  );
}
```

- [ ] **Step 2: ProductReviews bölümünü bileşene geçir**

Route'a import ekle:

```tsx
import {RatingStars} from '~/components/folia/RatingStars';
```

`ProductReviews` içinde `<section>` açılışını şu hale getir (id + scroll payı):

```tsx
    <section
      id="reviews"
      className="mx-auto max-w-[1320px] scroll-mt-[120px] px-6 py-12 md:px-12"
    >
```

Ortalama satırındaki eski yıldız span'ını değiştir — eski:

```tsx
                  <span className="text-[18px] tracking-[3px] text-folia-gold">
                    {'★'.repeat(Math.round(avg ?? 0))}
                  </span>
```

yeni:

```tsx
                  <RatingStars rating={avg ?? 0} className="text-[18px]" />
```

Tekil yorum kartındaki yıldız div'ini değiştir — eski:

```tsx
                      <div className="mb-1 text-[14px] tracking-[2px] text-folia-gold">
                        {'★'.repeat(Math.round(r.rating))}
                      </div>
```

yeni:

```tsx
                      <div className="mb-1">
                        <RatingStars rating={r.rating} className="text-[14px]" />
                      </div>
```

- [ ] **Step 3: Typecheck**

Çalıştır: `npm run typecheck`
Beklenen: PASS.

- [ ] **Step 4: Commit**

```bash
git add app/components/folia/RatingStars.tsx "app/routes/(\$locale).products.\$handle.tsx"
git commit -m "feat(pdp): shared RatingStars component, reviews section anchor"
```

---

### Task 3: Başlık altı yıldız satırı (tıkla → yorumlara kay)

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx`

**Interfaces:**
- Consumes: `RatingStars` (Task 2), `reviews: Promise<Review[]>` (loader'da mevcut), `averageRating` (`~/lib/reviews`, mevcut import).
- Produces: `ProductRatingRow({reviews})` route-yerel bileşeni; `data-testid="rating-row"` (Task 8 e2e kullanır).

- [ ] **Step 1: ProductRatingRow bileşenini route dosyasına ekle**

`ProductReviews` fonksiyonunun üstüne ekle:

```tsx
function ProductRatingRow({reviews}: {reviews: Promise<Review[]>}) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="mt-2 min-h-[24px]" />}>
      <Await resolve={reviews}>
        {(list) => {
          const avg = averageRating(list ?? []);
          if (avg == null) return null;
          return (
            <button
              type="button"
              data-testid="rating-row"
              className="mt-2 flex min-h-[24px] items-center gap-2 self-start"
              onClick={() => {
                document
                  .getElementById('reviews')
                  ?.scrollIntoView({behavior: 'smooth'});
              }}
            >
              <RatingStars rating={avg} className="text-[16px]" />
              <span className="font-sans text-[13px] text-folia-mist underline-offset-4 hover:underline">
                {avg} · {list.length} değerlendirme
              </span>
            </button>
          );
        }}
      </Await>
    </Suspense>
  );
}
```

Not: `averageRating` boş listede `null` döner → 0 değerlendirmede satır (ve yer tutucu) render edilmez; spec'te kabul edilen tek kayma durumu.

- [ ] **Step 2: Satırı başlığın altına yerleştir**

`Product` bileşeninde `<h1 ...>{title}</h1>` ile fiyat div'i arasına ekle:

```tsx
          <ProductRatingRow reviews={reviews} />
```

- [ ] **Step 3: Typecheck + görsel kontrol**

Çalıştır: `npm run typecheck` → PASS.
Dev server açıkken bir ürün sayfasında: değerlendirme yoksa satır yok; varsa yıldız + sayı görünür, tıklayınca `#reviews` bölümüne kayar ve başlık sabit header altında kalmaz (`scroll-mt-[120px]`).

- [ ] **Step 4: Commit**

```bash
git add "app/routes/(\$locale).products.\$handle.tsx"
git commit -m "feat(pdp): average rating row under title, scrolls to reviews"
```

---

### Task 4: ProductGallery + lightbox; ProductImage kaldır

**Files:**
- Create: `app/components/folia/ProductGallery.tsx`
- Modify: `app/routes/($locale).products.$handle.tsx`
- Delete: `app/components/ProductImage.tsx` (tek kullanıcısı bu route)
- Modify: `app/styles/app.css` (`.product-image img` kuralı, ~satır 618)

**Interfaces:**
- Consumes: `product.images.nodes` + `selectedVariant.image` (Task 1 fragment'ı).
- Produces: `ProductGallery({images: GalleryImage[], variantImage?: GalleryImage | null})`; `data-testid="gallery-main"` ve `data-testid="gallery-thumb"` (Task 8 e2e kullanır).

- [ ] **Step 1: ProductGallery bileşenini yaz**

`app/components/folia/ProductGallery.tsx`:

```tsx
import {useEffect, useMemo, useState} from 'react';
import {Image} from '@shopify/hydrogen';

type GalleryImage = {
  id?: string | null;
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

/**
 * PDP media gallery: big image + clickable thumbnail strip + fullscreen
 * lightbox (arrows, ←/→, ESC, backdrop click). The selected variant's image
 * is prepended when it isn't in the product's media list, and selecting a
 * variant jumps the gallery to its image.
 */
export function ProductGallery({
  images,
  variantImage,
}: {
  images: GalleryImage[];
  variantImage?: GalleryImage | null;
}) {
  const all = useMemo(() => {
    if (!variantImage?.url) return images;
    return images.some((img) => img.id === variantImage.id)
      ? images
      : [variantImage, ...images];
  }, [images, variantImage]);

  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  // Variant change → show that variant's image.
  useEffect(() => {
    if (!variantImage?.id) return;
    const idx = all.findIndex((img) => img.id === variantImage.id);
    if (idx >= 0) setActive(idx);
  }, [variantImage?.id, all]);

  // Lightbox: keyboard nav + body scroll lock.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % all.length);
      if (e.key === 'ArrowLeft')
        setActive((i) => (i - 1 + all.length) % all.length);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, all.length]);

  const current = all[Math.min(active, all.length - 1)];
  if (!current) {
    return <div className="aspect-square rounded-2xl bg-neutral-100" />;
  }

  return (
    <div data-testid="gallery-main">
      <button
        type="button"
        aria-label="Görseli büyüt"
        className="block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-neutral-50"
        onClick={() => setLightbox(true)}
      >
        <Image
          alt={current.altText || 'Ürün görseli'}
          aspectRatio="1/1"
          data={current}
          key={current.id ?? current.url}
          sizes="(min-width: 45em) 50vw, 100vw"
        />
      </button>

      {all.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {all.map((img, i) => (
            <button
              key={img.id ?? img.url}
              type="button"
              data-testid="gallery-thumb"
              aria-label={`Görsel ${i + 1}`}
              aria-current={i === active}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                i === active
                  ? 'border-folia-ink'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              onClick={() => setActive(i)}
            >
              <Image
                alt={img.altText || `Ürün görseli ${i + 1}`}
                aspectRatio="1/1"
                data={img}
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-folia-ink/90 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Ürün görseli"
          onClick={() => setLightbox(false)}
        >
          {all.length > 1 && (
            <button
              type="button"
              aria-label="Önceki görsel"
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-3xl text-white/80 transition hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) => (i - 1 + all.length) % all.length);
              }}
            >
              ‹
            </button>
          )}
          <img
            src={current.url}
            alt={current.altText || 'Ürün görseli'}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {all.length > 1 && (
            <button
              type="button"
              aria-label="Sonraki görsel"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-3xl text-white/80 transition hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) => (i + 1) % all.length);
              }}
            >
              ›
            </button>
          )}
          <button
            type="button"
            aria-label="Kapat"
            className="absolute right-4 top-4 p-3 text-2xl text-white/80 transition hover:text-white"
            onClick={() => setLightbox(false)}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Route'u galeriye geçir, ProductImage'ı sil**

Route'ta import değişikliği — eski:

```tsx
import {ProductImage} from '~/components/ProductImage';
```

yeni:

```tsx
import {ProductGallery} from '~/components/folia/ProductGallery';
```

JSX değişikliği — eski:

```tsx
        <div className="md:sticky md:top-[120px] md:self-start">
          <ProductImage image={selectedVariant?.image} />
        </div>
```

yeni:

```tsx
        <div className="md:sticky md:top-[120px] md:self-start">
          <ProductGallery
            images={product.images.nodes}
            variantImage={selectedVariant?.image}
          />
        </div>
```

Dosyayı sil: `app/components/ProductImage.tsx`.

- [ ] **Step 3: Yetim CSS kuralını sil**

`app/styles/app.css`'ten kaldır (artık `.product-image` kullanan yok):

```css
.product-image img {
  height: auto;
  width: 100%;
}
```

Not: `.product`, `.product h1`, `.product-main` kuralları **önceden beri** kullanımsız (route Tailwind kullanıyor) — bu plan onlara dokunmaz; rapor sonunda kullanıcıya not edilir.

- [ ] **Step 4: Typecheck + görsel kontrol**

Çalıştır: `npm run typecheck` → PASS (ProductImage import kalmadığını da kanıtlar).
Dev server'da: ≥2 görselli üründe thumbnail şeridi; tıklayınca büyük görsel değişir; büyük görsele tıkla → lightbox; ESC/dış tıklama kapatır; tek görselli üründe şerit yok.

- [ ] **Step 5: Commit**

```bash
git add app/components/folia/ProductGallery.tsx "app/routes/(\$locale).products.\$handle.tsx" app/styles/app.css
git rm app/components/ProductImage.tsx
git commit -m "feat(pdp): image gallery with thumbnails and lightbox"
```

---

### Task 5: ProductForm Folia restyle + adet seçici

**Files:**
- Modify: `app/components/ProductForm.tsx` (tam yeniden yazım)
- Modify: `app/routes/($locale).products.$handle.tsx` (quantity state)
- Modify: `app/styles/app.css` (`.product-options*` + `.product-option-label-swatch` kuralları, ~satır 638–660)

**Interfaces:**
- Consumes: `AddToCartButton({className?, disabled, lines, onClick})` (mevcut, `className` destekli).
- Produces: `ProductForm({productOptions, selectedVariant, quantity, onQuantityChange})` — yeni iki prop. Adet butonları `aria-label="Adedi azalt"` / `"Adedi artır"` (Task 7 sticky bar aynı `quantity`'yi, Task 8 e2e bu label'ları kullanır). Route'ta `const [quantity, setQuantity] = useState(1)`.

- [ ] **Step 1: ProductForm'u yeniden yaz**

`app/components/ProductForm.tsx` tam içerik:

```tsx
import {Link, useNavigate} from 'react-router';
import {type MappedProductOptions} from '@shopify/hydrogen';
import type {
  Maybe,
  ProductOptionValueSwatch,
} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import type {ProductFragment} from 'storefrontapi.generated';

export function ProductForm({
  productOptions,
  selectedVariant,
  quantity,
  onQuantityChange,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}) {
  const navigate = useNavigate();
  const {open} = useAside();
  const inStock = !!selectedVariant?.availableForSale;

  return (
    <div>
      {productOptions.map((option) => {
        // If there is only a single value in the option values, don't display the option
        if (option.optionValues.length === 1) return null;

        return (
          <div className="mb-5" key={option.name}>
            <h5 className="mb-2 font-sans text-[12px] font-semibold uppercase tracking-[0.15em] text-folia-mist">
              {option.name}
            </h5>
            <div className="flex flex-wrap items-center gap-2">
              {option.optionValues.map((value) => {
                const {
                  name,
                  handle,
                  variantUriQuery,
                  selected,
                  available,
                  exists,
                  isDifferentProduct,
                  swatch,
                } = value;
                const hasSwatch = !!(
                  swatch?.color || swatch?.image?.previewImage?.url
                );
                const optionClass = hasSwatch
                  ? `flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      selected
                        ? 'border-folia-ink ring-1 ring-folia-ink ring-offset-2'
                        : 'border-neutral-300 hover:border-folia-ink'
                    } ${available ? '' : 'opacity-30'}`
                  : `border px-4 py-2 font-sans text-[13px] transition ${
                      selected
                        ? 'border-folia-ink bg-folia-ink text-white'
                        : 'border-neutral-300 hover:border-folia-ink'
                    } ${available ? '' : 'opacity-30'}`;

                if (isDifferentProduct) {
                  // SEO
                  // When the variant is a combined listing child product
                  // that leads to a different url, we need to render it
                  // as an anchor tag
                  return (
                    <Link
                      className={optionClass}
                      key={option.name + name}
                      prefetch="intent"
                      preventScrollReset
                      replace
                      to={`/products/${handle}?${variantUriQuery}`}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </Link>
                  );
                } else {
                  // SEO
                  // When the variant is an update to the search param,
                  // render it as a button with javascript navigating to
                  // the variant so that SEO bots do not index these as
                  // duplicated links
                  return (
                    <button
                      type="button"
                      className={optionClass}
                      key={option.name + name}
                      disabled={!exists}
                      onClick={() => {
                        if (!selected) {
                          void navigate(`?${variantUriQuery}`, {
                            replace: true,
                            preventScrollReset: true,
                          });
                        }
                      }}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </button>
                  );
                }
              })}
            </div>
          </div>
        );
      })}

      <div className="flex items-stretch gap-3">
        <div className="flex items-center border border-neutral-300">
          <button
            type="button"
            aria-label="Adedi azalt"
            disabled={!inStock || quantity <= 1}
            className="flex h-full w-11 items-center justify-center text-[16px] transition hover:bg-neutral-50 disabled:opacity-30"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          >
            &#8722;
          </button>
          <span className="w-10 text-center font-sans text-[15px] tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Adedi artır"
            disabled={!inStock}
            className="flex h-full w-11 items-center justify-center text-[16px] transition hover:bg-neutral-50 disabled:opacity-30"
            onClick={() => onQuantityChange(quantity + 1)}
          >
            +
          </button>
        </div>
        <AddToCartButton
          disabled={!selectedVariant || !inStock}
          className="folia-shine flex-1 bg-folia-teal px-8 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => {
            open('cart');
          }}
          lines={
            selectedVariant
              ? [
                  {
                    merchandiseId: selectedVariant.id,
                    quantity,
                    selectedVariant,
                  },
                ]
              : []
          }
        >
          {inStock ? 'Sepete Ekle' : 'Tükendi'}
        </AddToCartButton>
      </div>
    </div>
  );
}

function ProductOptionSwatch({
  swatch,
  name,
}: {
  swatch?: Maybe<ProductOptionValueSwatch> | undefined;
  name: string;
}) {
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;

  if (!image && !color) return name;

  return (
    <span
      aria-label={name}
      className="block h-7 w-7 overflow-hidden rounded-full"
      style={{backgroundColor: color || 'transparent'}}
    >
      {!!image && (
        <img src={image} alt={name} className="h-full w-full object-cover" />
      )}
    </span>
  );
}
```

Davranış birebir korunur: tek değerli seçenek gizli, combined-listing `Link`, `?variantUriQuery` navigasyonu, `!exists` disabled, stok-yok soluk.

- [ ] **Step 2: Route'ta quantity state**

React import'unu genişlet — eski:

```tsx
import {Suspense, useEffect} from 'react';
```

yeni:

```tsx
import {Suspense, useEffect, useState} from 'react';
```

`Product` bileşeninde `useSelectedOptionInUrlParam(...)` satırından sonra:

```tsx
  const [quantity, setQuantity] = useState(1);
```

ProductForm çağrısını güncelle — eski:

```tsx
            <ProductForm
              productOptions={productOptions}
              selectedVariant={selectedVariant}
            />
```

yeni:

```tsx
            <ProductForm
              productOptions={productOptions}
              selectedVariant={selectedVariant}
              quantity={quantity}
              onQuantityChange={setQuantity}
            />
```

- [ ] **Step 3: Yetim skeleton CSS'i sil**

`app/styles/app.css`'ten şu blokları kaldır (kullanıcıları bu task ile bitti):

```css
.product-options-grid {
  display: flex;
  flex-wrap: wrap;
  grid-gap: 0.75rem;
}

.product-options-item,
.product-options-item:disabled {
  padding: 0.25rem 0.5rem;
  background-color: transparent;
  font-size: 1rem;
  font-family: inherit;
}

.product-option-label-swatch {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0.25rem 0;
}

.product-option-label-swatch img {
  width: 100%;
}
```

- [ ] **Step 4: Typecheck + görsel kontrol**

Çalıştır: `npm run typecheck` → PASS.
Dev server'da çok varyantlı üründe: pill/swatch seçimi URL param'ı günceller, görsel değişir; adet `− / +` çalışır (min 1); Sepete Ekle seçilen adedi ekler (cart drawer'da adet doğru).

- [ ] **Step 5: Commit**

```bash
git add app/components/ProductForm.tsx "app/routes/(\$locale).products.\$handle.tsx" app/styles/app.css
git commit -m "feat(pdp): Folia variant selector styling and quantity stepper"
```

---

### Task 6: Akordeon içerik bölümleri

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx`

**Interfaces:**
- Consumes: `product.descriptionHtml`, `product.careGuide?.value` (Task 1).
- Produces: route-yerel `ProductAccordion({title, defaultOpen?, children})`.

- [ ] **Step 1: ProductAccordion bileşenini route dosyasına ekle**

`ProductRatingRow`'un üstüne:

```tsx
function ProductAccordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group border-b border-neutral-200" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-[16px] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden="true"
          className="text-[20px] font-normal text-folia-mist transition-transform duration-200 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-5 font-sans text-[15px] leading-relaxed text-neutral-700">
        {children}
      </div>
    </details>
  );
}
```

- [ ] **Step 2: Açıklama bloğunu akordeonlarla değiştir**

`react-router` import'una `Link` ekle (satır 2):

```tsx
import {redirect, useLoaderData, Await, Link} from 'react-router';
```

Eski açıklama bloğunu kaldır:

```tsx
          {descriptionHtml && (
            <div className="mt-8">
              <h2 className="mb-3 font-display text-[18px] font-semibold">
                Ürün Açıklaması
              </h2>
              <div
                className="prose-folia font-sans text-[15px] leading-relaxed text-neutral-700"
                dangerouslySetInnerHTML={{__html: descriptionHtml}}
              />
            </div>
          )}
```

Yerine (güven listesi `<ul>`'unun hemen altına):

```tsx
          <div className="mt-8 border-t border-neutral-200">
            {descriptionHtml ? (
              <ProductAccordion title="Ürün Açıklaması" defaultOpen>
                <div
                  className="prose-folia"
                  dangerouslySetInnerHTML={{__html: descriptionHtml}}
                />
              </ProductAccordion>
            ) : null}
            {product.careGuide?.value ? (
              <ProductAccordion title="Bakım Rehberi">
                <p className="whitespace-pre-line">{product.careGuide.value}</p>
              </ProductAccordion>
            ) : null}
            <ProductAccordion title="Kargo & İade">
              <p>
                Siparişler 1–3 iş günü içinde kargoya verilir; ₺2.500 üzeri
                siparişlerde kargo ücretsizdir. Canlı bitkiler özel korumalı
                ambalajla gönderilir.
              </p>
              <p className="mt-2">
                Teslimattan sonra 30 gün memnuniyet garantisi geçerlidir.
                Ayrıntılar için{' '}
                <Link
                  to="/kargo-ve-iade"
                  className="underline underline-offset-4"
                >
                  Kargo &amp; İade sayfamıza
                </Link>{' '}
                göz atın.
              </p>
            </ProductAccordion>
          </div>
```

Güven listesi (🌱/🚚/↩️ `<ul>`) olduğu gibi kalır; `border-y` sınıfı `border-t`'ye düşürülür ki akordeon üst çizgisiyle çift çizgi olmasın — eski:

```tsx
          <ul className="mt-8 grid gap-2 border-y border-neutral-100 py-5 font-sans text-[14px] text-folia-mist">
```

yeni:

```tsx
          <ul className="mt-8 grid gap-2 border-t border-neutral-100 py-5 font-sans text-[14px] text-folia-mist">
```

- [ ] **Step 3: Typecheck + görsel kontrol**

Çalıştır: `npm run typecheck` → PASS.
Dev server'da: Açıklama akordeonu açık gelir; `care_guide` metafield'ı yokken Bakım Rehberi bölümü hiç görünmez; Kargo & İade linki `/kargo-ve-iade`'ye gider; `+` işareti açılınca 45° döner.

- [ ] **Step 4: Commit**

```bash
git add "app/routes/(\$locale).products.\$handle.tsx"
git commit -m "feat(pdp): accordion sections for description, care guide, shipping"
```

---

### Task 7: Mobil yapışkan satın alma çubuğu

**Files:**
- Create: `app/components/folia/StickyBuyBar.tsx`
- Modify: `app/routes/($locale).products.$handle.tsx`

**Interfaces:**
- Consumes: `quantity` state (Task 5), `AddToCartButton`, `useAside`.
- Produces: `StickyBuyBar({watchRef, selectedVariant, title, quantity})`; `data-testid="sticky-buy-bar"` (Task 8 e2e kullanır).

- [ ] **Step 1: StickyBuyBar bileşenini yaz**

`app/components/folia/StickyBuyBar.tsx`:

```tsx
import {
  startTransition,
  useEffect,
  useState,
  type RefObject,
} from 'react';
import {Money} from '@shopify/hydrogen';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import type {ProductFragment} from 'storefrontapi.generated';

/**
 * Mobile-only bottom bar that slides in once the buy form leaves the
 * viewport. Shares the PDP quantity state so both CTAs add the same line.
 */
export function StickyBuyBar({
  watchRef,
  selectedVariant,
  title,
  quantity,
}: {
  watchRef: RefObject<HTMLDivElement | null>;
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  title: string;
  quantity: number;
}) {
  const [show, setShow] = useState(false);
  const {open} = useAside();

  useEffect(() => {
    const el = watchRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      startTransition(() => setShow(!entry.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, [watchRef]);

  const inStock = !!selectedVariant?.availableForSale;

  return (
    <div
      data-testid="sticky-buy-bar"
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 transition-transform duration-300 md:hidden ${
        show ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[14px] font-semibold">
          {title}
        </p>
        {selectedVariant?.price && (
          <Money
            as="span"
            className="font-sans text-[14px] text-folia-mist"
            data={selectedVariant.price}
          />
        )}
      </div>
      <AddToCartButton
        disabled={!selectedVariant || !inStock}
        className="folia-shine bg-folia-teal px-6 py-3 font-sans text-[12px] font-semibold tracking-[0.15em] text-white disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => open('cart')}
        lines={
          selectedVariant
            ? [{merchandiseId: selectedVariant.id, quantity, selectedVariant}]
            : []
        }
      >
        {inStock ? 'Sepete Ekle' : 'Tükendi'}
      </AddToCartButton>
    </div>
  );
}
```

- [ ] **Step 2: Route'a bağla**

React import'una `useRef` ekle:

```tsx
import {Suspense, useEffect, useRef, useState} from 'react';
```

Import ekle:

```tsx
import {StickyBuyBar} from '~/components/folia/StickyBuyBar';
```

`Product` bileşeninde `quantity` state'inin altına:

```tsx
  const buyBoxRef = useRef<HTMLDivElement>(null);
```

ProductForm sarmalayıcısına ref ver — eski:

```tsx
          <div className="mt-6">
```

yeni:

```tsx
          <div className="mt-6" ref={buyBoxRef}>
```

`<RecentlyViewed excludeId={product.id} />` satırından sonra (kapanış `</div>`'den önce):

```tsx
      <StickyBuyBar
        watchRef={buyBoxRef}
        selectedVariant={selectedVariant}
        title={title}
        quantity={quantity}
      />
```

DOM sırası notu: bar en sonda render edilir → mevcut e2e'nin `getByRole('button', {name:/sepete ekle/i}).first()` seçimi hâlâ form CTA'sını bulur.

- [ ] **Step 3: Typecheck + görsel kontrol**

Çalıştır: `npm run typecheck` → PASS.
Dev server'da mobil viewport (≤768px): form görünürken bar yok; form geçilince alttan kayarak gelir; Sepete Ekle seçili adedi ekler; hydration uyarısı yok (konsol temiz). Desktop'ta (`md:hidden`) hiç görünmez.

- [ ] **Step 4: Commit**

```bash
git add app/components/folia/StickyBuyBar.tsx "app/routes/(\$locale).products.\$handle.tsx"
git commit -m "feat(pdp): mobile sticky buy bar"
```

---

### Task 8: E2e testleri + tam doğrulama

**Files:**
- Create: `e2e/pdp.spec.ts`
- Test: tüm suite (`npm run test:e2e`)

**Interfaces:**
- Consumes: `data-testid="rating-row" | "gallery-thumb" | "gallery-main" | "sticky-buy-bar"`, adet butonu `aria-label="Adedi artır"`, cart sayfası `button[name="increase-quantity"]` (`value` = mevcut adet + 1).
- Produces: —

- [ ] **Step 1: PDP spec dosyasını yaz**

`e2e/pdp.spec.ts`:

```ts
import {test, expect, type Page} from '@playwright/test';

/**
 * Folia PDP redesign checks. Catalog-agnostic: always drives the first
 * product on /collections/all; data-dependent cases (multiple images,
 * reviews) skip when the catalog doesn't provide them.
 */

const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

async function waitForHydration(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
}

async function gotoFirstProduct(page: Page) {
  await page.goto('/collections/all');
  await page.locator('main a[href*="/products/"]').first().click();
  await expect(page).toHaveURL(/\/products\//);
}

test.describe('PDP (Folia redesign)', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('quantity selector adds the chosen amount to the cart', async ({
    page,
  }) => {
    await gotoFirstProduct(page);
    await waitForHydration(page);

    await page.getByRole('button', {name: 'Adedi artır'}).click();

    const addToCart = page
      .getByRole('button', {name: /sepete ekle/i})
      .first();
    await expect(addToCart).toBeEnabled();
    await addToCart.click();

    await expect
      .poll(() => page.evaluate(() => document.cookie), {timeout: 20_000})
      .toContain('cart');
    await page.goto('/cart');
    // The cart line's increase button carries value = quantity + 1, so
    // value "3" proves the line was added with quantity 2.
    await expect(
      page.locator('button[name="increase-quantity"]').first(),
    ).toHaveAttribute('value', '3', {timeout: 15_000});
  });

  test('gallery thumbnails switch the main image', async ({page}) => {
    await gotoFirstProduct(page);
    const thumbs = page.locator('[data-testid="gallery-thumb"]');
    const count = await thumbs.count();
    test.skip(count < 2, 'product has a single image');

    const mainSrc = () =>
      page
        .locator('[data-testid="gallery-main"] img')
        .first()
        .getAttribute('src');
    const before = await mainSrc();
    await thumbs.nth(1).click();
    await expect.poll(mainSrc).not.toBe(before);
  });

  test('rating row scrolls to the reviews section', async ({page}) => {
    await gotoFirstProduct(page);
    await waitForHydration(page);
    const row = page.locator('[data-testid="rating-row"]');
    test.skip((await row.count()) === 0, 'no reviews for this product');

    await row.click();
    await expect(page.locator('#reviews')).toBeInViewport();
  });

  test('mobile sticky buy bar appears after scrolling past the form', async ({
    page,
  }) => {
    await page.setViewportSize({width: 390, height: 844});
    await gotoFirstProduct(page);
    await waitForHydration(page);

    const bar = page.locator('[data-testid="sticky-buy-bar"]');
    await expect(bar).not.toBeInViewport();

    await page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight),
    );
    await expect(bar).toBeInViewport();
  });
});
```

- [ ] **Step 2: Tam doğrulama**

Sırayla çalıştır, hepsi geçmeli:

```bash
npm run codegen     # şema + üretilen tipler günceldir
npm run typecheck   # PASS
npm run lint        # PASS
npm run test:e2e    # mevcut suite + yeni 4 test (katalog verisi yoksa 2'si skip) — hepsi yeşil
```

Kırmızı test = önce testi değil davranışı düzelt (superpowers:systematic-debugging).

- [ ] **Step 3: Commit**

```bash
git add e2e/pdp.spec.ts
git commit -m "test(e2e): PDP quantity, gallery, rating row, sticky buy bar"
```

---

## Tamamlama sonrası

- Rapor: `.product`/`.product-main`/`.product h1` app.css kuralları önceden beri ölü — bu planda bilinçli dokunulmadı, kullanıcıya not edilir.
- `superpowers:verification-before-completion` → `superpowers:finishing-a-development-branch` (PR: `feat/pdp-redesign` → `main`).
