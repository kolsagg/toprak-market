import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';

export const meta = () => [{title: 'Toprak Market | Hakkımızda'}];

const VALUES: Array<[title: string, body: string]> = [
  [
    'Uzmanlık',
    'Biz sadece satıcı değiliz, üreticiyiz. Hangi bitkinin hangi toprağı sevdiğini biliyoruz.',
  ],
  [
    'Çeşit',
    '10 litre hobi boyundan 200 m²’lik bahçe paketlerine kadar 100’den fazla ürün.',
  ],
  [
    'Güven',
    'Tüm ürünler faturalı, garantili. WhatsApp destek hattımızdan ekim dikim tavsiyesi alabilirsiniz.',
  ],
  [
    'Hız ve Kargo',
    `Saat ${COMPANY.sameDayCutoff}’e kadar verilen siparişler aynı gün kargoda. Üstelik kargo bedava.`,
  ],
];

const STATS: Array<[value: string, label: string]> = [
  ['81 il', 'Türkiye’nin her yerine teslimat'],
  ['100+', 'denenmiş, analiz edilmiş ürün'],
  [COMPANY.sameDayCutoff, 'öncesi siparişler aynı gün kargoda'],
];

export default function Hakkimizda() {
  return (
    <div>
      <section className="relative h-[46vh] min-h-[320px] w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80"
          alt="Gün batımında tarım tarlası"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-folia-ink/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <h1 className="font-display text-[clamp(30px,4.5vw,52px)] font-semibold">
            Hakkımızda
          </h1>
          <p className="mt-3 max-w-[560px] font-sans text-[15px] leading-relaxed md:text-[17px]">
            Toprağa gönül vermiş bir ekibin projesi — Denizli’den Türkiye’nin
            81 iline.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-12">
        <img
          src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80"
          alt="Toprağa fide diken eller"
          className="aspect-[4/5] w-full object-cover"
        />
        <div>
          <h2 className="font-display text-[clamp(24px,3vw,36px)] font-semibold">
            Hikayemiz
          </h2>
          <p className="mt-5 font-sans text-[15px] leading-relaxed text-folia-ink">
            {COMPANY.brand}, 3A Tarım çatısı altında, toprağa gönül vermiş bir
            ekibin projesidir. Merkezimiz Denizli’de olsa da, Türkiye’nin 81
            iline — tohumun umutla buluştuğu her yere — hizmet veriyoruz.
          </p>
          <p className="mt-4 font-sans text-[15px] leading-relaxed text-folia-ink">
            Yola çıkış amacımız basitti: Türkiye’de herkes, balkonunda domates
            yetiştirebilsin, salonunda orkide açtırabilsin.
          </p>
          <p className="mt-4 font-sans text-[15px] leading-relaxed text-folia-ink">
            Piyasadaki standart, kalitesiz toprakların bitki ölümlerine neden
            olduğunu gördük ve Türkiye’nin en iyi toprak üreticileriyle
            anlaştık. Bugün sitemizde bulacağınız her ürün denenmiş, analiz
            edilmiş ve bitki dostu olduğu kanıtlanmış ürünlerdir.
          </p>
        </div>
      </section>

      <section className="bg-folia-teal/5 py-16">
        <div className="mx-auto max-w-[1320px] px-6 md:px-12">
          <h2 className="mb-10 text-center font-display text-[clamp(24px,3vw,36px)] font-semibold">
            Neden {COMPANY.brand}?
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([title, body]) => (
              <div key={title} className="bg-white p-7">
                <h3 className="font-display text-[18px] font-semibold">
                  {title}
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-relaxed text-folia-mist">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1320px] flex-wrap justify-center gap-x-16 gap-y-8 px-6 py-16 text-center md:px-12">
        {STATS.map(([value, label]) => (
          <div key={label}>
            <div className="font-display text-[clamp(28px,3.4vw,40px)] font-semibold text-folia-teal">
              {value}
            </div>
            <div className="mt-1 font-sans text-[14px] uppercase tracking-[0.12em] text-folia-mist">
              {label}
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-neutral-200 py-16 text-center">
        <h2 className="font-display text-[clamp(22px,2.8vw,32px)] font-semibold">
          Doğru toprak {COMPANY.brand}’te
        </h2>
        <p className="mx-auto mt-4 max-w-[560px] px-6 font-sans text-[15px] leading-relaxed text-folia-ink">
          İster ilk defa kaktüs alan bir hobi sever olun, ister profesyonel bir
          sera sahibi.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link
            to="/collections/all"
            prefetch="intent"
            className="inline-block bg-folia-teal px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-folia-teal-dark"
          >
            ÜRÜNLERİ KEŞFET
          </Link>
          <Link
            to="/iletisim"
            prefetch="intent"
            className="inline-block border-2 border-folia-ink px-8 py-3 font-sans text-[13px] font-semibold tracking-wide text-folia-ink transition hover:bg-folia-ink hover:text-white"
          >
            BİZE ULAŞ
          </Link>
        </div>
      </section>
    </div>
  );
}
