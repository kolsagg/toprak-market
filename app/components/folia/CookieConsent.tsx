import {startTransition, useEffect, useState} from 'react';
import {Link} from 'react-router';

/**
 * KVKK / GDPR-style cookie consent banner.
 *
 * Persists the visitor's choice in localStorage and forwards it to Shopify's
 * Customer Privacy API (when present) via setTrackingConsent. Necessary cookies
 * are always allowed; analytics and marketing are opt-in.
 */
const STORAGE_KEY = 'folia_cookie_consent_v1';

type Consent = {analytics: boolean; marketing: boolean};

function readConsent(): Consent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

function applyToShopify(consent: Consent) {
  const cp = window.Shopify?.customerPrivacy;
  if (!cp?.setTrackingConsent) return;
  cp.setTrackingConsent(
    {
      analytics: consent.analytics,
      marketing: consent.marketing,
      preferences: consent.analytics,
      sale_of_data: consent.marketing,
    },
    () => {},
  );
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(true);

  useEffect(() => {
    const existing = readConsent();
    // Defer the mount-time open so it doesn't interrupt hydration of the
    // page's Suspense boundaries.
    if (existing) applyToShopify(existing);
    else startTransition(() => setOpen(true));

    const reopen = () => {
      const c = readConsent();
      if (c) {
        setAnalytics(c.analytics);
        setMarketing(c.marketing);
      }
      setShowPrefs(true);
      setOpen(true);
    };
    window.addEventListener('folia:open-cookie-prefs', reopen);
    return () => window.removeEventListener('folia:open-cookie-prefs', reopen);
  }, []);

  function save(consent: Consent) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    } catch {
      // ignore storage failures (private mode etc.)
    }
    applyToShopify(consent);
    setOpen(false);
    setShowPrefs(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Çerez tercihleri"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white px-6 py-5 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] md:px-12"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl font-sans text-[14px] leading-relaxed text-neutral-700">
          Deneyimini iyileştirmek için çerezler kullanıyoruz. Zorunlu çerezler
          her zaman aktiftir; analitik ve pazarlama çerezlerini kabul edebilir
          ya da reddedebilirsin. Detay:{' '}
          <Link
            to="/pages/cerez-politikasi"
            className="underline hover:text-folia-teal"
          >
            Çerez Politikası
          </Link>
          .
        </div>

        {showPrefs ? (
          <div className="flex flex-col gap-2 font-sans text-[14px]">
            <label className="flex items-center gap-2 text-neutral-400">
              <input type="checkbox" checked disabled /> Zorunlu (her zaman)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
              />{' '}
              Analitik
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
              />{' '}
              Pazarlama
            </label>
            <button
              onClick={() => save({analytics, marketing})}
              className="mt-1 self-start bg-folia-teal px-6 py-2.5 text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
            >
              Tercihleri Kaydet
            </button>
          </div>
        ) : (
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              onClick={() => setShowPrefs(true)}
              className="px-4 py-2.5 font-sans text-[13px] font-medium text-neutral-600 underline-offset-4 hover:underline"
            >
              Tercihleri Yönet
            </button>
            <button
              onClick={() => save({analytics: false, marketing: false})}
              className="border border-neutral-300 px-6 py-2.5 font-sans text-[13px] font-semibold tracking-wide text-neutral-700 transition hover:bg-neutral-50"
            >
              Reddet
            </button>
            <button
              onClick={() => save({analytics: true, marketing: true})}
              className="bg-folia-teal px-6 py-2.5 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
            >
              Tümünü Kabul Et
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
