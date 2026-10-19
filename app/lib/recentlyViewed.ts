import {startTransition, useEffect, useState} from 'react';
import {LECHUZA_HANDLE_PREFIX} from '~/lib/lechuza';

/**
 * Client-side "recently viewed" products, persisted in localStorage.
 * `recordProductView` is called from the product page; `useRecentlyViewed`
 * reads the list (optionally excluding the current product).
 */
export type RecentProduct = {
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

const KEY = 'folia_recently_viewed_v1';
const MAX = 8;

export function recordProductView(product: RecentProduct) {
  if (typeof window === 'undefined') return;
  try {
    const list = JSON.parse(
      window.localStorage.getItem(KEY) || '[]',
    ) as RecentProduct[];
    const next = [
      product,
      ...list.filter((p) => p.id !== product.id),
    ].slice(0, MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}

export function useRecentlyViewed(excludeId?: string): RecentProduct[] {
  const [items, setItems] = useState<RecentProduct[]>([]);
  useEffect(() => {
    try {
      const list = JSON.parse(
        window.localStorage.getItem(KEY) || '[]',
      ) as RecentProduct[];
      // Lechuza kayıtları (eski depolamadan kalmış olsa da) ana sitede görünmez.
      const visible = list.filter(
        (p) => !p.handle?.startsWith(LECHUZA_HANDLE_PREFIX),
      );
      startTransition(() =>
        setItems(excludeId ? visible.filter((p) => p.id !== excludeId) : visible),
      );
    } catch {
      setItems([]);
    }
  }, [excludeId]);
  return items;
}
