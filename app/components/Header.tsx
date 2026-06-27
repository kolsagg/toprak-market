import {startTransition, Suspense, useEffect, useState} from 'react';
import {Await, NavLink, useAsyncValue, useLocation} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface HeaderProps {
  header: HeaderQuery;
  announcements?: string[];
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

// Shown when the `announcement` metaobject type is undefined or empty.
const ANNOUNCEMENTS_FALLBACK = [
  '₺2.500 ÜZERİ ÜCRETSİZ KARGO',
  '4.97 / 5 PUAN',
  '1–3 GÜN İÇİNDE TESLİMAT',
];

/**
 * Tracks whether the fixed header should render its solid white "curtain":
 * true when the page is scrolled past the hero or the header is hovered.
 */
function useHeaderSolid() {
  const {pathname} = useLocation();
  // The transparent-over-hero treatment only applies to the home page
  // (root, optionally prefixed with a /xx-yy locale). Every other route
  // gets a solid header so its text stays legible against page content.
  const isHome = /^\/(?:[a-z]{2}-[a-z]{2}\/?)?$/i.test(pathname);

  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    // Wrap in startTransition so an initial scroll-position update (e.g. when
    // the browser restores scroll on reload) doesn't interrupt hydration of
    // the deferred Suspense boundaries on the page.
    const onScroll = () =>
      startTransition(() => setScrolled(window.scrollY > 60));
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return {solid: !isHome || scrolled || hovered, scrolled, setHovered, isHome};
}

export function Header({
  header,
  announcements,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {menu} = header;
  const {solid, scrolled, setHovered} = useHeaderSolid();
  const messages = announcements?.length
    ? announcements
    : ANNOUNCEMENTS_FALLBACK;
  // The marquee animates translateX(0 → -50%), so the track must be two
  // identical halves and each half must be wider than the viewport. Repeat the
  // messages enough times that one half stays wide regardless of how many
  // messages the merchant entered (2 short messages would otherwise leave a gap).
  const perHalf = Math.max(4, Math.ceil(12 / messages.length));
  const half = Array.from({length: perHalf}).flatMap((_, i) =>
    messages.map((msg, j) => ({msg, k: `${i}-${j}`})),
  );

  return (
    <header
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed inset-x-0 top-0 z-50"
      style={{color: solid ? 'var(--color-folia-ink)' : '#fff'}}
    >
      {/* white curtain */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 origin-top bg-white transition-[transform,box-shadow] duration-500 ease-out"
        style={{
          transform: solid ? 'scaleY(1)' : 'scaleY(0)',
          boxShadow: solid ? '0 12px 34px rgba(0,0,0,.07)' : 'none',
        }}
      />

      <div className="relative">
        {/* announcement marquee — hidden once scrolled */}
        <div
          className="overflow-hidden bg-[#181818] text-white/90 transition-[max-height,opacity] duration-400 ease-out"
          style={{
            maxHeight: scrolled ? 0 : 42,
            opacity: scrolled ? 0 : 1,
          }}
        >
          <div className="flex w-max animate-[folia-marquee_34s_linear_infinite] whitespace-nowrap py-3 font-sans text-[12px] tracking-[0.16em]">
            {['a', 'b'].flatMap((side) =>
              half.map(({msg, k}) => (
                <span key={`${side}-${k}`} className="flex items-center">
                  <span className="px-8">{msg}</span>
                  <span className="opacity-45">•</span>
                </span>
              )),
            )}
          </div>
        </div>

        {/* nav row */}
        <div className="mx-auto grid max-w-[1560px] grid-cols-[1fr_auto_1fr] items-center px-6 py-4 md:px-12">
          <NavLink prefetch="intent" to="/" end className="justify-self-start">
            <FoliaLogo />
          </NavLink>

          <HeaderMenu
            menu={menu}
            viewport="desktop"
            primaryDomainUrl={header.shop.primaryDomain.url}
            publicStoreDomain={publicStoreDomain}
          />

          <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
        </div>
      </div>
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const {close} = useAside();

  if (viewport === 'mobile') {
    return (
      <nav className="flex flex-col gap-5 p-6 font-sans text-base" role="navigation">
        <NavLink end onClick={close} prefetch="intent" to="/">
          Anasayfa
        </NavLink>
        {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
          const url = internalUrl(item.url, primaryDomainUrl, publicStoreDomain);
          if (!url) return null;
          return (
            <NavLink end key={item.id} onClick={close} prefetch="intent" to={url}>
              {item.title}
            </NavLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      className="hidden justify-self-center font-sans text-[13px] font-medium tracking-[0.17em] md:flex md:items-center md:gap-[clamp(16px,2vw,38px)]"
      role="navigation"
    >
      {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
        const url = internalUrl(item.url, primaryDomainUrl, publicStoreDomain);
        if (!url) return null;
        return (
          <NavLink
            key={item.id}
            end
            prefetch="intent"
            to={url}
            className="group relative pb-2 uppercase transition-transform duration-300 hover:-translate-y-[3px]"
          >
            {item.title}
            <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-current transition-[width] duration-500 ease-out group-hover:w-full" />
          </NavLink>
        );
      })}
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav
      className="flex items-center justify-self-end gap-1 md:gap-2"
      role="navigation"
    >
      <span className="mr-2 hidden items-center gap-2 font-sans text-[11px] font-semibold tracking-[0.1em] lg:flex">
        <GlobeIcon />
        TÜRKİYE (TRY ₺)
      </span>
      <SearchToggle />
      <NavLink
        prefetch="intent"
        to="/wishlist"
        aria-label="Favorilerim"
        className="flex h-11 w-11 items-center justify-center"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 21s-7.5-4.6-10-9.2C.8 9 2 5.5 5.2 5.5c1.9 0 3.1 1.1 3.8 2.2C9.7 6.6 10.9 5.5 12.8 5.5 16 5.5 17.2 9 16 11.8 13.5 16.4 12 21 12 21z" />
        </svg>
      </NavLink>
      <NavLink
        prefetch="intent"
        to="/account"
        aria-label="Hesap"
        className="flex h-11 w-11 items-center justify-center"
      >
        <Suspense fallback={<UserIcon />}>
          <Await resolve={isLoggedIn} errorElement={<UserIcon />}>
            {() => <UserIcon />}
          </Await>
        </Suspense>
      </NavLink>
      <CartToggle cart={cart} />
      <HeaderMenuMobileToggle />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="reset flex h-11 w-11 items-center justify-center md:hidden"
      aria-label="Menü"
      onClick={() => open('mobile')}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <line x1="3" y1="7" x2="21" y2="7" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="17" x2="21" y2="17" />
      </svg>
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button
      className="reset flex h-11 w-11 items-center justify-center"
      aria-label="Ara"
      onClick={() => open('search')}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.5" y1="16.5" x2="21" y2="21" />
      </svg>
    </button>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      aria-label={`Sepet (${count} ürün)`}
      className="relative flex h-11 w-11 items-center justify-center"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6.5 8 H17.5 L16.6 20 H7.4 Z" />
        <path d="M9 8 V6.5 a3 3 0 0 1 6 0 V8" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-folia-terracotta px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

function FoliaLogo() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-label="Folia"
    >
      <path d="M24 7 L41 24 L24 43 L7 24 Z" />
      <path d="M14 14 L20 21 M34 14 L28 21" />
      <path d="M19 27 L24 31 L29 27" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <path d="M12 3 C 8 7, 8 17, 12 21 C 16 17, 16 7, 12 3 Z" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5 C 4.5 15, 19.5 15, 19.5 20.5" />
    </svg>
  );
}

/** Strip the shop domain from internal menu URLs so they route client-side. */
function internalUrl(
  url: string | null | undefined,
  primaryDomainUrl: string,
  publicStoreDomain: string,
) {
  if (!url) return null;
  return url.includes('myshopify.com') ||
    url.includes(publicStoreDomain) ||
    url.includes(primaryDomainUrl)
    ? new URL(url).pathname
    : url;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/folia-fallback',
  items: [
    {
      id: 'folia-shop',
      resourceId: null,
      tags: [],
      title: 'Mağaza',
      type: 'HTTP',
      url: '/collections/all',
      items: [],
    },
    {
      id: 'folia-rooms',
      resourceId: null,
      tags: [],
      title: 'Mekânlar',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'folia-drop',
      resourceId: null,
      tags: [],
      title: 'Bitki Drop',
      type: 'HTTP',
      url: '/collections/all',
      items: [],
    },
    {
      id: 'folia-explore',
      resourceId: null,
      tags: [],
      title: 'Keşfet',
      type: 'HTTP',
      url: '/blogs',
      items: [],
    },
  ],
};
