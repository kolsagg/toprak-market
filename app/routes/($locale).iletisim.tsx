import {COMPANY} from '~/lib/company';

export const meta = () => [{title: 'Toprak Market | İletişim'}];

const EMAIL = COMPANY.email;
const PHONE = COMPANY.phone;
// tel: needs a bare digit string.
const PHONE_DIGITS = COMPANY.phone.replace(/\D/g, '');

export default function Iletisim() {
  return (
    <div className="mx-auto max-w-[820px] px-6 py-12 md:px-12">
      <h1 className="mb-4 font-display text-[clamp(28px,3.6vw,42px)] font-semibold">
        İletişim
      </h1>
      <p className="mb-10 max-w-xl font-sans text-[15px] leading-relaxed text-folia-mist">
        Ürün seçimi, sipariş ya da toptan alım konusunda yardıma mı ihtiyacın
        var? Aşağıdaki kanallardan bize ulaşabilirsin; genellikle aynı gün
        içinde yanıt veriyoruz.
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="border border-neutral-200 p-6">
          <p className="mb-1 font-sans text-[12px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
            İşletme
          </p>
          <p className="font-sans text-[15px] text-neutral-700">
            {COMPANY.brand} – {COMPANY.legalName}
          </p>
        </div>
        <Channel label="E-posta" value={EMAIL} href={`mailto:${EMAIL}`} />
        <Channel label="Telefon" value={PHONE} href={`tel:${PHONE_DIGITS}`} />
        <div className="border border-neutral-200 p-6">
          <p className="mb-1 font-sans text-[12px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
            Adres
          </p>
          <p className="font-sans text-[15px] text-neutral-700">
            {COMPANY.address}
          </p>
        </div>
      </div>

      <p className="mt-10 font-sans text-[13px] leading-relaxed text-neutral-400">
        Kişisel verilerin, KVKK Aydınlatma Metni kapsamında işlenir. Talepleriniz
        için yukarıdaki e-posta adresini kullanabilirsiniz.
      </p>
    </div>
  );
}

function Channel({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="block border border-neutral-200 p-6 transition hover:border-folia-teal"
    >
      <p className="mb-1 font-sans text-[12px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
        {label}
      </p>
      <p className="font-sans text-[15px] text-folia-teal">{value}</p>
    </a>
  );
}
