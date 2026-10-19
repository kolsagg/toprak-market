import {Link, useLocation} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {LechuzaCartLink} from './LechuzaCartLink';
import {LechuzaWordmark} from './LechuzaWordmark';
import {lechuzaBasePath} from './paths';

export function LechuzaHeader({
  cart,
}: {
  cart: Promise<CartApiQueryFragment | null>;
}) {
  const {pathname, search} = useLocation();
  const base = lechuzaBasePath(pathname);
  const onList = pathname === base || pathname === `${base}/`;
  const tur = new URLSearchParams(search).get('tur');

  const items = [
    {label: 'Tüm Ürünler', to: base, active: onList && !tur},
    {label: 'Saksılar', to: `${base}?tur=saksi`, active: onList && tur === 'saksi'},
    {label: 'PON Substrat', to: `${base}?tur=pon`, active: onList && tur === 'pon'},
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-lechuza-line bg-white">
      <div className="relative mx-auto flex max-w-[1320px] items-center justify-center px-4 py-4 md:py-5">
        <Link
          to={base}
          aria-label="LECHUZA Türkiye ana sayfa"
          className="text-lechuza-ink"
        >
          <LechuzaWordmark />
        </Link>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 md:right-6">
          <LechuzaCartLink cart={cart} />
        </div>
      </div>
      <nav
        aria-label="Lechuza Türkiye menüsü"
        className="flex justify-start overflow-x-auto px-2 md:justify-center"
      >
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            prefetch="intent"
            aria-current={item.active ? 'page' : undefined}
            className="lechuza-nav-link"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
