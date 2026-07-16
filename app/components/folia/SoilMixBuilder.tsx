import {useMemo, useState} from 'react';
import {useFetcher} from 'react-router';
import {Money, Image, CartForm} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {
  buildMixLines,
  newMixId,
  SOIL_MIX_OPTION_NAME,
  type MixSelection,
  type MixPrefillEntry,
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

export type SoilMixEdit = {
  mixId: string;
  lineIds: string[];
  entries: MixPrefillEntry[];
};

/**
 * Lets the customer assemble a soil mix: one main peat plus optional amendments
 * and fertilisers, each with its own litre variant. Adding to the cart creates
 * one cart line per ingredient, tied together by a shared `_mix_id`. When
 * `editMix` is passed (from a `?mix=<id>` cart link), the builder opens
 * pre-filled with that mix's saved selection and submits an update instead.
 */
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

  // Static per mount: how many of the saved mix's entries could not be
  // re-resolved against the currently loaded ingredients (removed/unpublished
  // product, or a collection that has since outgrown `products(first: 50)`).
  const [unresolvedMixCount] = useState(() =>
    editMix ? countUnresolvedEntries(groups, editMix) : 0,
  );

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
        editMix={editMix}
        unresolvedMixCount={unresolvedMixCount}
      />
    </div>
  );
}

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

/**
 * Counts saved-mix entries that `initialSelection` silently dropped (product
 * removed from its collection, unpublished, or past `products(first: 50)`).
 * `editMix.lineIds` still targets ALL original lines on submit, so a dropped
 * entry means a paid-for ingredient is removed without the customer choosing to.
 */
function countUnresolvedEntries(
  groups: SoilMixBuilderGroup[],
  editMix: SoilMixEdit,
): number {
  let resolved = 0;
  for (const group of groups) {
    for (const entry of editMix.entries) {
      if (entry.role !== group.role) continue;
      const product = group.ingredients.find((p) => p.id === entry.productId);
      if (!product) continue;
      const variant = product.variants.nodes.find(
        (v) => v.id === entry.variantId,
      );
      if (!variant) continue;
      resolved++;
    }
  }
  return editMix.entries.length - resolved;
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
  editMix,
  unresolvedMixCount,
}: {
  selections: MixSelection[];
  total: number;
  currencyCode?: CurrencyCode;
  canSubmit: boolean;
  missingRequiredLabel?: string;
  editMix?: SoilMixEdit | null;
  unresolvedMixCount: number;
}) {
  // Editing reuses the saved mix's id so the cart card doesn't split in two.
  // New drafts get a fresh id per successful add so each mix lands in its own
  // cart group.
  const [mixId, setMixId] = useState(() => editMix?.mixId ?? newMixId());
  const lines = useMemo(
    () => buildMixLines(selections, mixId),
    [selections, mixId],
  );
  const updateFetcher = useFetcher();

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

      {unresolvedMixCount > 0 ? (
        <p className="mb-3 font-sans text-[13px] text-folia-terracotta">
          Kayıtlı karışımındaki {unresolvedMixCount} bileşen artık mevcut
          değil ve KARIŞIMI GÜNCELLE ile kaydettiğinde kaldırılacak.
        </p>
      ) : null}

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
          {updateFetcher.data && !updateFetcher.data.ok ? (
            <p className="mb-3 font-sans text-[13px] text-folia-terracotta">
              {updateFetcher.data.error}
            </p>
          ) : null}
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
              // Each submission groups all lines under a single _mix_id.
              // New submissions get new ids for separate cart grouping.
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
    </div>
  );
}
