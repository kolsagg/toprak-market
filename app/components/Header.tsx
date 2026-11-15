import {startTransition, Suspense, useEffect, useRef, useState} from 'react';
import {Await, NavLink, useAsyncValue, useLocation} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {DISCOUNT_COLLECTION_HANDLE} from '~/lib/collectionOrder';
import {ABOUT_LINKS, type HeaderCollection} from '~/lib/nav';
import {LECHUZA_BASE_PATH} from '~/lib/lechuza';
import {usePendingMixIdByMerchandiseId} from '~/components/CartMain';
import {groupLinesByMix} from '~/lib/soilMix';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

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

  return {solid: !isHome || scrolled || hovered, setHovered, isHome};
}

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {solid, setHovered} = useHeaderSolid();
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
        {/* nav row */}
        {/* Mobile is a two-item flex row (logo left, icons right); the desktop
            grid centers the nav between them. The logo must not shrink — as a
            grid/flex item it was being squeezed to a quarter of its width while
            keeping its height, distorting the artwork. */}
        <div className="mx-auto flex max-w-[1560px] items-center justify-between px-3 py-4 md:px-12 xl:grid xl:grid-cols-[1fr_auto_1fr]">
          <NavLink
            prefetch="intent"
            to="/"
            end
            aria-label="Toprak Market"
            className="flex shrink-0 items-center justify-self-start"
          >
            <img
              src="/logo.webp"
              alt="Toprak Market"
              width="188"
              height="56"
              className="h-8 w-auto max-w-none md:h-14"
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

/** Shared with the desktop Kategoriler/Hakkımızda drawers (see PageLayout).
    Display is left to the caller: the toggles need `inline-flex` to keep their
    chevron on the same line. */
const DRAWER_ITEM =
  'group relative w-fit py-1.5 font-display text-[clamp(16px,2vw,21px)] font-semibold leading-snug transition-opacity hover:opacity-60';

/**
 * Burger menu. Mirrors the desktop navigation (Ana Sayfa / Kategoriler /
 * Hakkımızda) in the same drawer typography; the two groups expand their list
 * in place instead of navigating away, since mobile has no hover asides.
 */
function MobileMenu({
  collections,
  close,
}: {
  collections: HeaderCollection[];
  close: () => void;
}) {
  const [openGroup, setOpenGroup] = useState<'categories' | 'about' | null>(
    null,
  );
  const toggle = (group: 'categories' | 'about') =>
    setOpenGroup((current) => (current === group ? null : group));

  return (
    <nav
      className="flex flex-col items-start gap-1 pl-[12%]"
      role="navigation"
    >
      <NavLink
        to="/"
        end
        prefetch="intent"
        onClick={close}
        style={{'--i': 0} as React.CSSProperties}
        className={`${DRAWER_ITEM} inline-block text-folia-ink`}
      >
        Ana Sayfa
        <span className="nav-underline" aria-hidden />
      </NavLink>

      <button
        type="button"
        onClick={() => toggle('categories')}
        aria-expanded={openGroup === 'categories'}
        style={{'--i': 1} as React.CSSProperties}
        className={`${DRAWER_ITEM} inline-flex items-center gap-2 text-folia-ink`}
      >
        Kategoriler
        <Chevron open={openGroup === 'categories'} />
      </button>
      {openGroup === 'categories' && (
        <ul className="mobile-submenu mb-2 flex flex-col gap-2 pl-4">
          {collections.map((collection) => (
            <li key={collection.id}>
              <NavLink
                to={`/collections/${collection.handle}`}
                prefetch="intent"
                onClick={close}
                className={`font-sans text-[15px] transition-colors hover:text-folia-teal ${
                  collection.handle === DISCOUNT_COLLECTION_HANDLE
                    ? 'text-folia-terracotta-deep'
                    : 'text-folia-ink'
                }`}
              >
                {collection.title}
              </NavLink>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => toggle('about')}
        aria-expanded={openGroup === 'about'}
        style={{'--i': 2} as React.CSSProperties}
        className={`${DRAWER_ITEM} inline-flex items-center gap-2 text-folia-ink`}
      >
        Hakkımızda
        <Chevron open={openGroup === 'about'} />
      </button>
      {openGroup === 'about' && (
        <ul className="mobile-submenu flex flex-col gap-2 pl-4">
          {ABOUT_LINKS.map(([label, to]) => (
            <li key={to}>
              <NavLink
                to={to}
                prefetch="intent"
                onClick={close}
                className="font-sans text-[15px] text-folia-ink transition-colors hover:text-folia-teal"
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}

      <NavLink
        to={LECHUZA_BASE_PATH}
        prefetch="intent"
        onClick={close}
        style={{'--i': 3} as React.CSSProperties}
        className={`${DRAWER_ITEM} inline-block text-folia-ink`}
      >
        Lechuza Türkiye
        <span className="nav-underline" aria-hidden />
      </NavLink>

      <NavLink
        to="/referanslar"
        prefetch="intent"
        onClick={close}
        style={{'--i': 4} as React.CSSProperties}
        className={`${DRAWER_ITEM} inline-block text-folia-ink`}
      >
        Referanslar
        <span className="nav-underline" aria-hidden />
      </NavLink>
    </nav>
  );
}

function Chevron({open}: {open: boolean}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
      className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function NavUnderline() {
  return <span className="nav-underline" />;
}

export function HeaderMenu({
  viewport,
  collections = [],
}: {
  viewport: Viewport;
  collections?: HeaderCollection[];
}) {
  const {close, open} = useAside();

  if (viewport === 'mobile') {
    return <MobileMenu collections={collections} close={close} />;
  }

  return (
    <nav
      className="hidden justify-self-center font-sans text-[12px] font-medium tracking-[0.12em] xl:flex xl:items-center xl:gap-4 2xl:gap-[clamp(16px,2vw,38px)] 2xl:text-[13px] 2xl:tracking-[0.17em]"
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
      <NavLink to={LECHUZA_BASE_PATH} prefetch="intent" className={NAV_ITEM}>
        Lechuza Türkiye
        <NavUnderline />
      </NavLink>
      <NavLink to="/referanslar" prefetch="intent" className={NAV_ITEM}>
        Referanslar
        <NavUnderline />
      </NavLink>
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav
      className="flex items-center justify-self-end gap-0 md:gap-2"
      role="navigation"
    >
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
      <Suspense fallback={null}>
        <Await resolve={isLoggedIn} errorElement={null}>
          {(loggedIn) =>
            loggedIn ? null : (
              <NavLink
                prefetch="intent"
                to="/account/login"
                className="folia-shine ml-2 hidden h-9 items-center rounded-full border border-current px-4 font-sans text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap transition-colors duration-300 hover:border-folia-teal hover:bg-folia-teal hover:text-white md:flex"
              >
                ÜYE OL
              </NavLink>
            )
          }
        </Await>
      </Suspense>
      <HeaderMenuMobileToggle />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="reset flex h-11 w-11 items-center justify-center xl:hidden"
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

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5 C 4.5 15, 19.5 15, 19.5 20.5" />
    </svg>
  );
}

