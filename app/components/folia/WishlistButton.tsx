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
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={active ? '#bd6a3e' : 'none'}
        stroke={active ? '#bd6a3e' : 'currentColor'}
        strokeWidth="1.6"
      >
        <path d="M12 21s-7.5-4.6-10-9.2C.8 9 2 5.5 5.2 5.5c1.9 0 3.1 1.1 3.8 2.2C9.7 6.6 10.9 5.5 12.8 5.5 16 5.5 17.2 9 16 11.8 13.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}
