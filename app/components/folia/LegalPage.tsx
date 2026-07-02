import type {ReactNode} from 'react';

/**
 * Yasal sayfaların ortak düzeni: başlık + son güncelleme tarihi + bölümler.
 * İçerik JSX olarak gelir; prose stilleri LegalSection içinde.
 */
export function LegalPage({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <header className="mb-10">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
          {title}
        </h1>
        <p className="mt-2 font-sans text-[13px] text-folia-mist">
          Son güncelleme: {updatedAt}
        </p>
      </header>
      <div className="font-sans text-[15px] leading-relaxed text-folia-ink">
        {children}
      </div>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-display text-[22px] font-semibold">{title}</h2>
      <div className="space-y-4 [&_a]:text-folia-teal [&_a]:underline [&_li]:mb-1 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
