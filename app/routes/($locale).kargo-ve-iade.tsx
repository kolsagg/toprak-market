import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: '3A Tarım | Kargo ve İade'}];

export default function KargoVeIade() {
  return (
    <LegalPage title="Kargo ve İade" updatedAt="2 Temmuz 2026">
      <LegalSection title="Teslimat">
        <p>
          Siparişler ödemenin onaylanmasını takiben {COMPANY.deliveryWindow}{' '}
          içinde kargoya verilir. Türkiye genelinde teslimat yapıyoruz.
          Ürünler, taşıma sırasında zarar görmemesi için özenle paketlenerek
          gönderilir.
        </p>
      </LegalSection>
      <LegalSection title="Kargo Ücreti">
        <p>
          {COMPANY.freeShippingThreshold} ve üzeri siparişlerde kargo
          ücretsizdir. Bu tutarın altındaki siparişlerde kargo bedeli ödeme
          adımında ayrıca gösterilir.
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
