import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Gizlilik Politikası'}];

export default function GizlilikPolitikasi() {
  return (
    <LegalPage title="Gizlilik Politikası" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Veri Sorumlusu">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca
          kişisel verileriniz, veri sorumlusu sıfatıyla {COMPANY.legalName}
          {' '}({COMPANY.address}) tarafından aşağıda açıklanan kapsamda
          işlenmektedir.
        </p>
      </LegalSection>
      <LegalSection title="2. İşlenen Kişisel Veriler">
        <ul>
          <li>Kimlik ve iletişim: ad-soyad, e-posta, telefon, adres.</li>
          <li>
            İşlem güvenliği ve sipariş: sipariş geçmişi, fatura ve teslimat
            bilgileri, IP adresi.
          </li>
          <li>
            Pazarlama (açık rızaya bağlı): e-bülten tercihi, kampanya
            etkileşimleri.
          </li>
          <li>
            Çerez verileri: detay için{' '}
            <Link to="/cerez-politikasi">Çerez Politikası</Link>.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="3. İşleme Amaçları ve Hukuki Sebepler">
        <p>
          Verileriniz; siparişin kurulması ve ifası (KVKK m.5/2-c),
          yasal yükümlülüklerin yerine getirilmesi (m.5/2-ç), meşru menfaat
          kapsamında site güvenliği ve hizmet iyileştirme (m.5/2-f) ve açık
          rızanıza bağlı pazarlama iletişimi (m.5/1) amaçlarıyla işlenir.
        </p>
      </LegalSection>
      <LegalSection title="4. Aktarım">
        <p>
          Veriler; teslimat için kargo firmalarına, ödeme için ödeme
          kuruluşlarına, altyapı hizmeti için Shopify Inc.’e (yurt dışı
          aktarım, KVKK m.9 kapsamında) ve yasal zorunluluk hâlinde yetkili
          kurumlara aktarılabilir.
        </p>
      </LegalSection>
      <LegalSection title="5. Saklama Süresi">
        <p>
          Veriler, ilgili mevzuatta öngörülen süreler (örn. 6563 sayılı kanun
          ve vergi mevzuatı) boyunca; süre öngörülmeyen hâllerde işleme
          amacının gerektirdiği süre kadar saklanır ve sonrasında silinir,
          yok edilir veya anonim hâle getirilir.
        </p>
      </LegalSection>
      <LegalSection title="6. Haklarınız (KVKK m.11)">
        <p>
          Verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya
          silinmesini isteme, aktarıldığı üçüncü kişileri bilme, otomatik
          sistemlerce analiz sonucuna itiraz etme ve zararın giderilmesini
          talep etme haklarına sahipsiniz. Başvurularınızı {COMPANY.email}{' '}
          adresine veya {COMPANY.address} adresine yazılı olarak
          iletebilirsiniz; başvurular en geç 30 gün içinde yanıtlanır.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
