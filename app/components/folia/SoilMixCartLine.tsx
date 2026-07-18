import {CartForm, Money} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartLayout} from '~/components/CartMain';
import type {CartLine} from '~/components/CartLineItem';
import {useAside} from '~/components/Aside';
import {
  SOIL_MIX_HANDLE,
  SOIL_MIX_OPTION_NAME,
  MIX_BASE_ROLE,
  getLineRole,
} from '~/lib/soilMix';
import jarImage from '~/assets/kavanoz.png';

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

  // The base line's price is folded into the total but not itemised; remove +
  // edit still act on all lines (including it).
  const itemisedLines = lines.filter(
    (line) => getLineRole(line) !== MIX_BASE_ROLE,
  );

  const currencyCode = lines[0]?.cost?.totalAmount?.currencyCode;
  const total = lines.reduce(
    (sum, line) => sum + Number(line.cost?.totalAmount?.amount ?? 0),
    0,
  );

  return (
    <li className="py-6">
      <div className="flex gap-4">
        <Link
          to={`/products/${SOIL_MIX_HANDLE}?mix=${mixId}`}
          prefetch="intent"
          onClick={() => layout === 'aside' && close()}
          className="shrink-0"
        >
          <img
            src={jarImage}
            alt="Kendin Seç toprak karışımı"
            width={96}
            height={96}
            loading="lazy"
            className="h-24 w-24 object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 font-display text-[15px] font-medium leading-snug">
              Kendin Seç Bitki Toprağı Karışımı
            </p>
            <div className="shrink-0 font-sans text-[14px] font-medium text-folia-ink">
              {currencyCode ? (
                <Money data={{amount: String(total), currencyCode}} />
              ) : null}
            </div>
          </div>

          <ul className="mt-1.5 grid gap-0.5 font-sans text-[12px] text-folia-mist">
            {itemisedLines.map((line) => (
              <li key={line.id} className="min-w-0 truncate">
                {line.merchandise.product.title}
                {litreOf(line) ? ` · ${litreOf(line)}` : ''}
                {getLineRole(line) ? (
                  <span className="text-neutral-400"> ({getLineRole(line)})</span>
                ) : null}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-4">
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
        </div>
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
