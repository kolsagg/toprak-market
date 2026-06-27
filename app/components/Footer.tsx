import {Suspense} from 'react';
import {Await, NavLink} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

type FooterLink = {label: string; url: string};

// Curated Folia footer columns. The "Mağaza" column is replaced by the
// Shopify-managed footer menu when one is configured (see ShopColumn).
const EXPLORE_LINKS: FooterLink[] = [
  {label: 'Hakkımızda', url: '/pages/hakkimizda'},
  {label: 'Kullanım Şartları', url: '/policies/terms-of-service'},
  {label: 'Gizlilik Politikası', url: '/policies/privacy-policy'},
  {label: 'Kargo & İade', url: '/policies/refund-policy'},
  {label: 'Çerez Politikası', url: '/pages/cerez-politikasi'},
];

const MORE_LINKS: FooterLink[] = [
  {label: 'Hesabım', url: '/account'},
  {label: 'İletişim', url: '/iletisim'},
  {label: 'SSS', url: '/sss'},
  {label: 'Mesafeli Satış Sözleşmesi', url: '/policies/subscription-policy'},
];

export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}: FooterProps) {
  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className="border-t border-neutral-100 bg-white">
            <div className="mx-auto max-w-[1320px] px-6 py-16 md:px-12">
              <div className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-10">
                <ShopColumn
                  footer={footer}
                  primaryDomainUrl={header.shop.primaryDomain?.url}
                  publicStoreDomain={publicStoreDomain}
                />
                <FooterColumn title="Keşfet" links={EXPLORE_LINKS} />
                <FooterColumn title="Daha Fazla" links={MORE_LINKS} />
                <NewsletterColumn />
              </div>

              <div className="mt-14 flex flex-col items-center gap-3 border-t border-neutral-100 pt-7 md:flex-row md:justify-between">
                <span className="font-display text-2xl font-semibold text-folia-ink">
                  Folia
                </span>
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new Event('folia:open-cookie-prefs'),
                      )
                    }
                    className="font-sans text-[13px] text-neutral-500 underline-offset-4 hover:underline"
                  >
                    Çerez Tercihleri
                  </button>
                  <p className="font-sans text-[13px] text-neutral-400">
                    © {new Date().getFullYear()} Folia. Tüm hakları saklıdır.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

function ShopColumn({
  footer,
  primaryDomainUrl,
  publicStoreDomain,
}: {
  footer: FooterQuery | null;
  primaryDomainUrl?: string;
  publicStoreDomain: string;
}) {
  const items = footer?.menu?.items?.length
    ? footer.menu.items
        .map((item) => {
          if (!item.url) return null;
          const url =
            item.url.includes('myshopify.com') ||
            item.url.includes(publicStoreDomain) ||
            (primaryDomainUrl && item.url.includes(primaryDomainUrl))
              ? new URL(item.url).pathname
              : item.url;
          return {label: item.title, url};
        })
        .filter((x): x is FooterLink => x !== null)
    : FALLBACK_SHOP_LINKS;

  return <FooterColumn title="Mağaza" links={items} />;
}

function FooterColumn({title, links}: {title: string; links: FooterLink[]}) {
  return (
    <div>
      <p className="mb-5 font-sans text-[12px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
        {title}
      </p>
      <div className="flex flex-col gap-3.5 font-sans text-[15px] text-neutral-700">
        {links.map((link) =>
          link.url.startsWith('/') ? (
            <NavLink
              key={link.url}
              to={link.url}
              prefetch="intent"
              className="self-start transition-colors hover:text-folia-teal"
            >
              {link.label}
            </NavLink>
          ) : (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start transition-colors hover:text-folia-teal"
            >
              {link.label}
            </a>
          ),
        )}
      </div>
    </div>
  );
}

function NewsletterColumn() {
  return (
    <div>
      <p className="mb-5 font-sans text-[12px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
        Özel Avantajlar
      </p>
      {/* TODO(P1): wire to Shopify customer marketing consent with KVKK notice. */}
      <form
        className="flex max-w-[330px] items-center border-b border-neutral-300 pb-2.5"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          type="email"
          required
          placeholder="E-posta adresin"
          aria-label="E-posta adresi"
          className="flex-1 bg-transparent font-sans text-[15px] text-neutral-800 outline-none"
        />
        <button type="submit" aria-label="Abone ol" className="text-neutral-700">
          <svg width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="0" y1="7" x2="22" y2="7" />
            <path d="M16 2 L22 7 L16 12" />
          </svg>
        </button>
      </form>
      <p className="mt-4 max-w-[330px] font-sans text-[13px] leading-relaxed text-neutral-400">
        Ücretsiz üyeliğimize katıl; özel fırsatlar, yeni bitkiler ve
        etkinliklerden ilk sen haberdar ol.
      </p>
    </div>
  );
}

const FALLBACK_SHOP_LINKS: FooterLink[] = [
  {label: 'Yeni Gelenler', url: '/collections/all'},
  {label: 'Çok Satanlar', url: '/collections/all'},
  {label: 'Hediyeler', url: '/collections/all'},
  {label: 'İndirimler', url: '/collections/all'},
  {label: 'Bitki Drop', url: '/collections/all'},
];
