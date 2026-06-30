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

const SHOP_LINKS: FooterLink[] = [
  {label: 'Yeni Gelenler', url: '/collections/all?sort=newest'},
  {label: 'Çok Satanlar', url: '/collections/all?sort=featured'},
  {label: 'Tüm Ürünler', url: '/collections/all'},
  {label: 'Kategoriler', url: '/collections'},
  {label: 'Fırsatlar', url: '/firsatlar'},
  {label: 'Favorilerim', url: '/wishlist'},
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
              <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4 md:gap-x-12">
                <FooterColumn title="Mağaza" links={SHOP_LINKS} />
                <FooterColumn title="Keşfet" links={EXPLORE_LINKS} />
                <FooterColumn title="Daha Fazla" links={MORE_LINKS} />
                <NewsletterColumn />
              </div>

              <div className="mt-14 flex flex-col gap-8 border-t border-neutral-100 pt-8 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-2">
                  <p className="font-sans text-[13px] text-neutral-400">
                    © {new Date().getFullYear()} Folia. Tüm hakları saklıdır.
                  </p>
                  <p className="font-sans text-[13px] font-semibold text-neutral-500">
                    Powered by Shopify
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new Event('folia:open-cookie-prefs'))
                    }
                    className="self-start font-sans text-[13px] text-neutral-400 underline-offset-4 hover:underline"
                  >
                    Çerez Tercihleri
                  </button>
                </div>

                <div className="flex flex-col items-start gap-5 md:items-end">
                  <CountrySelector />
                  <PaymentIcons />
                </div>
              </div>
            </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

function FooterColumn({title, links}: {title: string; links: FooterLink[]}) {
  return (
    <div>
      <p className="font-sans text-[12px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
        {title}
      </p>
      <div className="mt-8 flex flex-col gap-4 font-sans text-[15px] text-neutral-700">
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
      <p className="font-sans text-[12px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
        Özel Avantajlar
      </p>
      {/* TODO(P1): wire to Shopify customer marketing consent with KVKK notice. */}
      <form
        className="mt-8 flex max-w-[330px] items-center border-b border-neutral-300 pb-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          type="email"
          required
          placeholder="E-posta adresin"
          aria-label="E-posta adresi"
          className="flex-1 bg-transparent font-sans text-base text-neutral-800 outline-none"
        />
        <button type="submit" aria-label="Abone ol" className="text-neutral-700">
          <svg width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="0" y1="7" x2="22" y2="7" />
            <path d="M16 2 L22 7 L16 12" />
          </svg>
        </button>
      </form>
      <p className="mt-4 max-w-[330px] font-sans text-[13px] leading-relaxed text-neutral-400">
        Ücretsiz üyeliğimize katıl; özel fırsatlar, yeni ürünler ve
        etkinliklerden ilk sen haberdar ol.
      </p>
    </div>
  );
}

// Visual-only market indicator. The store is single-market (TR-TR) today, so
// this is a static label, not a functional locale/currency switcher.
function CountrySelector() {
  return (
    <div className="flex items-center gap-2 font-sans text-[13px] text-neutral-600">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
      </svg>
      <span>Türkiye (TRY ₺)</span>
    </div>
  );
}

// Card brands accepted in Turkey via third-party gateways (iyzico/PayTR etc.) —
// Shopify Payments is not available in TR. Decorative badges only.
function PaymentIcons() {
  return (
    <div className="flex items-center gap-2" aria-label="Kabul edilen ödeme yöntemleri">
      <Badge label="Visa">
        <text
          x="19"
          y="17"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontWeight="bold"
          fontStyle="italic"
          fontSize="10"
          fill="#1A1F71"
        >
          VISA
        </text>
      </Badge>
      <Badge label="Mastercard">
        <circle cx="16" cy="13" r="6" fill="#EB001B" />
        <circle cx="23" cy="13" r="6" fill="#F79E1B" fillOpacity="0.85" />
      </Badge>
      <Badge label="Troy">
        <text
          x="19"
          y="17"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontWeight="bold"
          fontStyle="italic"
          fontSize="9"
          fill="#00A0AF"
        >
          troy
        </text>
      </Badge>
      <Badge label="American Express" fill="#1F72CF">
        <text
          x="19"
          y="16"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontWeight="bold"
          fontSize="6.5"
          fill="#fff"
        >
          AMEX
        </text>
      </Badge>
    </div>
  );
}

function Badge({
  label,
  fill = '#fff',
  children,
}: {
  label: string;
  fill?: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      width="38"
      height="26"
      viewBox="0 0 38 26"
      role="img"
      aria-label={label}
      className="shrink-0"
    >
      <rect
        width="38"
        height="26"
        rx="4"
        fill={fill}
        stroke="#e5e5e5"
        strokeWidth="1"
      />
      {children}
    </svg>
  );
}

