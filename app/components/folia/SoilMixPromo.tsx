import {Link} from 'react-router';
import {SOIL_MIX_HANDLE} from '~/lib/soilMix';
import promoImage from '~/assets/toprak-karisimi.webp';

const STEPS = [
  {title: 'Ana Torf', text: 'Temel yapıyı seç'},
  {title: 'Düzenleyici', text: 'Toprağı geliştir'},
  {title: 'Gübre', text: 'Besini ekle'},
];

/**
 * Homepage feature band for the "Kendin Seç" mix builder. A square promo
 * image (a rounded, shadowed card) sits beside a short pitch and a CTA to the
 * builder PDP. Static content — no loader data. Sits on the default page
 * background like the other product sections.
 */
export function SoilMixPromo() {
  return (
    <section>
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-6 py-16 md:grid-cols-[minmax(0,42%)_1fr] md:px-12 md:py-20">
        <div className="flex justify-center md:justify-start">
          <img
            src={promoImage}
            alt="Bez torbada hazır toprak karışımı: sen seç, biz karıştırıp gönderelim"
            className="aspect-square w-full max-w-[380px] rounded-2xl object-cover shadow-[0_24px_50px_-24px_rgba(34,32,24,0.45)]"
            loading="lazy"
          />
        </div>

        <div className="order-first md:order-none">
          <p className="mb-4 font-sans text-[13px] font-medium tracking-[0.3em] text-folia-terracotta">
            SANA ÖZEL KARIŞIM
          </p>
          <h2 className="m-0 max-w-[520px] font-display text-[clamp(30px,4vw,48px)] font-semibold leading-[1.1] text-folia-ink">
            Toprağını Kendin Seç
          </h2>
          <p className="mt-6 max-w-[520px] font-sans text-[16px] leading-loose text-folia-mist">
            Bitkine uygun içerikleri seç, litresini belirle; biz taze hazırlayıp
            gönderelim. Ana torf, düzenleyici ve organik gübreyi dilediğin gibi
            birleştir.
          </p>

          <ol className="mt-8 grid max-w-[520px] grid-cols-1 gap-5 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-folia-teal font-sans text-[13px] font-semibold text-white">
                  {index + 1}
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-[15px] font-semibold text-folia-ink">
                    {step.title}
                  </span>
                  <span className="mt-0.5 font-sans text-[13px] leading-snug text-folia-mist">
                    {step.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          <Link
            to={`/products/${SOIL_MIX_HANDLE}`}
            prefetch="intent"
            className="folia-shine mt-9 inline-block bg-folia-teal px-10 py-4 font-sans text-[13px] font-semibold tracking-[0.2em] text-white"
          >
            KARIŞIMINI OLUŞTUR →
          </Link>
        </div>
      </div>
    </section>
  );
}
