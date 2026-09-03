import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Kargo ve İade'}];

export default function KargoVeIade() {
  return (
    <LegalPage title="Kargo ve İade" updatedAt="2 Temmuz 2026">
      <LegalSection title="Teslimat">
        <p>
          Saat {COMPANY.sameDayCutoff}’e kadar verilen siparişler aynı gün,
          sonrasındakiler bir sonraki iş günü kargoya verilir. Teslimat
          genellikle {COMPANY.deliveryWindow} sürer. Türkiye genelinde
          teslimat yapıyoruz.
          Ürünler, taşıma sırasında zarar görmemesi için özenle paketlenerek
          gönderilir.
        </p>
      </LegalSection>
      <LegalSection title="Kargo Ücreti">
        <p>
          Tüm siparişlerde kargo ücretsizdir; teslimat için ek bir kargo bedeli
          alınmaz.
        </p>
      </LegalSection>
      <LegalSection title="Hasarlı Teslimat">
        <p>
          Paketiniz hasarlı ulaştıysa teslim anında kargo görevlisine tutanak
          tutturun ve 7 gün içinde fotoğrafla birlikte {COMPANY.email}{' '}
          adresine ulaşın; ürünü ücretsiz değiştirelim veya bedelini iade
          edelim.
        </p>
      </LegalSection>
      <LegalSection title="Cayma ve İade Süreci">
        <ul>
          <li>
            Teslimden itibaren {COMPANY.withdrawalDays} gün içinde{' '}
            {COMPANY.email} adresine cayma bildiriminizi iletin.
          </li>
          <li>
            Ürünü orijinal ambalajı ve aksesuarlarıyla birlikte{' '}
            {COMPANY.returnAddress} adresine gönderin.
          </li>
          <li>
            İade onayından sonra ödemeniz 14 gün içinde, ödediğiniz yöntemle
            iade edilir.
          </li>
        </ul>
        <p>
          Çabuk bozulabilen ürünlerde (ör. safran soğanı gibi canlı bitkisel
          materyaller) cayma hakkı istisnaları için{' '}
          <Link to="/mesafeli-satis-sozlesmesi">
            Mesafeli Satış Sözleşmesi
          </Link>
          ’ne bakınız.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
