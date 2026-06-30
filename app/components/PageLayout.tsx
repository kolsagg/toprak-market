import {Await, Link, useLocation} from 'react-router';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside, useAside} from '~/components/Aside';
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

export type HeaderCollection = {id: string; title: string; handle: string};

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  announcements: string[];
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
  announcements,
  headerCollections,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  const {pathname} = useLocation();
  // Home renders a full-bleed hero under the transparent fixed header; every
  // other route needs top padding so content clears the fixed header.
  const isHome = /^\/(?:[a-z]{2}-[a-z]{2}\/?)?$/i.test(pathname);

  return (
    <Aside.Provider>
      <RouteProgress />
      <CartAside cart={cart} />
      <SearchAside />
      <MobileMenuAside />
      <CategoriesAside collections={headerCollections} />
      <AboutAside />
      {header && (
        <Header
          header={header}
          announcements={announcements}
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

function SearchAside() {
  const queriesDatalistId = useId();
  const {close} = useAside();
  return (
    <Aside type="search" heading={null}>
      <SearchFormPredictive>
        {({fetchResults, inputRef}) => (
          <div className="border-b border-neutral-200">
            <div className="mx-auto flex max-w-[1000px] items-center gap-4 px-6 py-5">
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
                placeholder="Ara…"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                className="m-0 flex-1 border-0 bg-transparent p-0 font-sans text-[18px] outline-none placeholder:text-neutral-400"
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
                className="shrink-0 font-sans text-[13px] text-folia-mist transition hover:text-folia-ink"
              >
                Temizle
              </button>
              <button
                onClick={close}
                aria-label="Kapat"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-folia-ink/60 transition hover:text-folia-ink"
              >
                <svg
                  width="20"
                  height="20"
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
          </div>
        )}
      </SearchFormPredictive>

      <div className="mx-auto max-h-[68vh] max-w-[1000px] overflow-y-auto px-6 py-6">
        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (state === 'loading' && term.current) {
              return (
                <div className="mt-6 font-sans text-[14px] text-folia-mist">
                  Yükleniyor…
                </div>
              );
            }

            if (!total) {
              return <SearchResultsPredictive.Empty term={term} />;
            }

            return (
              <>
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    className="mt-4 block bg-folia-ink py-3.5 text-center font-sans text-[13px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-folia-ink/90"
                  >
                    “{term.current}” için ara
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

function MobileMenuAside() {
  return (
    <Aside type="mobile" heading="MENÜ">
      <HeaderMenu viewport="mobile" />
    </Aside>
  );
}

function CategoriesAside({collections}: {collections: HeaderCollection[]}) {
  const {close} = useAside();
  return (
    <Aside type="categories" heading="KATEGORİLER">
      <nav className="flex flex-col items-start gap-1 pl-[12%]" role="navigation">
        {collections.length ? (
          collections.map((collection) => (
            <Link
              key={collection.id}
              to={`/collections/${collection.handle}`}
              prefetch="intent"
              onClick={close}
              className="group relative inline-block w-fit py-1.5 font-display text-[clamp(16px,2vw,21px)] font-semibold leading-snug text-folia-ink transition-opacity hover:opacity-60"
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
  const links: Array<[string, string]> = [
    ['Hikayemiz', '/pages/hakkimizda'],
    ['İletişime Geç', '/iletisim'],
    ['SSS', '/sss'],
    ['Blog', '/blogs'],
  ];
  return (
    <Aside type="about" heading="HAKKIMIZDA">
      <nav className="flex flex-col items-start gap-1 pl-[12%]" role="navigation">
        {links.map(([label, to]) => (
          <Link
            key={to}
            to={to}
            prefetch="intent"
            onClick={close}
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
