# Kendin Seç Bitki Toprağı Karışımı — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** "Kendin Seç" ürün sayfasını, kullanıcının ana torf + düzenleyici + gübre içeriklerini litreleriyle seçip sepete tek karışım olarak eklediği bir configurator'a dönüştürmek.

**Architecture:** Her içerik ayrı Shopify ürünü, litreler onun varyantları. Builder seçilen her içeriği ayrı cart line olarak ekler; line'lar `_mix_id` attribute'u ile gruplanır. Sepette bu grup tek kart olarak render edilir (Kaldır + Düzenle). Cart Transform / bundle kullanılmaz. Spec: `docs/superpowers/specs/2026-07-14-kendin-sec-toprak-karisimi-design.md`.

**Tech Stack:** Hydrogen (React Router 7 framework mode), Storefront API + GraphQL codegen, Tailwind v4, Playwright e2e.

## Global Constraints

- Sabitler tek kaynakta (`app/lib/soilMix.ts`), hardcode dağıtılmaz.
- `SOIL_MIX_HANDLE = 'kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi'`
- Collection handle'ları: `ana-torf`, `duzenleyici`, `gubre`. İçerik tag'i: `kendin-sec-icerik`. Litre option adı: `Litre`.
- Cart attribute'ları: `_mix_id` (müşteriye gizli, admin'de görünür), `Karışım Rolü` (herkese görünür).
- **Kullanıcıya görünen tüm metin Türkçe.** Thrown `Response`'lara Türkçe gövde ver.
- **Admin'de veri YOK.** Her sorgu boş/null dönebilir — tüm render yolları fallback-safe olmalı, crash yasak.
- `CartForm LinesAdd` line'ları `selectedVariant` içermeli (optimistic cart gereksinimi, CLAUDE.md).
- Route `+types` importları tam flat dosya adıyla: `./+types/($locale).products.$handle`.
- **Bu repoda unit test runner yok.** Test döngüsü = `npm run codegen` (GraphQL'i canlı şemaya karşı doğrular) → `npm run typecheck` → `npm run lint`, ve davranış doğrulaması için Playwright e2e (`npm run test:e2e`) veya dev-server üzerinde elle kontrol.
- Yeni `reset.css`/`app.css` element kuralı yok — sadece Tailwind utility sınıfları kullan.
- Commit mesajları normal (caveman değil), Conventional Commits.

---

### Task 1: Sabitler ve yardımcılar (`app/lib/soilMix.ts`)

Karışım mantığının tek kaynağı. Sonraki her task buradan tüketir.

**Files:**
- Create: `app/lib/soilMix.ts`

**Interfaces:**
- Produces:
  - `SOIL_MIX_HANDLE: string`, `SOIL_MIX_INGREDIENT_TAG: string`, `MIX_ID_ATTR: string`, `MIX_ROLE_ATTR: string`
  - `SOIL_MIX_GROUPS: readonly SoilMixGroup[]` — her grup `{key, handle, role, heading, description, multi, required}`
  - `SOIL_MIX_COLLECTION_HANDLES: string[]`
  - Tipler: `SoilMixVariant`, `SoilMixIngredient`, `MixSelection`, `SoilMixRole`, `MixPrefillEntry`
  - `getLineMixId(line): string | null`
  - `getLineRole(line): string | null`
  - `buildMixLines(selections: MixSelection[], mixId: string): OptimisticCartLineInput[]`
  - `groupLinesByMix<T>(lines: T[]): {mixGroups: Array<{mixId: string; lines: T[]}>; plainLines: T[]}`
  - `newMixId(): string`

- [ ] **Step 1: Dosyayı oluştur**

`app/lib/soilMix.ts`:

```ts
import type {OptimisticCartLineInput} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';

/** Handle of the merchant's "Kendin Seç" parent product. The PDP renders the
 * mix builder instead of the normal buy box for this handle. */
export const SOIL_MIX_HANDLE =
  'kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi';

/** Tag every ingredient product carries. Used to keep them out of catalog listings. */
export const SOIL_MIX_INGREDIENT_TAG = 'kendin-sec-icerik';

/** Hidden from the customer (leading underscore), still visible in the admin order. */
export const MIX_ID_ATTR = '_mix_id';
/** Visible to both customer and merchant. */
export const MIX_ROLE_ATTR = 'Karışım Rolü';

/** The variant option that carries the litre amount. */
export const SOIL_MIX_OPTION_NAME = 'Litre';

export type SoilMixGroup = {
  key: 'anaTorf' | 'duzenleyici' | 'gubre';
  handle: string;
  role: string;
  heading: string;
  description: string;
  /** Multiple ingredients selectable within the group. */
  multi: boolean;
  /** At least one selection needed before the mix can be added to the cart. */
  required: boolean;
};

export const SOIL_MIX_GROUPS: readonly SoilMixGroup[] = [
  {
    key: 'anaTorf',
    handle: 'ana-torf',
    role: 'Ana Torf',
    heading: '1. Ana Torf Yapısını Seçin',
    description: 'Temel toprak yapısını belirleyerek başlayın.',
    multi: false,
    required: true,
  },
  {
    key: 'duzenleyici',
    handle: 'duzenleyici',
    role: 'Düzenleyici',
    heading: '2. Toprak Düzenleyiciler',
    description:
      'Toprak yapısını geliştirmek ve besin dengesini sağlamak için (isteğe bağlı).',
    multi: true,
    required: false,
  },
  {
    key: 'gubre',
    handle: 'gubre',
    role: 'Gübre',
    heading: '3. Organik Gübre ve Bitki Besinleri',
    description:
      'Bitkinizin beslenmesini desteklemek için ekleyebileceğiniz seçenekler (isteğe bağlı).',
    multi: true,
    required: false,
  },
] as const;

export const SOIL_MIX_COLLECTION_HANDLES: string[] = SOIL_MIX_GROUPS.map(
  (group) => group.handle,
);

export type SoilMixRole = string;

/** Structural shape every ingredient variant fragment satisfies. */
export type SoilMixVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: {amount: string; currencyCode: CurrencyCode};
  selectedOptions: Array<{name: string; value: string}>;
};

/** Structural shape every ingredient product fragment satisfies. */
export type SoilMixIngredient = {
  id: string;
  handle: string;
  title: string;
  featuredImage?: {
    id?: string | null;
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  variants: {nodes: SoilMixVariant[]};
};

export type MixSelection = {
  role: SoilMixRole;
  product: SoilMixIngredient;
  variant: SoilMixVariant;
};

/** Reconstructed from cart lines when editing an existing mix. */
export type MixPrefillEntry = {
  role: SoilMixRole;
  productId: string;
  variantId: string;
};

type WithAttributes = {
  attributes?: Array<{key: string; value?: string | null}> | null;
};

export function getLineMixId(line: WithAttributes): string | null {
  return line.attributes?.find((a) => a.key === MIX_ID_ATTR)?.value ?? null;
}

export function getLineRole(line: WithAttributes): string | null {
  return line.attributes?.find((a) => a.key === MIX_ROLE_ATTR)?.value ?? null;
}

export function newMixId(): string {
  return crypto.randomUUID().slice(0, 8);
}

/**
 * One cart line per selected ingredient. `selectedVariant` is required by
 * useOptimisticCart — without it the optimistic line never renders.
 */
export function buildMixLines(
  selections: MixSelection[],
  mixId: string,
): OptimisticCartLineInput[] {
  return selections.map(({role, product, variant}) => ({
    merchandiseId: variant.id,
    quantity: 1,
    attributes: [
      {key: MIX_ID_ATTR, value: mixId},
      {key: MIX_ROLE_ATTR, value: role},
    ],
    selectedVariant: {
      ...variant,
      product: {
        id: product.id,
        handle: product.handle,
        title: product.title,
      },
      image: product.featuredImage ?? null,
    },
  }));
}

/**
 * Splits cart lines into mix groups (lines sharing a `_mix_id`) and plain lines.
 * Group order follows first appearance so the cart does not reshuffle on updates.
 */
export function groupLinesByMix<T extends WithAttributes>(
  lines: T[],
): {mixGroups: Array<{mixId: string; lines: T[]}>; plainLines: T[]} {
  const mixGroups: Array<{mixId: string; lines: T[]}> = [];
  const byId = new Map<string, {mixId: string; lines: T[]}>();
  const plainLines: T[] = [];

  for (const line of lines) {
    const mixId = getLineMixId(line);
    if (!mixId) {
      plainLines.push(line);
      continue;
    }
    let group = byId.get(mixId);
    if (!group) {
      group = {mixId, lines: []};
      byId.set(mixId, group);
      mixGroups.push(group);
    }
    group.lines.push(line);
  }

  return {mixGroups, plainLines};
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: PASS, hata yok. (`crypto.randomUUID` Workers + tarayıcı runtime'ında mevcut.)

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: `app/lib/soilMix.ts` için hata yok.

- [ ] **Step 4: Commit**

```bash
git add app/lib/soilMix.ts
git commit -m "feat(soil-mix): add mix constants, types and cart line helpers"
```

---

### Task 2: İçerik collection sorgusu + PDP kapısı

PDP, soil-mix handle'ında 3 içerik collection'ını yükler ve builder'ı render eder. Bu task'ta builder yer tutucu (placeholder) — dolusu Task 3'te.

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx`

**Interfaces:**
- Consumes: `SOIL_MIX_HANDLE`, `SOIL_MIX_GROUPS`, `SoilMixIngredient` (Task 1)
- Produces:
  - Loader dönüşüne `soilMix: {groups: Array<{key, heading, description, multi, required, role, ingredients: SoilMixIngredient[]}>} | null` eklenir
  - `SOIL_MIX_COLLECTIONS_QUERY` (bu dosyada, `#graphql`)

- [ ] **Step 1: Sorguyu ekle**

`app/routes/($locale).products.$handle.tsx` — dosyanın sonuna, `PRODUCT_RECOMMENDATIONS_QUERY`'nin altına:

```ts
const SOIL_MIX_INGREDIENT_FRAGMENT = `#graphql
  fragment SoilMixIngredient on Product {
    id
    handle
    title
    featuredImage {
      id
      url
      altText
      width
      height
    }
    variants(first: 20) {
      nodes {
        id
        title
        availableForSale
        price {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
      }
    }
  }
` as const;

const SOIL_MIX_COLLECTIONS_QUERY = `#graphql
  query SoilMixCollections(
    $country: CountryCode
    $language: LanguageCode
    $anaTorf: String!
    $duzenleyici: String!
    $gubre: String!
  ) @inContext(country: $country, language: $language) {
    anaTorf: collection(handle: $anaTorf) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
    duzenleyici: collection(handle: $duzenleyici) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
    gubre: collection(handle: $gubre) {
      products(first: 50) {
        nodes {
          ...SoilMixIngredient
        }
      }
    }
  }
  ${SOIL_MIX_INGREDIENT_FRAGMENT}
` as const;
```

- [ ] **Step 2: Loader'da soil-mix verisini yükle**

Aynı dosyada, import bloğuna ekle:

```ts
import {
  SOIL_MIX_HANDLE,
  SOIL_MIX_GROUPS,
  type SoilMixIngredient,
} from '~/lib/soilMix';
```

`loadCriticalData` içinde, `redirectIfHandleIsLocalized(...)` çağrısından **sonra**, `return` bloğundan **önce** ekle:

```ts
  // The "Kendin Seç" product renders a mix builder instead of a buy box. Its
  // ingredients live in three merchant-managed collections. Collections may not
  // exist yet — every branch below tolerates null.
  const soilMix =
    handle === SOIL_MIX_HANDLE
      ? await loadSoilMixGroups(context)
      : null;
```

`return` bloğunu güncelle:

```ts
  return {
    product,
    recommended,
    reviews,
    soilMix,
  };
```

Aynı dosyada, `loadDeferredData` fonksiyonundan sonra yeni fonksiyon:

```ts
/**
 * Loads the three ingredient collections for the mix builder. Returns null when
 * the query fails outright; individual groups fall back to an empty ingredient
 * list when their collection does not exist yet.
 */
async function loadSoilMixGroups(context: Route.LoaderArgs['context']) {
  const handles = Object.fromEntries(
    SOIL_MIX_GROUPS.map((group) => [group.key, group.handle]),
  ) as {anaTorf: string; duzenleyici: string; gubre: string};

  const data = await context.storefront
    .query(SOIL_MIX_COLLECTIONS_QUERY, {variables: handles})
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  if (!data) return null;

  return {
    groups: SOIL_MIX_GROUPS.map((group) => ({
      key: group.key,
      role: group.role,
      heading: group.heading,
      description: group.description,
      multi: group.multi,
      required: group.required,
      ingredients: (data[group.key]?.products.nodes ??
        []) as SoilMixIngredient[],
    })),
  };
}
```

- [ ] **Step 3: Component'te kapıyı kur**

`export default function Product()` içinde, `const {product, recommended, reviews} = useLoaderData<typeof loader>();` satırını değiştir:

```ts
  const {product, recommended, reviews, soilMix} = useLoaderData<typeof loader>();
```

Aynı fonksiyonda, `<div className="mt-6" ref={buyBoxRef}>` bloğunu şununla değiştir:

```tsx
          <div className="mt-6" ref={buyBoxRef}>
            {soilMix ? (
              <p className="font-sans text-[15px] text-folia-mist">
                Karışım oluşturucu yükleniyor…
              </p>
            ) : (
              <ProductForm
                productOptions={productOptions}
                selectedVariant={selectedVariant}
                quantity={quantity}
                onQuantityChange={setQuantity}
              />
            )}
          </div>
```

Ayrıca `<StickyBuyBar .../>` render'ını koşullu yap — karışım ürününde tek varyantlı sticky bar anlamsız:

```tsx
      {soilMix ? null : (
        <StickyBuyBar
          watchRef={buyBoxRef}
          selectedVariant={selectedVariant}
          title={title}
          quantity={quantity}
        />
      )}
```

- [ ] **Step 4: Codegen — GraphQL'i canlı şemaya karşı doğrula**

Run: `npm run codegen`
Expected: PASS. `storefrontapi.generated.d.ts` içinde `SoilMixCollectionsQuery` tipi belirir. Hata alırsan sorgu alan adları şemayla uyuşmuyordur — hata mesajındaki alanı düzelt.

- [ ] **Step 5: Typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 6: Dev server'da doğrula**

Run: `npm run dev`
Aç: `http://localhost:3000/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi`
Expected: Sayfa 200 döner, buy box yerine "Karışım oluşturucu yükleniyor…" görünür, **konsol hatası yok**. (Collection'lar admin'de yok → `soilMix.groups` hepsi boş `ingredients` ile döner; crash olmamalı.)
Başka bir ürün aç (örn. `/collections/all`'dan herhangi biri): normal buy box değişmeden çalışmalı.

- [ ] **Step 7: Commit**

```bash
git add app/routes/'($locale).products.$handle.tsx'
git commit -m "feat(soil-mix): load ingredient collections and gate the mix PDP"
```

---

### Task 3: `SoilMixBuilder` — configurator UI + sepete ekleme

**Files:**
- Create: `app/components/folia/SoilMixBuilder.tsx`
- Modify: `app/routes/($locale).products.$handle.tsx` (placeholder yerine gerçek component)

**Interfaces:**
- Consumes: `SOIL_MIX_GROUPS`, `SoilMixIngredient`, `SoilMixVariant`, `MixSelection`, `buildMixLines`, `newMixId`, `SOIL_MIX_OPTION_NAME` (Task 1); loader'ın `soilMix` şekli (Task 2)
- Produces: `<SoilMixBuilder groups={...} />` — `groups` Task 2 loader'ının `soilMix.groups` dizisi

- [ ] **Step 1: Component'i oluştur**

`app/components/folia/SoilMixBuilder.tsx`:

```tsx
import {useMemo, useState} from 'react';
import {Money, Image, CartForm} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {
  buildMixLines,
  newMixId,
  SOIL_MIX_OPTION_NAME,
  type MixSelection,
  type SoilMixIngredient,
  type SoilMixVariant,
} from '~/lib/soilMix';

export type SoilMixBuilderGroup = {
  key: string;
  role: string;
  heading: string;
  description: string;
  multi: boolean;
  required: boolean;
  ingredients: SoilMixIngredient[];
};

/** productId -> variantId. A product is selected exactly when it has an entry. */
type GroupSelection = Record<string, string>;

/**
 * Lets the customer assemble a soil mix: one main peat plus optional amendments
 * and fertilisers, each with its own litre variant. Adding to the cart creates
 * one cart line per ingredient, tied together by a shared `_mix_id`.
 */
export function SoilMixBuilder({groups}: {groups: SoilMixBuilderGroup[]}) {
  const [selection, setSelection] = useState<Record<string, GroupSelection>>({});

  const selections = useMemo<MixSelection[]>(() => {
    const out: MixSelection[] = [];
    for (const group of groups) {
      const picked = selection[group.key] ?? {};
      for (const product of group.ingredients) {
        const variantId = picked[product.id];
        if (!variantId) continue;
        const variant = product.variants.nodes.find((v) => v.id === variantId);
        if (variant) out.push({role: group.role, product, variant});
      }
    }
    return out;
  }, [groups, selection]);

  const total = useMemo(() => {
    return selections.reduce(
      (sum, {variant}) => sum + Number(variant.price.amount),
      0,
    );
  }, [selections]);

  const currencyCode: CurrencyCode | undefined =
    selections[0]?.variant.price.currencyCode;

  const missingRequired = groups.filter(
    (group) =>
      group.required &&
      group.ingredients.length > 0 &&
      Object.keys(selection[group.key] ?? {}).length === 0,
  );

  const hasAnyIngredient = groups.some((group) => group.ingredients.length > 0);
  const canSubmit = selections.length > 0 && missingRequired.length === 0;

  function toggle(group: SoilMixBuilderGroup, product: SoilMixIngredient) {
    setSelection((prev) => {
      const picked = {...(prev[group.key] ?? {})};
      if (picked[product.id]) {
        delete picked[product.id];
      } else {
        const firstAvailable =
          product.variants.nodes.find((v) => v.availableForSale) ??
          product.variants.nodes[0];
        if (!firstAvailable) return prev;
        if (!group.multi) {
          return {...prev, [group.key]: {[product.id]: firstAvailable.id}};
        }
        picked[product.id] = firstAvailable.id;
      }
      return {...prev, [group.key]: picked};
    });
  }

  function setVariant(
    group: SoilMixBuilderGroup,
    product: SoilMixIngredient,
    variantId: string,
  ) {
    setSelection((prev) => ({
      ...prev,
      [group.key]: {...(prev[group.key] ?? {}), [product.id]: variantId},
    }));
  }

  if (!hasAnyIngredient) {
    return (
      <p className="font-sans text-[15px] leading-relaxed text-folia-mist">
        Karışım seçenekleri yakında eklenecek. Bu arada hazır toprak
        karışımlarımıza göz atabilirsin.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="font-display text-[18px] font-semibold">
            {group.heading}
          </h2>
          <p className="mt-1 font-sans text-[14px] text-folia-mist">
            {group.description}
          </p>
          {group.ingredients.length === 0 ? (
            <p className="mt-3 font-sans text-[14px] text-neutral-400">
              Bu grupta seçenek yakında.
            </p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {group.ingredients.map((product) => (
                <IngredientRow
                  key={product.id}
                  product={product}
                  group={group}
                  selectedVariantId={selection[group.key]?.[product.id]}
                  onToggle={() => toggle(group, product)}
                  onVariantChange={(variantId) =>
                    setVariant(group, product, variantId)
                  }
                />
              ))}
            </ul>
          )}
        </section>
      ))}

      <MixSummary
        selections={selections}
        total={total}
        currencyCode={currencyCode}
        canSubmit={canSubmit}
        missingRequiredLabel={missingRequired[0]?.role}
      />
    </div>
  );
}

function IngredientRow({
  product,
  group,
  selectedVariantId,
  onToggle,
  onVariantChange,
}: {
  product: SoilMixIngredient;
  group: SoilMixBuilderGroup;
  selectedVariantId?: string;
  onToggle: () => void;
  onVariantChange: (variantId: string) => void;
}) {
  const checked = Boolean(selectedVariantId);
  const variants = product.variants.nodes;
  const soldOut = variants.length > 0 && variants.every((v) => !v.availableForSale);
  const inputId = `mix-${group.key}-${product.id}`;

  return (
    <li
      className={
        'flex items-center gap-3 border p-3 transition-colors ' +
        (checked ? 'border-folia-teal bg-folia-teal/5' : 'border-neutral-200')
      }
    >
      <input
        id={inputId}
        type={group.multi ? 'checkbox' : 'radio'}
        name={`mix-group-${group.key}`}
        checked={checked}
        disabled={soldOut || variants.length === 0}
        onChange={onToggle}
        className="h-4 w-4 shrink-0 accent-folia-teal"
      />
      {product.featuredImage ? (
        <Image
          alt={product.featuredImage.altText || product.title}
          data={product.featuredImage}
          aspectRatio="1/1"
          height={56}
          width={56}
          loading="lazy"
          className="h-14 w-14 shrink-0 object-cover"
        />
      ) : null}
      <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
        <span className="block font-sans text-[14px] text-folia-ink">
          {product.title}
        </span>
        {soldOut ? (
          <span className="font-sans text-[12px] text-folia-terracotta">
            Stokta yok
          </span>
        ) : null}
      </label>
      {checked ? (
        <select
          aria-label={`${product.title} litre seçimi`}
          value={selectedVariantId}
          onChange={(event) => onVariantChange(event.target.value)}
          className="shrink-0 border border-neutral-300 bg-white px-2 py-1.5 font-sans text-base outline-none focus:border-folia-teal"
        >
          {variants.map((variant) => (
            <option
              key={variant.id}
              value={variant.id}
              disabled={!variant.availableForSale}
            >
              {litreLabel(variant)}
            </option>
          ))}
        </select>
      ) : null}
    </li>
  );
}

/** Prefers the `Litre` option value, falls back to the variant title. */
function litreLabel(variant: SoilMixVariant): string {
  const litre = variant.selectedOptions.find(
    (option) => option.name === SOIL_MIX_OPTION_NAME,
  );
  return litre?.value ?? variant.title;
}

function MixSummary({
  selections,
  total,
  currencyCode,
  canSubmit,
  missingRequiredLabel,
}: {
  selections: MixSelection[];
  total: number;
  currencyCode?: CurrencyCode;
  canSubmit: boolean;
  missingRequiredLabel?: string;
}) {
  // One id per mix draft. Regenerated on each successful add so the next mix
  // lands in its own cart group.
  const [mixId, setMixId] = useState(() => newMixId());
  const lines = useMemo(
    () => buildMixLines(selections, mixId),
    [selections, mixId],
  );

  return (
    <div className="border-t border-neutral-200 pt-6">
      {selections.length > 0 ? (
        <ul className="mb-4 grid gap-1 font-sans text-[14px] text-neutral-700">
          {selections.map(({product, variant}) => (
            <li key={variant.id} className="flex justify-between gap-4">
              <span className="min-w-0 truncate">
                {product.title} · {litreLabel(variant)}
              </span>
              <Money data={variant.price} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mb-4 flex items-center justify-between font-display text-[18px] font-semibold">
        <span>Toplam</span>
        {currencyCode ? (
          <Money data={{amount: String(total), currencyCode}} />
        ) : (
          <span>—</span>
        )}
      </div>

      {missingRequiredLabel ? (
        <p className="mb-3 font-sans text-[13px] text-folia-terracotta">
          Devam etmek için {missingRequiredLabel} seçmelisin.
        </p>
      ) : null}

      <CartForm route="/cart" action={CartForm.ACTIONS.LinesAdd} inputs={{lines}}>
        {(fetcher) => (
          <button
            // The submit reads the form's current DOM values, so this mix is
            // still posted under the old id; the new one starts the next draft.
            type="submit"
            disabled={!canSubmit || fetcher.state !== 'idle'}
            onClick={() => setMixId(newMixId())}
            className="folia-shine w-full bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            SEPETE EKLE
          </button>
        )}
      </CartForm>
    </div>
  );
}
```

- [ ] **Step 2: PDP'ye bağla**

`app/routes/($locale).products.$handle.tsx` — import ekle:

```ts
import {SoilMixBuilder} from '~/components/folia/SoilMixBuilder';
```

Task 2'de koyduğun placeholder'ı değiştir:

```tsx
          <div className="mt-6" ref={buyBoxRef}>
            {soilMix ? (
              <SoilMixBuilder groups={soilMix.groups} />
            ) : (
              <ProductForm
                productOptions={productOptions}
                selectedVariant={selectedVariant}
                quantity={quantity}
                onQuantityChange={setQuantity}
              />
            )}
          </div>
```

- [ ] **Step 3: Typecheck + lint**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [ ] **Step 4: Dev server'da doğrula**

Run: `npm run dev`
Aç: `/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi`
Expected (admin boşken): "Karışım seçenekleri yakında eklenecek…" mesajı, konsol hatası yok.
Expected (admin'de veri varsa): 3 bölüm, seçince litre dropdown'ı belirir, toplam güncellenir, Ana Torf seçilmeden "SEPETE EKLE" disabled.

- [ ] **Step 5: Commit**

```bash
git add app/components/folia/SoilMixBuilder.tsx app/routes/'($locale).products.$handle.tsx'
git commit -m "feat(soil-mix): add mix builder UI with per-ingredient litre selection"
```

---

### Task 4: Sepette tek karışım kartı

**Files:**
- Create: `app/components/folia/SoilMixCartLine.tsx`
- Modify: `app/components/CartMain.tsx`

**Interfaces:**
- Consumes: `groupLinesByMix`, `getLineRole`, `SOIL_MIX_HANDLE`, `SOIL_MIX_OPTION_NAME` (Task 1); `CartLine` tipi (`~/components/CartLineItem`)
- Produces: `<SoilMixCartLine mixId={...} lines={...} layout={...} />`

- [ ] **Step 1: Kart component'ini oluştur**

`app/components/folia/SoilMixCartLine.tsx`:

```tsx
import {CartForm, Money} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartLayout} from '~/components/CartMain';
import type {CartLine} from '~/components/CartLineItem';
import {useAside} from '~/components/Aside';
import {
  SOIL_MIX_HANDLE,
  SOIL_MIX_OPTION_NAME,
  getLineRole,
} from '~/lib/soilMix';

/**
 * Renders one soil mix (a set of cart lines sharing a `_mix_id`) as a single
 * card, so the customer sees one product rather than a pile of ingredients.
 */
export function SoilMixCartLine({
  mixId,
  lines,
  layout,
}: {
  mixId: string;
  lines: CartLine[];
  layout: CartLayout;
}) {
  const {close} = useAside();
  const lineIds = lines.map((line) => line.id);
  const isOptimistic = lines.some((line) => line.isOptimistic);

  const currencyCode = lines[0]?.cost?.totalAmount?.currencyCode;
  const total = lines.reduce(
    (sum, line) => sum + Number(line.cost?.totalAmount?.amount ?? 0),
    0,
  );

  return (
    <li className="py-5">
      <p className="font-display text-[15px] font-medium leading-snug">
        Kendin Seç Bitki Toprağı Karışımı
      </p>

      <ul className="mt-2 grid gap-1">
        {lines.map((line) => (
          <li
            key={line.id}
            className="flex justify-between gap-4 font-sans text-[13px] text-neutral-600"
          >
            <span className="min-w-0 truncate">
              {line.merchandise.product.title}
              {litreOf(line) ? ` · ${litreOf(line)}` : ''}
              {getLineRole(line) ? (
                <span className="text-neutral-400"> ({getLineRole(line)})</span>
              ) : null}
            </span>
            {line.cost?.totalAmount ? (
              <Money data={line.cost.totalAmount} />
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between font-sans text-[14px] text-folia-ink">
        <span>Toplam</span>
        {currencyCode ? (
          <Money data={{amount: String(total), currencyCode}} />
        ) : null}
      </div>

      <div className="mt-3 flex items-center gap-4">
        <Link
          to={`/products/${SOIL_MIX_HANDLE}?mix=${mixId}`}
          prefetch="intent"
          onClick={() => layout === 'aside' && close()}
          className="font-sans text-[12px] tracking-[0.1em] text-folia-mist underline-offset-4 transition hover:text-folia-teal hover:underline"
        >
          DÜZENLE
        </Link>
        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesRemove}
          inputs={{lineIds}}
        >
          <button
            type="submit"
            disabled={isOptimistic}
            className="font-sans text-[12px] tracking-[0.1em] text-folia-mist underline-offset-4 transition hover:text-folia-terracotta hover:underline disabled:opacity-30"
          >
            KALDIR
          </button>
        </CartForm>
      </div>
    </li>
  );
}

function litreOf(line: CartLine): string | null {
  return (
    line.merchandise.selectedOptions.find(
      (option) => option.name === SOIL_MIX_OPTION_NAME,
    )?.value ?? null
  );
}
```

- [ ] **Step 2: `CartMain`'i gruplamaya bağla**

`app/components/CartMain.tsx` — import ekle:

```ts
import {groupLinesByMix} from '~/lib/soilMix';
import {SoilMixCartLine} from '~/components/folia/SoilMixCartLine';
```

`rootLines` tanımından **sonra** ekle:

```ts
  // Lines that share a `_mix_id` are one customer-facing product ("Kendin Seç"),
  // so they collapse into a single card instead of one row per ingredient.
  const {mixGroups, plainLines} = groupLinesByMix(rootLines);
```

`<ul>` içindeki `rootLines.map(...)` bloğunu değiştir:

```tsx
          {mixGroups.map((group) => (
            <SoilMixCartLine
              key={group.mixId}
              mixId={group.mixId}
              lines={group.lines}
              layout={layout}
            />
          ))}
          {plainLines.map((line) => (
            <CartLineItem
              key={line.id}
              line={line}
              layout={layout}
              childrenMap={childrenMap}
            />
          ))}
```

- [ ] **Step 3: Typecheck + lint**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [ ] **Step 4: Dev server'da doğrula**

Run: `npm run dev`
Normal bir ürünü sepete ekle → sepet çekmecesi eskisi gibi görünmeli (mix'siz line'lar bozulmadı). Bu, admin'de veri yokken doğrulanabilen kritik regresyon kontrolü.
Expected: Sepet normal render, konsol hatası yok.

- [ ] **Step 5: Commit**

```bash
git add app/components/folia/SoilMixCartLine.tsx app/components/CartMain.tsx
git commit -m "feat(soil-mix): render grouped mix lines as a single cart card"
```

---

### Task 5: Düzenleme akışı (`?mix` prefill + güncelleme action'ı)

**Files:**
- Modify: `app/routes/($locale).products.$handle.tsx` (prefill loader + action)
- Modify: `app/components/folia/SoilMixBuilder.tsx` (edit modu)

**Interfaces:**
- Consumes: `getLineMixId`, `getLineRole`, `MixPrefillEntry`, `buildMixLines` (Task 1)
- Produces:
  - Loader dönüşüne `editMix: {mixId: string; lineIds: string[]; entries: MixPrefillEntry[]} | null`
  - Route `action` — form input `soilMixUpdate` = JSON `{mixId, removeLineIds, lines}`
  - `<SoilMixBuilder groups={...} editMix={...} />`

- [ ] **Step 1: Loader'da prefill'i oku**

`app/routes/($locale).products.$handle.tsx` — importa ekle:

```ts
import {
  SOIL_MIX_HANDLE,
  SOIL_MIX_GROUPS,
  getLineMixId,
  getLineRole,
  buildMixLines,
  type SoilMixIngredient,
  type MixPrefillEntry,
} from '~/lib/soilMix';
```

`loadCriticalData` içinde `soilMix` satırından sonra ekle:

```ts
  const editMix =
    handle === SOIL_MIX_HANDLE
      ? await loadEditMix(context, request)
      : null;
```

`return` bloğunu güncelle:

```ts
  return {
    product,
    recommended,
    reviews,
    soilMix,
    editMix,
  };
```

`loadSoilMixGroups`'tan sonra yeni fonksiyon:

```ts
/**
 * When the cart card links back with `?mix=<id>`, rebuild that mix's selection
 * from its cart lines so the builder opens pre-filled.
 */
async function loadEditMix(
  context: Route.LoaderArgs['context'],
  request: Request,
) {
  const mixId = new URL(request.url).searchParams.get('mix');
  if (!mixId) return null;

  const cart = await context.cart.get().catch(() => null);
  const lines = (cart?.lines?.nodes ?? []).filter(
    (line) => getLineMixId(line) === mixId,
  );
  if (!lines.length) return null;

  const entries: MixPrefillEntry[] = [];
  const lineIds: string[] = [];
  for (const line of lines) {
    const role = getLineRole(line);
    if (!role) continue;
    if (line.merchandise.__typename !== 'ProductVariant') continue;
    entries.push({
      role,
      productId: line.merchandise.product.id,
      variantId: line.merchandise.id,
    });
    lineIds.push(line.id);
  }

  return {mixId, lineIds, entries};
}
```

- [ ] **Step 2: Güncelleme action'ını ekle**

Aynı dosyada, `loader`'dan sonra:

```ts
/**
 * Updating a mix is remove-then-add: the old ingredient lines go, the new ones
 * come back under the same `_mix_id`. Two cart mutations cannot ride one
 * CartForm submit, so this route owns the action.
 */
export async function action({request, context}: Route.ActionArgs) {
  const formData = await request.formData();
  const raw = formData.get('soilMixUpdate');
  if (typeof raw !== 'string') {
    throw new Response('Geçersiz karışım güncellemesi', {status: 400});
  }

  const payload = JSON.parse(raw) as {
    removeLineIds: string[];
    lines: Array<{
      merchandiseId: string;
      quantity: number;
      attributes: Array<{key: string; value: string}>;
    }>;
  };

  if (payload.removeLineIds.length) {
    await context.cart.removeLines(payload.removeLineIds);
  }
  const result = await context.cart.addLines(payload.lines);

  const headers = context.cart.setCartId(result.cart.id);
  return data({ok: true}, {headers});
}
```

Import satırını güncelle (`data` ekle):

```ts
import {redirect, useLoaderData, Await, Link, data} from 'react-router';
```

- [ ] **Step 3: Builder'a edit modunu ekle**

`app/components/folia/SoilMixBuilder.tsx` — importa ekle:

```tsx
import {useFetcher} from 'react-router';
import type {MixPrefillEntry} from '~/lib/soilMix';
```

`SoilMixBuilder` imzasını ve başlangıç state'ini değiştir:

```tsx
export type SoilMixEdit = {
  mixId: string;
  lineIds: string[];
  entries: MixPrefillEntry[];
};

export function SoilMixBuilder({
  groups,
  editMix,
}: {
  groups: SoilMixBuilderGroup[];
  editMix?: SoilMixEdit | null;
}) {
  const [selection, setSelection] = useState<Record<string, GroupSelection>>(
    () => initialSelection(groups, editMix),
  );
```

Dosyaya yardımcı ekle (`litreLabel`'ın yanına):

```tsx
/** Maps a saved mix's cart lines back onto builder state. */
function initialSelection(
  groups: SoilMixBuilderGroup[],
  editMix?: SoilMixEdit | null,
): Record<string, GroupSelection> {
  if (!editMix) return {};
  const out: Record<string, GroupSelection> = {};
  for (const group of groups) {
    const picked: GroupSelection = {};
    for (const entry of editMix.entries) {
      if (entry.role !== group.role) continue;
      const product = group.ingredients.find((p) => p.id === entry.productId);
      if (!product) continue;
      const variant = product.variants.nodes.find(
        (v) => v.id === entry.variantId,
      );
      if (!variant) continue;
      picked[product.id] = variant.id;
    }
    if (Object.keys(picked).length) out[group.key] = picked;
  }
  return out;
}
```

`MixSummary` çağrısına `editMix` geç:

```tsx
      <MixSummary
        selections={selections}
        total={total}
        currencyCode={currencyCode}
        canSubmit={canSubmit}
        missingRequiredLabel={missingRequired[0]?.role}
        editMix={editMix}
      />
```

`MixSummary`'yi iki modlu yap — imzayı ve gövdesini değiştir:

```tsx
function MixSummary({
  selections,
  total,
  currencyCode,
  canSubmit,
  missingRequiredLabel,
  editMix,
}: {
  selections: MixSelection[];
  total: number;
  currencyCode?: CurrencyCode;
  canSubmit: boolean;
  missingRequiredLabel?: string;
  editMix?: SoilMixEdit | null;
}) {
  const [mixId, setMixId] = useState(() => editMix?.mixId ?? newMixId());
  const lines = useMemo(() => buildMixLines(selections, mixId), [selections, mixId]);
  const updateFetcher = useFetcher();
```

Özet listesi + toplam + uyarı bloğu **aynı kalır**. Sadece son `CartForm` bloğunu şununla değiştir:

```tsx
      {editMix ? (
        <updateFetcher.Form method="post">
          <input
            type="hidden"
            name="soilMixUpdate"
            value={JSON.stringify({
              mixId,
              removeLineIds: editMix.lineIds,
              // `selectedVariant` is client-only optimistic sugar; the server
              // action takes plain cart line inputs.
              lines: lines.map(({merchandiseId, quantity, attributes}) => ({
                merchandiseId,
                quantity,
                attributes,
              })),
            })}
          />
          <button
            type="submit"
            disabled={!canSubmit || updateFetcher.state !== 'idle'}
            className="folia-shine w-full bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            KARIŞIMI GÜNCELLE
          </button>
        </updateFetcher.Form>
      ) : (
        <CartForm route="/cart" action={CartForm.ACTIONS.LinesAdd} inputs={{lines}}>
          {(fetcher) => (
            <button
              type="submit"
              disabled={!canSubmit || fetcher.state !== 'idle'}
              onClick={() => setMixId(newMixId())}
              className="folia-shine w-full bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              SEPETE EKLE
            </button>
          )}
        </CartForm>
      )}
```

- [ ] **Step 4: PDP'de editMix'i geç**

`app/routes/($locale).products.$handle.tsx`:

```tsx
  const {product, recommended, reviews, soilMix, editMix} =
    useLoaderData<typeof loader>();
```

```tsx
            {soilMix ? (
              <SoilMixBuilder groups={soilMix.groups} editMix={editMix} />
            ) : (
```

- [ ] **Step 5: Typecheck + lint**

Run: `npm run typecheck && npm run lint`
Expected: PASS. `line.merchandise.__typename` hatası verirse `CART_QUERY_FRAGMENT`'e `__typename` gerekmez — `merchandise` zaten `... on ProductVariant` ile daraltılmıştır; o durumda `if (line.merchandise.__typename !== 'ProductVariant') continue;` satırını sil.

- [ ] **Step 6: Dev server'da doğrula (veri varsa)**

Admin'de en az 1 ana torf + 1 düzenleyici ürünü varsa:
1. Builder'dan karışım ekle → sepette tek kart.
2. "DÜZENLE" → PDP `?mix=<id>` ile açılır, seçimler **dolu** gelir.
3. Bir içerik ekle/çıkar → "KARIŞIMI GÜNCELLE" → sepette aynı kart güncel içerikle.
Expected: Kart tek kalır, `_mix_id` değişmez, eski line'lar kaybolur.
Veri yoksa: bu adımı atla, Task 7'deki admin kurulumundan sonra dön.

- [ ] **Step 7: Commit**

```bash
git add app/routes/'($locale).products.$handle.tsx' app/components/folia/SoilMixBuilder.tsx
git commit -m "feat(soil-mix): support editing a saved mix via ?mix prefill"
```

---

### Task 6: İçerikleri listelemelerden hariç tut

**Files:**
- Modify: `app/routes/($locale).collections.all.tsx`
- Modify: `app/routes/($locale).collections._index.tsx`
- Modify: `app/routes/($locale).collections.$handle.tsx`
- Modify: `app/routes/($locale).search.tsx`
- Modify: `app/components/folia/CollectionFilterBar.tsx`

**Interfaces:**
- Consumes: `SOIL_MIX_INGREDIENT_TAG`, `SOIL_MIX_COLLECTION_HANDLES`, `SOIL_MIX_HANDLE` (Task 1)

- [ ] **Step 1: Katalogdan çıkar (`collections.all.tsx`)**

`CATALOG_QUERY`'de `products(...)` argümanlarına `query: $query` ekle ve değişkeni tanımla:

```ts
const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $sortKey: ProductSortKeys
    $reverse: Boolean
    $query: String
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      sortKey: $sortKey,
      reverse: $reverse,
      query: $query
    ) {
```

Import ekle:

```ts
import {SOIL_MIX_INGREDIENT_TAG} from '~/lib/soilMix';
```

`loadCriticalData` içinde `CATALOG_QUERY` variables'ına ekle:

```ts
    storefront.query(CATALOG_QUERY, {
      variables: {
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        // Mix ingredients are building blocks, not standalone catalog products.
        query: `-tag:${SOIL_MIX_INGREDIENT_TAG}`,
        ...paginationVariables,
      },
    }),
```

- [ ] **Step 2: Kategori navigasyonundan çıkar (`CollectionFilterBar.tsx`)**

Import ekle:

```ts
import {SOIL_MIX_COLLECTION_HANDLES} from '~/lib/soilMix';
```

`CollectionFilterBar` gövdesinin başını değiştir:

```tsx
export function CollectionFilterBar({
  collections,
  activeHandle,
}: {
  collections: CategoryNavFragment[];
  activeHandle: string;
}) {
  // The three ingredient collections back the mix builder; they are not
  // browsable categories.
  const visible = collections.filter(
    (collection) => !SOIL_MIX_COLLECTION_HANDLES.includes(collection.handle),
  );

  if (!visible.length) return null;
```

Ve `collections.map` → `visible.map`:

```tsx
      {visible.map((collection) => (
```

- [ ] **Step 3: Koleksiyon listesinden çıkar (`collections._index.tsx`)**

Import ekle:

```ts
import {SOIL_MIX_COLLECTION_HANDLES} from '~/lib/soilMix';
```

`loadCriticalData`'nın `return`'ünü değiştir:

```ts
  return {
    collections: {
      ...collections,
      nodes: collections.nodes.filter(
        (collection) =>
          !SOIL_MIX_COLLECTION_HANDLES.includes(collection.handle),
      ),
    },
  };
```

- [ ] **Step 4: İçerik koleksiyonuna doğrudan erişimi yönlendir (`collections.$handle.tsx`)**

Import ekle:

```ts
import {SOIL_MIX_COLLECTION_HANDLES, SOIL_MIX_HANDLE} from '~/lib/soilMix';
```

Loader'ın (`loadCriticalData` ya da `loader`) handle kontrolünün hemen başına, Storefront sorgusundan **önce** ekle:

```ts
  // Ingredient collections exist only to feed the mix builder — send visitors
  // to the builder itself rather than a bare ingredient grid.
  if (handle && SOIL_MIX_COLLECTION_HANDLES.includes(handle)) {
    throw redirect(`/products/${SOIL_MIX_HANDLE}`);
  }
```

`redirect` import'u yoksa ekle: `import {redirect} from 'react-router';` (dosyada zaten `react-router` importu varsa oraya kat.)

- [ ] **Step 5: Aramadan çıkar (`search.tsx`)**

`search(query:)` full-text bir aramadır, `-tag:` DSL'ini **desteklemez**. Bu yüzden `tags` alanını çekip node'ları sunucuda filtreliyoruz.

**5a.** `SEARCH_PRODUCT_FRAGMENT` (satır ~108) alan listesine `tags` ekle — `title`'ın hemen altına:

```graphql
  fragment SearchProduct on Product {
    __typename
    handle
    id
    publishedAt
    title
    tags
    trackingParameters
    vendor
```

**5b.** `PREDICTIVE_SEARCH_PRODUCT_FRAGMENT` içindeki ürün fragment'ine de `tags` ekle (aynı şekilde, `title` altına).

**5c.** Import ekle:

```ts
import {SOIL_MIX_INGREDIENT_TAG} from '~/lib/soilMix';
```

**5d.** `regularSearch` (satır ~265) içinde, `if (!items) {...}` bloğundan **sonra**, `const total = ...` satırından **önce** ekle:

```ts
  // Mix ingredients are building blocks of the "Kendin Seç" product, not
  // standalone search results.
  const filteredItems = {
    ...items,
    products: {
      ...items.products,
      nodes: items.products.nodes.filter(
        (node) => !node.tags?.includes(SOIL_MIX_INGREDIENT_TAG),
      ),
    },
  };
```

Ardından `total` hesabını ve `return`'ü `filteredItems` üzerinden yap (filtreden sonra sayılmalı, yoksa "N sonuç" yanlış çıkar):

```ts
  const total = Object.values(filteredItems).reduce(
    (acc: number, {nodes}: {nodes: Array<unknown>}) => acc + nodes.length,
    0,
  );

  const error = errors
    ? errors.map(({message}: {message: string}) => message).join(', ')
    : undefined;

  return {type: 'regular', term, error, result: {total, items: filteredItems}};
```

**5e.** `predictiveSearch` (satır ~430) içinde, `if (!items) {...}` bloğundan **sonra**, `const total = ...` satırından **önce** ekle. Dikkat: predictive'de `items.products` bir **dizi**, connection değil:

```ts
  const filteredItems = {
    ...items,
    products: items.products.filter(
      (node) => !node.tags?.includes(SOIL_MIX_INGREDIENT_TAG),
    ),
  };
```

`total` hesabını `filteredItems` üzerinden yap ve fonksiyonun `return`'ünde `items` yerine `filteredItems` kullan:

```ts
  const total = Object.values(filteredItems).reduce(
    (acc: number, item: Array<unknown>) => acc + item.length,
    0,
  );
```

- [ ] **Step 6: Codegen + typecheck + lint**

Run: `npm run codegen && npm run typecheck && npm run lint`
Expected: PASS. `query: $query` şemada geçerli (Storefront `products` connection filter DSL'i destekler). `tags` alanı `Product` üzerinde mevcut.

- [ ] **Step 7: Dev server'da doğrula**

Run: `npm run dev`
- `/collections/all` → normal ürünler görünür, hata yok.
- `/collections` → 3 içerik collection'ı **listede yok** (admin'de oluşturulduysa).
- `/collections/ana-torf` → karışım PDP'sine redirect (admin'de oluşturulduysa).
- `/search?q=perlit` → içerik ürünleri **çıkmaz** (admin'de oluşturulduysa).
Admin boşken: hiçbiri crash etmemeli, `/collections/all` ve `/search` eskisi gibi çalışmalı.

- [ ] **Step 8: Commit**

```bash
git add app/routes/'($locale).collections.all.tsx' app/routes/'($locale).collections._index.tsx' app/routes/'($locale).collections.$handle.tsx' app/routes/'($locale).search.tsx' app/components/folia/CollectionFilterBar.tsx
git commit -m "feat(soil-mix): hide mix ingredients from catalog, nav and search"
```

---

### Task 7: Admin kurulum rehberi + e2e smoke testi

**Files:**
- Create: `docs/soil-mix-admin-setup.md`
- Create: `e2e/soil-mix.spec.ts`

**Interfaces:**
- Consumes: `SOIL_MIX_HANDLE` (Task 1)

- [ ] **Step 1: Admin rehberini yaz**

`docs/soil-mix-admin-setup.md`:

```markdown
# Kendin Seç Toprak Karışımı — Shopify Admin Kurulumu

Builder tamamen admin verisinden beslenir; kodda içerik/fiyat hardcode edilmez.
Aşağıdaki adımlar tamamlanmadan sayfa "Karışım seçenekleri yakında" gösterir.

## 1. İçerik ürünlerini oluştur

Her içerik ayrı bir üründür. Products → Add product.

- **Başlık:** içeriğin tam adı, örn. `Sphagnum Torf (0-15 mm)`
- **Variants:** tek option ekle — option adı **tam olarak** `Litre`
  (büyük/küçük harf dahil). Değerler: `5L`, `10L`, `20L` … (içeriğe göre değişebilir)
- Her varyanta **kendi fiyatını** gir. Litre başı fiyat içeriğe göre farklıdır.
- **Tags:** `kendin-sec-icerik` ekle. (Bu tag ürünü katalog/arama listelerinden gizler.)
- **Sales channels:** Headless/Storefront kanalına **publish et**. Publish edilmeyen
  ürün Storefront API'den dönmez, builder'da görünmez.

Girilecek içerikler:

- **Ana torf grubu:** Sphagnum Torf (0-15 mm), Sphagnum Torf (0-30 mm), Fibra Asidik
  Torf (pH 2.5-3.5), Turba Biomix Torf NPK 14-16-18 (0-10 mm), Cocopeat Torfu,
  Coco Husk Chips, Coco Fiber, Kırmızı "Lav" Pomza Kumu (0–4 mm), Kırmızı Pomza
  (4–8 mm), Beyaz Pomza (4–8 mm)
- **Düzenleyici grubu:** İnce Perlit (0.5–2.0 mm), Kalın Perlit (2.0–8.0 mm),
  Leonardit, Zeolit, Vermikülit, Sepiyolit, Bentonit, Meşe Odunu Külü, Tarım Kömürü
- **Gübre grubu:** Solucan Gübresi, Koyun Gübresi (Yanmış), Deniz Yosunu, Humus Pro Plus

## 2. Üç koleksiyonu oluştur

Collections → Create collection (manuel tip). Handle'ı **elle** ayarla
(Search engine listing → Edit → URL handle):

| Koleksiyon başlığı | Handle (zorunlu) | İçerik |
|---|---|---|
| Ana Torf | `ana-torf` | ana torf grubu ürünleri |
| Toprak Düzenleyiciler | `duzenleyici` | düzenleyici grubu ürünleri |
| Organik Gübre | `gubre` | gübre grubu ürünleri |

Handle birebir bu şekilde olmalı — kod bu üç handle'ı arar.
Koleksiyonları da Headless/Storefront kanalına publish et.

## 3. Parent ürünü doğrula

"Kendin Seç" ürününün handle'ı şu olmalı:

```
kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi
```

Products → ürünü aç → Search engine listing → URL handle. Farklıysa ya handle'ı
buna çevir ya da `app/lib/soilMix.ts` içindeki `SOIL_MIX_HANDLE` sabitini güncelle.

## 4. Doğrula

`/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi`
adresini aç. Üç bölüm ve içerikler görünmeli. Görünmüyorsa:

- Ürünler/koleksiyonlar Storefront kanalına publish edildi mi?
- Koleksiyon handle'ları birebir `ana-torf` / `duzenleyici` / `gubre` mi?
- Ürünlerin `Litre` option'ı ve fiyatlı varyantları var mı?

## Sipariş tarafı

Müşteri karışımı sepete eklediğinde her içerik ayrı satır olarak siparişe düşer:
içerik adı, litre (varyant) ve fiyatı. Her satırda iki bilgi taşınır:

- `Karışım Rolü` — Ana Torf / Düzenleyici / Gübre (müşteri de görür)
- `_mix_id` — aynı karışıma ait satırları gruplar (müşteriye gizli, admin'de görünür)

Aynı `_mix_id`'ye sahip satırlar tek karışımdır ve karıştırılarak gönderilir.
Müşteri ayrı paketleme isterse ikinci bir karışım oluşturur — o satırlar farklı
bir `_mix_id` taşır.
```

- [ ] **Step 2: e2e smoke testini yaz**

`e2e/soil-mix.spec.ts`:

```ts
import {test, expect} from '@playwright/test';

const SOIL_MIX_PATH =
  '/products/kendin-sec-bitki-topragi-karisimi-istedigin-litrede-hazirlanir-sinirsi';

// Same key/shape the other specs use (see e2e/pdp.spec.ts) so the consent
// banner never covers the builder.
const SUPPRESS_CONSENT =
  "try{localStorage.setItem('folia_cookie_consent_v1', JSON.stringify({analytics:true,marketing:true}))}catch(e){}";

test.describe('Kendin Seç mix builder', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(SUPPRESS_CONSENT);
  });

  test('renders the builder without runtime errors', async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    const response = await page.goto(SOIL_MIX_PATH);
    expect(response?.status()).toBe(200);

    // Ingredients are merchant data that may not exist yet, so accept either the
    // populated builder or its empty state — but never a crash or a blank page.
    await expect(
      page
        .getByRole('heading', {name: /Ana Torf Yapısını Seçin/})
        .or(page.getByText(/Karışım seçenekleri yakında/)),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('replaces the standard buy box with the mix builder', async ({page}) => {
    await page.goto(SOIL_MIX_PATH);
    await page.waitForLoadState('domcontentloaded');

    // ProductForm's quantity stepper ("Adedi artır") means the normal buy box
    // rendered — the mix builder must have replaced it.
    await expect(page.getByRole('button', {name: 'Adedi artır'})).toHaveCount(0);
  });
});
```

**Not:** İkinci test, karışım PDP'sinde normal buy box'ın **görünmediğini** doğrular — admin verisi olsun olmasın geçerli ve gerçekten fail edebilir bir iddia. Etiket `ProductForm`'daki `aria-label="Adedi artır"` ile birebir aynıdır (`CartLineItem`'daki "Adet**i** artır"dan farklı — karıştırma).

- [ ] **Step 3: e2e'yi çalıştır**

Run: `npm run test:e2e -- soil-mix`
Expected: 2 test PASS. Dev server ayakta değilse Playwright kendi başlatır.

- [ ] **Step 4: Tüm doğrulama zincirini çalıştır**

Run: `npm run codegen && npm run typecheck && npm run lint && npm run test:e2e`
Expected: hepsi PASS. Mevcut e2e testleri de geçmeli (regresyon yok).

- [ ] **Step 5: Commit**

```bash
git add docs/soil-mix-admin-setup.md e2e/soil-mix.spec.ts
git commit -m "docs(soil-mix): add admin setup guide and builder smoke tests"
```

---

## Kalan iş (admin verisi girildikten sonra)

Bu plan kodu bitirir; şu doğrulamalar **ancak merchant verisi girildikten sonra** yapılabilir:

1. Builder'da 3 bölüm ve içerikler görünüyor mu, litre dropdown'ları doğru mu.
2. Toplam fiyat = seçili varyant fiyatları toplamı mı.
3. Sepette tek kart, içerik listesi + toplam doğru mu.
4. DÜZENLE → prefill → GÜNCELLE döngüsü aynı `_mix_id` ile çalışıyor mu.
5. Shopify Orders'ta satırlar `Karışım Rolü` + `_mix_id` ile görünüyor mu.
6. İçerikler `/collections/all` ve `/search`'te görünmüyor mu.

`docs/soil-mix-admin-setup.md` adımları tamamlanınca bu listeyi elden geçir.
