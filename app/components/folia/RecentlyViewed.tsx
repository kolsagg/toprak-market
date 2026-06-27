import {Link} from 'react-router';
import {useRecentlyViewed} from '~/lib/recentlyViewed';

/** Renders the visitor's recently viewed products (client-side, localStorage). */
export function RecentlyViewed({excludeId}: {excludeId?: string}) {
  const items = useRecentlyViewed(excludeId);
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
      <h2 className="mb-8 font-display text-[clamp(22px,2.6vw,30px)] font-semibold">
        Son Gezdiklerin
      </h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {items.slice(0, 4).map((p) => (
          <Link key={p.id} to={`/products/${p.handle}`} prefetch="intent" className="group block">
            {p.image && (
              <img
                src={p.image}
                alt={p.title}
                className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <h3 className="mt-3 font-display text-[15px] font-medium">
              {p.title}
            </h3>
            {p.price && (
              <div className="mt-1 font-sans text-[13px] text-folia-mist">
                {Number(p.price).toLocaleString('tr-TR')}{' '}
                {p.currencyCode === 'TRY' ? '₺' : p.currencyCode}
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
