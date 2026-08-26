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
/** Visible to both customer and merchant; human-readable label naming the parent
 * product, since the parent itself is never added as a cart line. Distinct from
 * `MIX_ID_ATTR`: this is for display only, grouping/edit logic must key off `_mix_id`. */
export const MIX_LABEL_ATTR = 'Karışım';

/** Human-readable value for `MIX_LABEL_ATTR`. */
export function mixLabel(mixId: string): string {
  return `Kendin Seç #${mixId}`;
}

/** The variant option that carries the amount (litre, g or kg). */
export const SOIL_MIX_OPTION_NAME = 'Miktar';

/**
 * Role of the parent product's own variant, added once per mix as a real cart
 * line so its base price is charged at checkout. It is folded into the mix total
 * but NOT itemised in our builder/cart UI — lines with this role are filtered
 * out of the displayed breakdown (they still appear on the Shopify order).
 */
export const MIX_BASE_ROLE = 'Hazırlama Bedeli';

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
    description: 'Temel toprak yapısını belirleyerek başlayın. Birden fazla seçebilirsiniz.',
    multi: true,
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
    handle: 'kendin-sec-gubre',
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
      {key: MIX_LABEL_ATTR, value: mixLabel(mixId)},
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
 *
 * `resolveMixId` is an optional fallback for lines that lack `attributes`
 * (e.g. useOptimisticCart's pending lines, which never carry attributes).
 * Kept as an injected function rather than making this module fetcher-aware,
 * so it stays a pure, server-usable function.
 */
export function groupLinesByMix<T extends WithAttributes>(
  lines: T[],
  resolveMixId?: (line: T) => string | null,
): {mixGroups: Array<{mixId: string; lines: T[]}>; plainLines: T[]} {
  const mixGroups: Array<{mixId: string; lines: T[]}> = [];
  const byId = new Map<string, {mixId: string; lines: T[]}>();
  const plainLines: T[] = [];

  for (const line of lines) {
    const mixId = getLineMixId(line) ?? resolveMixId?.(line) ?? null;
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
