import {Link} from 'react-router';
import {LechuzaWordmark} from '~/components/lechuza/LechuzaWordmark';
import {LECHUZA_BASE_PATH} from '~/lib/lechuza';

/**
 * Ana sayfadaki Lechuza Türkiye bandı: açık gri zemin üzerinde logo, kısa
 * tanıtım ve alt siteye giden buton. Statik içerik, loader verisi yok.
 */
export function LechuzaPromo() {
  return (
    <section aria-label="Lechuza Türkiye" className="bg-lechuza-soft">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-[minmax(0,42%)_1fr] md:gap-12 md:px-12 md:py-20">
        <div className="flex justify-center md:justify-start">
          <LechuzaWordmark size="lg" />
        </div>

        <div>
          <p className="mb-4 font-sans text-[13px] font-medium tracking-[0.3em] text-folia-terracotta">
            LECHUZA TÜRKİYE
          </p>
          <h2 className="m-0 max-w-[520px] font-display text-[clamp(30px,4vw,48px)] font-semibold leading-[1.1] text-folia-ink">
            Akıllı Saksılar
          </h2>
          <p className="mt-6 max-w-[520px] font-sans text-[16px] leading-loose text-folia-mist">
            Su deposu sayesinde bitkileriniz haftalarca kendi kendine yetsin.
            Lechuza saksıları ve PON substrat, Toprak Market güvencesiyle artık
            Türkiye’de.
          </p>
          <Link
            to={LECHUZA_BASE_PATH}
            prefetch="intent"
            className="mt-9 inline-block border-2 border-folia-ink bg-folia-ink px-6 py-4 font-sans text-[12px] font-semibold tracking-[0.14em] whitespace-nowrap text-white transition-colors duration-300 hover:bg-transparent hover:text-folia-ink md:px-10 md:text-[13px] md:tracking-[0.2em]"
          >
            LECHUZA TÜRKİYE’Yİ KEŞFET →
          </Link>
        </div>
      </div>
    </section>
  );
}
