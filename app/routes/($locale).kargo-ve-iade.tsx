import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Kargo ve İade'}];

export default function KargoVeIade() {
  return (
    <LegalPage title="Kargo ve İade" updatedAt="17 Eylül 2026">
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
      <LegalSection title="İade Politikası">
        <p>
          {COMPANY.withdrawalDays} günlük iade politikamız olduğundan
          ürününüzü aldıktan sonra iade talebinde bulunmak için{' '}
          {COMPANY.withdrawalDays} gününüz vardır.
        </p>
        <p>
          İade edebilmeniz için, ürününüzün size ulaştığı zamanki durumunda,
          yani orijinal ambalajı açılmamış, bozulmamış veya kullanılmamış
          olması, etiketli ve orijinal ambalajında olması gerekir. Ayrıca,
          faturaya veya satın alma belgesine sahip olmanız gerekir.
        </p>
        <p>
          Bir iade başlatmak için {COMPANY.email} adresinden bizimle
          iletişime geçebilirsiniz. Lütfen iadelerin şu adrese gönderilmesi
          gerektiğini unutmayın: {COMPANY.legalName} – {COMPANY.brand}, {COMPANY.address}.
          İadeniz kabul edilirse size bir iade kargo etiketi ve paketinizi
          nasıl ve nereye göndereceğinize dair talimatlar göndeririz. İade
          talebinde bulunulmadan tarafımıza gönderilen ürünler kabul
          edilmeyecektir.
        </p>
        <p>
          İadelerle ilgili tüm sorularınız için her zaman {COMPANY.email}{' '}
          adresinden bizimle iletişime geçebilirsiniz.
        </p>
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
