export const meta = () => [{title: 'Folia | Sıkça Sorulan Sorular'}];

// TODO(P1): SSS içeriğini Shopify metaobject (faq_item) ile besle.
const FAQS: {q: string; a: string}[] = [
  {
    q: 'Bitkilerim nasıl paketlenip gönderiliyor?',
    a: 'Her bitki, taşıma sırasında zarar görmemesi için özel olarak tasarlanmış kutularda, toprağı sabitlenmiş şekilde gönderilir. Siparişler 1–3 iş günü içinde kargoya verilir.',
  },
  {
    q: 'Bitkim hasarlı gelirse ne yapmalıyım?',
    a: 'Teslimattan sonraki 7 gün içinde fotoğrafla bize ulaş; ürünü ücretsiz değiştirelim veya iade edelim.',
  },
  {
    q: 'Bitki bakımı konusunda destek alabilir miyim?',
    a: 'Evet. Her siparişe ücretsiz bakım rehberi ekliyoruz ve bitki doktorlarımıza WhatsApp üzerinden ulaşabilirsin.',
  },
  {
    q: 'Hangi bölgelere teslimat yapıyorsunuz?',
    a: 'Türkiye genelinde teslimat yapıyoruz. ₺2.500 ve üzeri siparişlerde kargo ücretsizdir.',
  },
  {
    q: 'İade ve cayma hakkım nedir?',
    a: 'Mesafeli satış mevzuatı gereği teslim tarihinden itibaren 14 gün içinde cayma hakkını kullanabilirsin. Detaylar İade & Cayma politikamızdadır.',
  },
];

export default function SSS() {
  return (
    <div className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <h1 className="mb-10 font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
        Sıkça Sorulan Sorular
      </h1>
      <div className="divide-y divide-neutral-200 border-y border-neutral-200">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[18px] font-medium">
              {f.q}
              <span className="ml-4 text-folia-teal transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-folia-mist">
              {f.a}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
