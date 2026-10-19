import {Await, Link, useLocation} from 'react-router';
import {Suspense, useEffect} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside, useAside} from '~/components/Aside';
import {DISCOUNT_COLLECTION_HANDLE} from '~/lib/collectionOrder';
import {ABOUT_LINKS, type HeaderCollection} from '~/lib/nav';
import {Footer} from '~/components/Footer';
import {WhatsAppButton} from '~/components/folia/WhatsAppButton';
import {CookieConsent} from '~/components/folia/CookieConsent';
import {RouteProgress} from '~/components/folia/RouteProgress';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import {LechuzaHeader} from '~/components/lechuza/LechuzaHeader';
import {LechuzaFooter} from '~/components/lechuza/LechuzaFooter';
import {isLechuzaPath} from '~/lib/lechuza';

export type {HeaderCollection} from '~/lib/nav';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  headerCollections: HeaderCollection[];
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  headerCollections,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  const {pathname} = useLocation();
  // Home renders a full-bleed hero under the transparent fixed header; every
  // other route needs top padding so content clears the fixed header.
  const isHome = /^\/(?:[a-z]{2}-[a-z]{2}\/?)?$/i.test(pathname);

  // Lechuza Türkiye alt sitesi kendi başlık/alt bilgisini kullanır; aynı sepet
  // çekmecesi ve çerez bildirimi paylaşılır, ana site çekmeceleri takılmaz.
  if (isLechuzaPath(pathname)) {
    return (
      <Aside.Provider>
        <RouteProgress />
        <CartAside cart={cart} />
        <div className="lechuza-theme">
          <LechuzaHeader cart={cart} />
          <main>{children}</main>
          <LechuzaFooter />
        </div>
        <CookieConsent />
      </Aside.Provider>
    );
  }

  return (
    <Aside.Provider>
      <RouteProgress />
      <CartAside cart={cart} />
      <SearchAside collections={headerCollections} />
      <MobileMenuAside collections={headerCollections} />
      <CategoriesAside collections={headerCollections} />
      <AboutAside />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main className={isHome ? undefined : 'pt-[112px]'}>{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
      <WhatsAppButton />
      <CookieConsent />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="SEPET">
      <Suspense fallback={<p className="p-4 font-sans text-sm text-folia-mist">Sepet yükleniyor…</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside({collections}: {collections: HeaderCollection[]}) {
  const {type, close} = useAside();
  // Focus the input as soon as the panel opens so the user can type without a
  // second click. A single rAF fires before the panel finishes revealing and
  // the focus doesn't stick, so retry across frames until it lands (capped).
  useEffect(() => {
    if (type !== 'search') return;
    let raf = 0;
    let tries = 0;
    const attempt = () => {
      const el = document.querySelector<HTMLInputElement>(
        '.overlay.search input[type="search"]',
      );
      el?.focus();
      if (document.activeElement !== el && tries++ < 45) {
        raf = requestAnimationFrame(attempt);
      }
    };
    raf = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(raf);
  }, [type]);
  return (
    <Aside type="search" heading={null}>
      {/* max-w-none/w-full override reset.css's global `form { max-width: 400px }`
          which otherwise shrinks the panel to a narrow top-left box. */}
      <SearchFormPredictive className="predictive-search-form w-full max-w-none">
        {({fetchResults, inputRef}) => (
          <div className="relative border-b border-neutral-200 px-6 py-6">
            <div className="mx-auto flex max-w-[760px] items-center gap-3 rounded-full bg-neutral-100 px-6 py-4">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="shrink-0 text-folia-mist"
                aria-hidden
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Ürün, kategori veya sayfa ara…"
                ref={inputRef}
                type="search"
                autoComplete="off"
                className="m-0 flex-1 border-0 bg-transparent p-0 font-sans text-[17px] outline-none placeholder:text-neutral-400"
              />
              <button
                type="button"
                onClick={() => {
                  const el = inputRef.current;
                  if (el) {
                    el.value = '';
                    el.dispatchEvent(new Event('input', {bubbles: true}));
                    el.focus();
                  }
                }}
                aria-label="Temizle"
                className="shrink-0 cursor-pointer font-sans text-[13px] text-folia-mist transition hover:text-folia-ink"
              >
                Temizle
              </button>
            </div>
            <button
              onClick={close}
              aria-label="Kapat"
              className="absolute right-6 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-folia-ink/60 transition hover:text-folia-ink"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden
              >
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
            </button>
          </div>
        )}
      </SearchFormPredictive>

      <div className="mx-auto max-h-[64vh] max-w-[1000px] overflow-y-auto px-6 py-10">
        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {pages, products} = items;

            // Empty state: no term typed yet — curated categories + info.
            if (!term.current) {
              return (
                <SearchEmptyState
                  collections={collections}
                  closeSearch={closeSearch}
                />
              );
            }

            // Keep showing the last results while a new query loads so the
            // panel never blanks/flashes between keystrokes. Only fall back to
            // a loading line when there is nothing to show yet.
            if (!total) {
              if (state === 'loading') {
                return (
                  <p className="py-10 text-center font-sans text-[14px] text-folia-mist">
                    Aranıyor…
                  </p>
                );
              }
              return <SearchResultsPredictive.Empty term={term} />;
            }

            const hasPages = pages.length > 0;
            return (
              <div
                className={
                  hasPages
                    ? 'grid gap-10 md:grid-cols-[1fr_minmax(0,200px)]'
                    : 'flex flex-col gap-10'
                }
              >
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                {hasPages && (
                  <div className="md:border-l md:border-neutral-100 md:pl-8">
                    <SearchResultsPredictive.Pages
                      pages={pages}
                      closeSearch={closeSearch}
                      term={term}
                    />
                  </div>
                )}
                <Link
                  onClick={closeSearch}
                  to={`${SEARCH_ENDPOINT}?q=${encodeURIComponent(term.current)}`}
                  className={`folia-shine mx-auto block w-full max-w-[420px] bg-folia-ink py-3.5 text-center font-sans text-[13px] font-semibold uppercase tracking-[0.18em] text-white ${hasPages ? 'md:col-span-2' : ''}`}
                >
                  “{term.current}” için tüm sonuçlar
                </Link>
              </div>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

/** How many category shortcuts the search panel shows before "Tüm Koleksiyonlar". */
const SEARCH_CATEGORY_LIMIT = 7;

function SearchEmptyState({
  collections,
  closeSearch,
}: {
  collections: HeaderCollection[];
  closeSearch: () => void;
}) {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <h5 className="mb-5 font-sans text-[12px] font-semibold uppercase tracking-[0.18em] text-folia-mist">
          Kategoriler
        </h5>
        <ul className="flex flex-col gap-3">
          {(collections.length
            ? [
                // A shortcut column, not the full index — the header panel
                // carries all of them, so cap this list and link out.
                ...collections
                  .slice(0, SEARCH_CATEGORY_LIMIT)
                  .map((c) => [c.title, `/collections/${c.handle}`]),
                ['Tüm Koleksiyonlar', '/collections'],
              ]
            : [['Tüm Koleksiyonlar', '/collections']]
          ).map(([label, to]) => (
            <li key={to}>
              <Link
                to={to}
                prefetch="intent"
                onClick={closeSearch}
                className="font-sans text-[16px] text-folia-ink transition-colors hover:text-folia-teal"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h5 className="mb-5 font-sans text-[12px] font-semibold uppercase tracking-[0.18em] text-folia-mist">
          Hakkımızda
        </h5>
        <ul className="flex flex-col gap-3">
          {ABOUT_LINKS.map(([label, to]) => (
            <li key={to}>
              <Link
                to={to}
                prefetch="intent"
                onClick={closeSearch}
                className="font-sans text-[16px] text-folia-ink transition-colors hover:text-folia-teal"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MobileMenuAside({collections}: {collections: HeaderCollection[]}) {
  return (
    <Aside type="mobile" heading="MENÜ">
      <HeaderMenu viewport="mobile" collections={collections} />
    </Aside>
  );
}

function CategoriesAside({collections}: {collections: HeaderCollection[]}) {
  const {close} = useAside();
  return (
    <Aside type="categories" heading="KATEGORİLER">
      <nav className="flex flex-col items-start gap-1 pl-[12%]" role="navigation">
        {collections.length ? (
          collections.map((collection, i) => (
            <Link
              key={collection.id}
              to={`/collections/${collection.handle}`}
              prefetch="intent"
              onClick={close}
              style={{'--i': i} as React.CSSProperties}
              className={`group relative inline-block w-fit py-1.5 font-display text-[clamp(16px,2vw,21px)] font-semibold leading-snug transition-opacity hover:opacity-60 ${collection.handle === DISCOUNT_COLLECTION_HANDLE ? 'text-folia-terracotta-deep' : 'text-folia-ink'}`}
            >
              {collection.title}
              <span className="nav-underline" aria-hidden />
            </Link>
          ))
        ) : (
          <Link
            to="/collections"
            prefetch="intent"
            onClick={close}
            className="group relative inline-block w-fit py-1.5 font-display text-[clamp(16px,2vw,21px)] font-semibold leading-snug text-folia-ink transition-opacity hover:opacity-60"
          >
            Tüm Koleksiyonlar
            <span className="nav-underline" aria-hidden />
          </Link>
        )}
      </nav>
    </Aside>
  );
}

function AboutAside() {
  const {close} = useAside();
  return (
    <Aside type="about" heading="HAKKIMIZDA">
      <nav className="flex flex-col items-start gap-1 pl-[12%]" role="navigation">
        {ABOUT_LINKS.map(([label, to], i) => (
          <Link
            key={to}
            to={to}
            prefetch="intent"
            onClick={close}
            style={{'--i': i} as React.CSSProperties}
            className="group relative inline-block w-fit py-1.5 font-display text-[clamp(16px,2vw,21px)] font-semibold leading-snug text-folia-ink transition-opacity hover:opacity-60"
          >
            {label}
            <span className="nav-underline" aria-hidden />
          </Link>
        ))}
      </nav>
    </Aside>
  );
}
