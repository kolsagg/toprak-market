import {useWishlist, type WishlistItem} from '~/lib/wishlist';

/**
 * Heart toggle that adds/removes a product from the guest wishlist.
 * `floating` renders the absolute corner variant used on product cards.
 */
export function WishlistButton({
  item,
  floating = false,
  className = '',
}: {
  item: WishlistItem;
  floating?: boolean;
  className?: string;
}) {
  const {has, toggle} = useWishlist();
  const active = has(item.id);

  const base = floating
    ? 'absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110'
    : 'flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300 transition hover:border-folia-terracotta';

  return (
    <button
      type="button"
      aria-label={active ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      aria-pressed={active}
      className={`${base} ${className}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill={active ? '#3a8a7d' : 'none'}
        stroke={active ? '#3a8a7d' : 'currentColor'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M19.5 12.6 12 20l-7.5-7.4a4.6 4.6 0 0 1 0-6.6 4.8 4.8 0 0 1 6.7 0l.8.8.8-.8a4.8 4.8 0 0 1 6.7 0 4.6 4.6 0 0 1 0 6.6Z" />
      </svg>
    </button>
  );
}
