import {startTransition, useCallback, useEffect, useState} from 'react';
import {LECHUZA_HANDLE_PREFIX} from '~/lib/lechuza';

/**
 * Guest-first wishlist persisted in localStorage. Stores a minimal product
 * snapshot so the wishlist page can render without a server query. (Logged-in
 * sync to a customer metafield is a later enhancement — see plan P1.)
 */
export type WishlistItem = {
  id: string;
  handle: string;
  title: string;
  image?: string | null;
  price?: string | null;
  currencyCode?: string | null;
  // Variant info lets the shared ProductCard drive its add-to-cart button.
  // Older entries stored before this was tracked simply omit it.
  variantId?: string | null;
  available?: boolean | null;
};

const KEY = 'folia_wishlist_v1';
const EVENT = 'folia:wishlist-changed';

function read(): WishlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(
      window.localStorage.getItem(KEY) || '[]',
    ) as WishlistItem[];
  } catch {
    return [];
  }
}

// Gösterim için okuma: Lechuza kayıtları ana sitede çıkmaz. Yazma yolları
// (toggle/remove) ham `read()` kullanır ki depodaki diğer kayıtlar bozulmasın.
function readVisible(): WishlistItem[] {
  return read().filter((i) => !i.handle?.startsWith(LECHUZA_HANDLE_PREFIX));
}

function write(items: WishlistItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function useWishlist() {
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    startTransition(() => setItems(readVisible()));
    const sync = () => setItems(readVisible());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const has = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items],
  );

  const toggle = useCallback((item: WishlistItem) => {
    const current = read();
    const exists = current.some((i) => i.id === item.id);
    write(
      exists ? current.filter((i) => i.id !== item.id) : [...current, item],
    );
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((i) => i.id !== id));
  }, []);

  return {items, has, toggle, remove, count: items.length};
}
