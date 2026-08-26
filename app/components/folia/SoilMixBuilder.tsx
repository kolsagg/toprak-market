import {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useFetcher} from 'react-router';
import {Money, Image, CartForm} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {
  buildMixLines,
  newMixId,
  SOIL_MIX_OPTION_NAME,
  MIX_BASE_ROLE,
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
  base,
  editMix,
}: {
  groups: SoilMixBuilderGroup[];
  base?: MixSelection | null;
  editMix?: SoilMixEdit | null;
}) {
  const [selection, setSelection] = useState<Record<string, GroupSelection>>(
    () => initialSelection(groups, editMix),
  );

  // FAQ-style accordion: the first group (Ana Torf) opens by default; a group
  // that already holds an edit-prefill selection opens too, so nothing hides.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const sel = initialSelection(groups, editMix);
    const init: Record<string, boolean> = {};
    groups.forEach((group, index) => {
      init[group.key] =
        index === 0 || Object.keys(sel[group.key] ?? {}).length > 0;
    });
    return init;
  });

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

  // The parent's base price rides along as a hidden line: charged and summed,
  // but never itemised in the breakdown below.
  const lineSelections = useMemo<MixSelection[]>(
    () => (base ? [base, ...selections] : selections),
    [base, selections],
  );

  const total = useMemo(() => {
    return lineSelections.reduce(
      (sum, {variant}) => sum + Number(variant.price.amount),
      0,
    );
  }, [lineSelections]);

  const currencyCode: CurrencyCode | undefined =
    lineSelections[0]?.variant.price.currencyCode;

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
    <div className="flex flex-col gap-4">
      {groups.map((group) => {
        const open = openGroups[group.key] ?? false;
        const selectedCount = Object.keys(selection[group.key] ?? {}).length;
        return (
          <section
            key={group.key}
            className="overflow-hidden border border-neutral-200"
          >
            <h2>
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setOpenGroups((prev) => ({
                    ...prev,
                    [group.key]: !open,
                  }))
                }
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-neutral-50"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="font-display text-[17px] font-semibold text-folia-ink">
                    {group.heading}
                  </span>
                  <span className="mt-0.5 font-sans text-[13px] text-folia-mist">
                    {group.description}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  {selectedCount > 0 ? (
                    <span className="rounded-full bg-folia-teal px-2.5 py-0.5 font-sans text-[12px] font-semibold text-white">
                      {selectedCount} seçili
                    </span>
                  ) : null}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className={
                      'h-5 w-5 text-folia-mist transition-transform duration-300 ' +
                      (open ? 'rotate-180' : '')
                    }
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </h2>
            <div
              className={
                'grid transition-[grid-template-rows] duration-300 ease-out ' +
                (open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')
              }
            >
              <div className="overflow-hidden">
                <div className="border-t border-neutral-100 px-4 py-4">
                  {group.ingredients.length === 0 ? (
                    <p className="font-sans text-[14px] text-neutral-400">
                      Bu grupta seçenek yakında.
                    </p>
                  ) : (
                    <ul className="grid gap-3">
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
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <MixSummary
        selections={selections}
        lineSelections={lineSelections}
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
  // The base line is re-added fresh on every submit, never re-resolved against
  // a group, so it must not count toward "unresolved" ingredients.
  const entries = editMix.entries.filter(
    (entry) => entry.role !== MIX_BASE_ROLE,
  );
  let resolved = 0;
  for (const group of groups) {
    for (const entry of entries) {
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
  return entries.length - resolved;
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
        <LitreSelect
          variants={variants}
          selectedVariantId={selectedVariantId}
          productTitle={product.title}
          onChange={onVariantChange}
        />
      ) : null}
    </li>
  );
}

/**
 * Custom litre picker: a styled trigger showing the chosen litre plus its price
 * badge, and a popover listing every litre with its own price badge. Replaces
 * the native <select>, which could not render the per-option price badge.
 *
 * The popover renders in a portal with fixed positioning so it escapes the
 * accordion body's `overflow-hidden` (required by the collapse animation) —
 * otherwise a menu opened on a bottom row gets clipped. Its position tracks the
 * trigger on scroll/resize.
 */
function LitreSelect({
  variants,
  selectedVariantId,
  productTitle,
  onChange,
}: {
  variants: SoilMixVariant[];
  selectedVariantId?: string;
  productTitle: string;
  onChange: (variantId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLUListElement>(null);
  const selected =
    variants.find((variant) => variant.id === selectedVariantId) ?? variants[0];

  function place() {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.max(rect.width, 220);
    const left = Math.min(
      Math.max(rect.right - width, 8),
      window.innerWidth - width - 8,
    );
    setCoords({top: rect.bottom + 6, left, width});
  }

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    place();
    const raf = requestAnimationFrame(() => setShown(true));

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (popRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    function reposition() {
      place();
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', reposition);
    // Capture phase so scrolling any ancestor (not just window) re-anchors it.
    window.addEventListener('scroll', reposition, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open]);

  if (!selected) return null;

  return (
    <div className="shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${productTitle} miktar seçimi`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 border border-neutral-300 bg-white px-3 py-1.5 font-sans text-[13px] outline-none transition-colors hover:border-folia-teal focus:border-folia-teal"
      >
        <span className="font-medium text-folia-ink">
          {litreLabel(selected)}
        </span>
        <span className="rounded-full bg-folia-teal/10 px-2 py-0.5 text-[12px] font-semibold text-folia-teal">
          <Money data={selected.price} />
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={
            'h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ' +
            (open ? 'rotate-180' : '')
          }
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && coords && typeof document !== 'undefined'
        ? createPortal(
            <ul
              ref={popRef}
              role="listbox"
              style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                width: coords.width,
              }}
              className={
                'z-50 max-h-[320px] overflow-y-auto overscroll-contain border border-neutral-200 bg-white py-1 shadow-xl transition duration-150 ease-out ' +
                (shown
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-1 opacity-0')
              }
            >
              {variants.map((variant) => {
                const isSelected = variant.id === selected.id;
                return (
                  <li key={variant.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      disabled={!variant.availableForSale}
                      onClick={() => {
                        onChange(variant.id);
                        setOpen(false);
                      }}
                      className={
                        'flex w-full items-center justify-between gap-4 px-3 py-2.5 text-left font-sans text-[14px] transition-colors hover:bg-folia-teal/5 disabled:cursor-not-allowed disabled:opacity-40 ' +
                        (isSelected ? 'bg-folia-teal/5' : '')
                      }
                    >
                      <span className="flex items-center gap-2 text-folia-ink">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className={
                            'h-3.5 w-3.5 text-folia-teal ' +
                            (isSelected ? 'opacity-100' : 'opacity-0')
                          }
                        >
                          <path
                            d="M5 12l5 5 9-9"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {litreLabel(variant)}
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[12px] font-semibold text-folia-ink">
                        <Money data={variant.price} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}

/** Prefers the `Miktar` option value, falls back to the variant title. */
function litreLabel(variant: SoilMixVariant): string {
  const litre = variant.selectedOptions.find(
    (option) => option.name === SOIL_MIX_OPTION_NAME,
  );
  return litre?.value ?? variant.title;
}

function MixSummary({
  selections,
  lineSelections,
  total,
  currencyCode,
  canSubmit,
  missingRequiredLabel,
  editMix,
  unresolvedMixCount,
}: {
  selections: MixSelection[];
  lineSelections: MixSelection[];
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
  // `lineSelections` includes the hidden base line; the itemised list below
  // renders only user `selections`.
  const lines = useMemo(
    () => buildMixLines(lineSelections, mixId),
    [lineSelections, mixId],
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
