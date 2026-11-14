const ICON_PROPS = {
  width: 30,
  height: 30,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const FEATURES = [
  {
    title: 'Dahili su deposu',
    text: 'Saksının tabanındaki depo, bitkiye ihtiyacı kadar suyu kendiliğinden verir.',
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M12 3.5c3 3.6 5 6.3 5 9a5 5 0 0 1-10 0c0-2.7 2-5.4 5-9Z" />
      </svg>
    ),
  },
  {
    title: 'Su seviye göstergesi',
    text: 'Ne zaman su ekleyeceğinizi gösterir; tahmin yürütmeye gerek kalmaz.',
    icon: (
      <svg {...ICON_PROPS}>
        <rect x="9" y="3" width="6" height="18" rx="3" />
        <path d="M9 13h6M12 16.5v1" />
      </svg>
    ),
  },
  {
    title: 'PON substrat',
    text: 'Mineral yapılı substrat kökleri havalandırır, suyu dengeli dağıtır.',
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="7.5" cy="15.5" r="3" />
        <circle cx="16" cy="16.5" r="2.5" />
        <circle cx="12.5" cy="8" r="3.5" />
      </svg>
    ),
  },
  {
    title: 'Toprak Market güvencesi',
    text: 'Türkiye içinden gönderim, satış sonrası destek ve kolay iade.',
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M12 3 5 5.5v6c0 4.3 2.9 7.6 7 9.5 4.1-1.9 7-5.2 7-9.5v-6L12 3Z" />
        <path d="m9 12 2.2 2.2L15.2 10" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    title: 'Bitkinizi yerleştirin',
    text: 'Bitkiyi saksıya alın, kök çevresini PON substrat ile doldurun.',
  },
  {
    title: 'Depoyu doldurun',
    text: 'Kökler depoya ulaşana kadar ilk haftalarda üstten sulayın, sonra su deposunu doldurun.',
  },
  {
    title: 'Göstergeyi izleyin',
    text: 'Gösterge en alt seviyeye inince depoyu yeniden doldurmanız yeterli.',
  },
];

/** Liste sayfasının üstündeki özellik şeridi. */
export function LechuzaFeatures() {
  return (
    <section
      aria-label="Lechuza özellikleri"
      className="border-y border-lechuza-line bg-lechuza-soft"
    >
      <ul className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-6 gap-y-8 px-6 py-10 md:px-12 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="flex flex-col items-start gap-2">
            <span className="text-lechuza-magenta">{feature.icon}</span>
            <span className="text-[16px] font-bold">{feature.title}</span>
            <span className="text-[14px] leading-[21px] text-lechuza-muted">
              {feature.text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Ürün listesinin altındaki "nasıl çalışır" bölümü. */
export function LechuzaHowItWorks() {
  return (
    <section className="bg-lechuza-soft">
      <div className="mx-auto max-w-[1320px] px-6 py-14 md:px-12 md:py-20">
        <h2 className="text-center text-[clamp(24px,3vw,34px)] font-semibold leading-tight">
          Akıllı saksı nasıl çalışır?
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t border-lechuza-line pt-5">
              <span className="text-[34px] font-semibold leading-none text-lechuza-magenta">
                {index + 1}
              </span>
              <h3 className="mt-3 text-[18px] font-bold">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-[23px] text-lechuza-muted">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
