import {Link, useLocation} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {LechuzaItemFragment} from 'storefrontapi.generated';
import {lechuzaProductPath} from '~/lib/lechuza';
import {lechuzaBasePath} from './paths';
import {swatchColor} from './swatchColors';

/** Düz, 1:1 görselli, gölgesiz ürün karosu. Renkler "Renk" seçeneğinden gelir. */
export function LechuzaProductCard({
  product,
  loading,
}: {
  product: LechuzaItemFragment;
  loading?: 'eager' | 'lazy';
}) {
  const {pathname} = useLocation();
  const prefix = lechuzaBasePath(pathname).replace(/\/lechuzaturkiye$/, '');
  const to = lechuzaProductPath(product.handle, prefix);
  const price = product.priceRange.minVariantPrice;
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const onSale = compareAt && Number(compareAt.amount) > Number(price.amount);
  const colors =
    product.options.find((o) => o.name === 'Renk')?.optionValues ?? [];

  return (
    <article className="flex flex-col border-b border-lechuza-line pb-4">
      <Link to={to} prefetch="intent" className="block bg-white">
        {product.featuredImage ? (
          <Image
            data={product.featuredImage}
            aspectRatio="1/1"
            loading={loading}
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="aspect-square w-full bg-lechuza-soft" />
        )}
      </Link>
      <Link
        to={to}
        prefetch="intent"
        className="mt-3 block max-h-[65px] overflow-hidden px-1 text-[16px] leading-[21px] text-lechuza-ink hover:text-lechuza-magenta"
      >
        {product.title}
      </Link>
      <div className="mt-2 flex items-baseline gap-2 px-1">
        <span className="font-bold">
          <Money data={price} />
        </span>
        {onSale && compareAt ? (
          <s className="text-[14px] text-lechuza-faint">
            <Money data={compareAt} />
          </s>
        ) : null}
      </div>
      {colors.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-[3px] px-1" aria-label="Renkler">
          {colors.map((c) => (
            <li
              key={c.name}
              title={c.name}
              className="h-5 w-5 border border-lechuza-line"
              style={{backgroundColor: swatchColor(c.name, c.swatch?.color)}}
            />
          ))}
        </ul>
      ) : null}
    </article>
  );
}
