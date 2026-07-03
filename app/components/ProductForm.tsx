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
