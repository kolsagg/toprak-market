import {Link} from 'react-router';
import {useWishlist} from '~/lib/wishlist';

export const meta = () => [{title: 'Folia | Favorilerim'}];

export default function Wishlist() {
  const {items, remove} = useWishlist();

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h1 className="mb-8 font-display text-[clamp(26px,3.4vw,40px)] font-semibold">
        Favorilerim
      </h1>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-6 font-sans text-[16px] text-folia-mist">
            Henüz favori bitkin yok.
          </p>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="inline-block bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
          >
            BİTKİLERİ KEŞFET
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="group relative">
              <button
                type="button"
                aria-label="Favorilerden çıkar"
                onClick={() => remove(item.id)}
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm transition hover:text-folia-terracotta"
              >
                ✕
              </button>
              <Link to={`/products/${item.handle}`} prefetch="intent">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="aspect-[3/4] w-full object-cover"
                  />
                )}
                <h3 className="mt-3 font-display text-[16px] font-medium">
                  {item.title}
                </h3>
                {item.price && (
                  <div className="mt-1 font-sans text-[14px] text-folia-mist">
                    {item.price} {item.currencyCode === 'TRY' ? '₺' : item.currencyCode}
                  </div>
                )}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
