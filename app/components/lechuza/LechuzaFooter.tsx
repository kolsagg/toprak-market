import {Link, useLocation} from 'react-router';
import {COMPANY} from '~/lib/company';
import {lechuzaBasePath} from './paths';

const LEGAL_LINKS = [
  {label: 'Mesafeli Satış Sözleşmesi', to: '/mesafeli-satis-sozlesmesi'},
  {label: 'Kullanım Şartları', to: '/kullanim-sartlari'},
  {label: 'Gizlilik Politikası', to: '/gizlilik-politikasi'},
  {label: 'Kargo & İade', to: '/kargo-ve-iade'},
  {label: 'Çerez Politikası', to: '/cerez-politikasi'},
  {label: 'Yasal Bildirim', to: '/yasal-bildirim'},
];

const LINK_CLASS = 'hover:text-lechuza-magenta';

export function LechuzaFooter() {
  const {pathname} = useLocation();
  const base = lechuzaBasePath(pathname);
  return (
    <footer>
      <div className="bg-black px-6 py-5 text-center text-[15px] text-white">
        Kendi kendini sulayan saksılar - Türkiye&apos;de Toprak Market güvencesiyle
      </div>
      <div className="bg-lechuza-soft">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-6 py-12 md:grid-cols-3 md:px-12">
          <div>
            <h2 className="mb-4 text-[16px] font-bold">Yardım ve İletişim</h2>
            <ul className="flex flex-col gap-2 text-[15px] text-lechuza-graphite">
              <li>
                <a
                  href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}
                  className={LINK_CLASS}
                >
                  {COMPANY.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY.email}`} className={LINK_CLASS}>
                  {COMPANY.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${COMPANY.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_CLASS}
                >
                  WhatsApp ile yazın
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-[16px] font-bold">Alışveriş</h2>
            <ul className="flex flex-col gap-2 text-[15px] text-lechuza-graphite">
              <li>
                <Link to={base} className={LINK_CLASS}>
                  Tüm Ürünler
                </Link>
              </li>
              <li>
                <Link to={`${base}?tur=saksi`} className={LINK_CLASS}>
                  Saksılar
                </Link>
              </li>
              <li>
                <Link to={`${base}?tur=pon`} className={LINK_CLASS}>
                  PON Substrat
                </Link>
              </li>
              <li>
                <Link to="/iletisim" className={LINK_CLASS}>
                  İletişim
                </Link>
              </li>
              <li>
                <Link to="/sss" className={LINK_CLASS}>
                  Sıkça Sorulan Sorular
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-[16px] font-bold">Yasal</h2>
            <ul className="flex flex-col gap-2 text-[15px] text-lechuza-graphite">
              {LEGAL_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={LINK_CLASS}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="border-t border-lechuza-line px-6 py-5 text-center text-[13px] text-lechuza-muted">
          © {new Date().getFullYear()} Lechuza Türkiye - Toprak Market
        </p>
      </div>
    </footer>
  );
}
