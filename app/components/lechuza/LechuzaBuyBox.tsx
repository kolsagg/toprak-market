import {useNavigate} from 'react-router';
import type {MappedProductOptions} from '@shopify/hydrogen';
import type {LechuzaProductVariantFragment} from 'storefrontapi.generated';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {swatchColor} from './swatchColors';

/** Lechuza PDP satın alma kutusu: kare renk örnekleri, adet, sepete ekle. */
export function LechuzaBuyBox({
  handle,
  productOptions,
  selectedVariant,
  quantity,
  onQuantityChange,
}: {
  handle: string;
  productOptions: MappedProductOptions[];
  selectedVariant: LechuzaProductVariantFragment;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}) {
  const navigate = useNavigate();
  const {open} = useAside();
  const inStock = !!selectedVariant?.availableForSale;
  // Fiyatı henüz girilmemiş (0) ürün satın alınamaz.
  const hasPrice = Number(selectedVariant?.price?.amount) > 0;
  const canBuy = inStock && hasPrice;

  return (
    <div>
      {productOptions.map((option) => {
        if (option.optionValues.length === 1) return null;
        const isColor = option.name === 'Renk';
        const current = option.optionValues.find((v) => v.selected)?.name;
        return (
          <div key={option.name} className="mb-5">
            <p className="mb-2 text-[15px] font-bold">
              {option.name}
              {current ? (
                <span className="ml-2 font-light text-lechuza-muted">
                  {current}
                </span>
              ) : null}
            </p>
            <div className="flex flex-wrap gap-2">
              {option.optionValues.map((value) => {
                const base = value.selected
                  ? 'border-black'
                  : 'border-lechuza-line hover:border-lechuza-graphite';
                const dim = value.available ? '' : 'opacity-40';
                return (
                  <button
                    key={option.name + value.name}
                    type="button"
                    disabled={!value.exists}
                    aria-label={value.name}
                    aria-pressed={value.selected}
                    title={value.name}
                    className={
                      isColor
                        ? `h-8 w-8 rounded-[5px] border-2 p-[3px] ${base} ${dim}`
                        : `rounded-[5px] border px-4 py-2 text-[15px] ${base} ${dim} ${value.selected ? 'font-bold' : ''}`
                    }
                    onClick={() => {
                      if (!value.selected) {
                        void navigate(`?${value.variantUriQuery}`, {
                          replace: true,
                          preventScrollReset: true,
                        });
                      }
                    }}
                  >
                    {isColor ? (
                      <span
                        className="block h-full w-full rounded-[2px] border border-lechuza-line"
                        style={{
                          backgroundColor: swatchColor(
                            value.name,
                            value.swatch?.color,
                            handle,
                          ),
                        }}
                      />
                    ) : (
                      value.name
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex items-center justify-center gap-3">
        <div className="flex items-center rounded-[5px] border border-lechuza-line">
          <button
            type="button"
            aria-label="Adedi azalt"
            disabled={!inStock || quantity <= 1}
            className="h-11 w-10 disabled:opacity-30"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          >
            &#8722;
          </button>
          <span
            aria-live="polite"
            className="w-8 text-center font-bold tabular-nums"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Adedi artır"
            disabled={!inStock}
            className="h-11 w-10 disabled:opacity-30"
            onClick={() => onQuantityChange(quantity + 1)}
          >
            +
          </button>
        </div>
        <AddToCartButton
          disabled={!selectedVariant || !canBuy}
          className="lechuza-btn flex-1"
          onClick={() => open('cart')}
          lines={
            selectedVariant
              ? [{merchandiseId: selectedVariant.id, quantity, selectedVariant}]
              : []
          }
        >
          {!inStock ? 'Tükendi' : hasPrice ? 'Sepete Ekle' : 'Fiyat yakında'}
        </AddToCartButton>
      </div>
    </div>
  );
}
