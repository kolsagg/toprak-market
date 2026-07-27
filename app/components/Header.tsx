import {startTransition, Suspense, useEffect, useRef, useState} from 'react';
import {Await, NavLink, useAsyncValue, useLocation} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {usePendingMixIdByMerchandiseId} from '~/components/CartMain';
import {groupLinesByMix} from '~/lib/soilMix';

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
  'TÜM SİPARİŞLERDE ÜCRETSİZ KARGO',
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
  const {solid, scrolled, setHovered} = useHeaderSolid();
  // Keep the curtain open briefly after the cursor leaves, so it doesn't snap
  // shut the instant the pointer crosses out of the header.
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onEnter = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHovered(true);
  };
  const onLeave = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setHovered(false), 320);
  };
  const messages = announcements?.length
    ? announcements
    : ANNOUNCEMENTS_FALLBACK;
  // The marquee animates translateX(0 → -50%), so the track must be two
  // identical halves and each half must be wider than the viewport. Repeat the
  // messages enough times that one half stays wide regardless of how many
  // messages the merchant entered (2 short messages would otherwise leave a gap).
  // Each half must be wider than the widest viewport so the loop never shows a
  // gap on the right (which looked like a reset). ~24 short items per half.
  const perHalf = Math.max(8, Math.ceil(24 / messages.length));
  const half = Array.from({length: perHalf}).flatMap((_, i) =>
    messages.map((msg, j) => ({msg, k: `${i}-${j}`})),
  );
  // Keep a constant pixels-per-second speed no matter how many messages the
  // merchant adds or how long they are. Estimate the half-track width from the
  // text (pure compute — no DOM measurement) so the speed is right on the very
  // first paint and every re-render: no fast flash before an effect runs, and
  // no reset when the header re-renders (e.g. on hover / opening an aside).
  const APPROX_CHAR_PX = 7; // ~px per character at this font/size
  const ITEM_PADDING_PX = 80; // px-8 both sides + bullet/gap
  const MARQUEE_SPEED = 40; // px per second (lower = slower)
  const halfWidthPx = half.reduce(
    (w, {msg}) => w + msg.length * APPROX_CHAR_PX + ITEM_PADDING_PX,
    0,
  );
  const marqueeDuration = `${Math.round(halfWidthPx / MARQUEE_SPEED)}s`;

  return (
    <header
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="fixed inset-x-0 top-0 z-50"
      style={{color: solid ? 'var(--color-folia-ink)' : '#fff'}}
    >
      {/* white curtain: text is white over the hero, ink once the curtain shows */}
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
          <div
            className="flex w-max animate-[folia-marquee_34s_linear_infinite] whitespace-nowrap py-3 font-sans text-[12px] tracking-[0.16em]"
            style={{animationDuration: marqueeDuration}}
          >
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
          <NavLink
            prefetch="intent"
            to="/"
            end
            aria-label="Toprak Market"
            className="flex items-center justify-self-start"
          >
            <img
              src="/logo.webp"
              alt="Toprak Market"
              width="188"
              height="56"
              className="h-14 w-auto"
              draggable={false}
            />
          </NavLink>

          <HeaderMenu viewport="desktop" />

          <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
        </div>
      </div>
    </header>
  );
}

const NAV_ITEM =
  'group relative pb-2 uppercase transition-opacity duration-300 hover:opacity-60';

function NavUnderline() {
  return <span className="nav-underline" />;
}

export function HeaderMenu({viewport}: {viewport: Viewport}) {
  const {close, open} = useAside();

  if (viewport === 'mobile') {
    const mobileLinks: Array<[string, string]> = [
      ['Ana Sayfa', '/'],
      ['Kategoriler', '/collections'],
      ['Hikayemiz', '/hakkimizda'],
      ['İletişim', '/iletisim'],
      ['SSS', '/sss'],
      ['Blog', '/blogs'],
    ];
    return (
      <nav
        className="flex flex-col gap-5 p-6 font-sans text-base uppercase tracking-[0.08em]"
        role="navigation"
      >
        {mobileLinks.map(([label, to]) => (
          <NavLink key={to} end onClick={close} prefetch="intent" to={to}>
            {label}
          </NavLink>
        ))}
      </nav>
    );
  }

  return (
    <nav
      className="hidden justify-self-center font-sans text-[13px] font-medium tracking-[0.17em] md:flex md:items-center md:gap-[clamp(16px,2vw,38px)]"
      role="navigation"
    >
      <NavLink to="/" end prefetch="intent" className={NAV_ITEM}>
        Ana Sayfa
        <NavUnderline />
      </NavLink>
      <button
        type="button"
        onClick={() => open('categories')}
        className={NAV_ITEM}
      >
        Kategoriler
        <NavUnderline />
      </button>
      <button
        type="button"
        onClick={() => open('about')}
        className={NAV_ITEM}
      >
        Hakkımızda
        <NavUnderline />
      </button>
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
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M19.5 12.6 12 20l-7.5-7.4a4.6 4.6 0 0 1 0-6.6 4.8 4.8 0 0 1 6.7 0l.8.8.8-.8a4.8 4.8 0 0 1 6.7 0 4.6 4.6 0 0 1 0 6.6Z" />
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
      className="reset flex h-11 w-11 cursor-pointer items-center justify-center transition-opacity hover:opacity-60"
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
        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-folia-teal px-1 text-[10px] font-semibold text-white">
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
  // Same pending-line resolver the cart drawer uses, so an in-flight mix add
  // counts as one item optimistically too (pending lines carry no attributes).
  const pendingMixIdByMerchandiseId = usePendingMixIdByMerchandiseId();

  const lines = cart?.lines?.nodes ?? [];
  const {mixGroups, plainLines} = groupLinesByMix(
    lines,
    (line) => pendingMixIdByMerchandiseId.get(line.merchandise.id) ?? null,
  );
  // Each "Kendin Seç" mix counts as one item, not one per ingredient line
  // (base + N ingredients). Plain products still count by quantity.
  const count =
    mixGroups.length +
    plainLines.reduce((sum, line) => sum + (line.quantity ?? 0), 0);

  return <CartBadge count={count} />;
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

