import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Çerez Politikası'}];

const COOKIE_ROWS: Array<[name: string, purpose: string, duration: string]> = [
  [
    'folia_cookie_consent_v1',
    'Çerez tercihinizi saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'folia_wishlist_v1',
    'Favori ürünlerinizi cihazınızda saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'folia_recently_viewed_v1',
    'Son gezdiğiniz ürünleri cihazınızda saklar (zorunlu)',
    'Kalıcı (localStorage)',
  ],
  [
    'cart / Shopify çerezleri',
    'Sepetinizi ve oturumunuzu yönetir (zorunlu)',
    'Oturum / 14 gün',
  ],
  [
    'Analitik çerezler',
    'Site kullanımını anonim ölçer (izne bağlı)',
    'Değişken',
  ],
  [
    'Pazarlama çerezleri',
    'İlgi alanına göre kampanya gösterimi (izne bağlı)',
    'Değişken',
  ],
];

export default function CerezPolitikasi() {
  return (
    <LegalPage title="Çerez Politikası" updatedAt="2 Temmuz 2026">
      <LegalSection title="Çerez Nedir?">
        <p>
          Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınıza
          kaydedilen küçük metin dosyalarıdır. {COMPANY.brand}, benzer amaçla
          tarayıcının localStorage alanını da kullanır; bu politika her
          ikisini de kapsar.
        </p>
      </LegalSection>
      <LegalSection title="Kullandığımız Kategoriler">
        <ul>
          <li>
            <strong>Zorunlu:</strong> sepet, oturum ve tercihler — site bunlar
            olmadan çalışmaz, izne tabi değildir.
          </li>
          <li>
            <strong>Analitik:</strong> siteyi nasıl kullandığınızı anonim
            olarak ölçer — yalnızca izin verirseniz çalışır.
          </li>
          <li>
            <strong>Pazarlama:</strong> ilgi alanınıza uygun kampanyalar —
            yalnızca izin verirseniz çalışır.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="Çerez Tablosu">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-neutral-300">
                <th className="py-2 pr-4 font-semibold">Ad</th>
                <th className="py-2 pr-4 font-semibold">Amaç</th>
                <th className="py-2 font-semibold">Süre</th>
              </tr>
            </thead>
            <tbody>
              {COOKIE_ROWS.map(([name, purpose, duration]) => (
                <tr key={name} className="border-b border-neutral-200">
                  <td className="py-2 pr-4 align-top font-medium">{name}</td>
                  <td className="py-2 pr-4 align-top">{purpose}</td>
                  <td className="py-2 align-top">{duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LegalSection>
      <LegalSection title="Tercihlerinizi Yönetme">
        <p>
          İlk ziyaretinizde çıkan bantta analitik ve pazarlama çerezlerini ayrı
          ayrı kabul veya reddedebilirsiniz. Kararınızı daha sonra sayfa
          altındaki “Çerez Tercihleri” bağlantısından değiştirebilirsiniz.
          Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya
          engelleyebilirsiniz; zorunlu çerezlerin engellenmesi sitenin
          çalışmasını bozabilir.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
