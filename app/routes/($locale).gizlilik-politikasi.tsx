import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Gizlilik Politikası'}];

export default function GizlilikPolitikasi() {
  return (
    <LegalPage title="Gizlilik Politikası" updatedAt="17 Eylül 2026">
      <LegalSection title="1. Veri Sorumlusu">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca
          kişisel verileriniz, veri sorumlusu sıfatıyla {COMPANY.legalName}
          {' '}({COMPANY.address}) tarafından aşağıda açıklanan kapsamda
          işlenmektedir.
        </p>
      </LegalSection>
      <LegalSection title="2. İşlenen Kişisel Veriler">
        <p>Kimlik ve iletişim: ad-soyad, e-posta, telefon, adres.</p>
        <p>
          Sipariş ve işlem güvenliği: sipariş geçmişi, fatura/teslimat
          bilgileri, IP adresi.
        </p>
        <p>
          Pazarlama (açık rızaya bağlı): e-posta, telefon, e-bülten tercihi.
        </p>
        <p>
          Çerez verileri:{' '}
          <Link to="/cerez-politikasi">Çerez Politikası</Link>’na bakınız.
        </p>
      </LegalSection>
      <LegalSection title="3. İşleme Amaçları ve Hukuki Sebepler">
        <ul>
          <li>Siparişin kurulması ve ifası (m.5/2-c)</li>
          <li>Yasal yükümlülükler (m.5/2-ç)</li>
          <li>Site güvenliği ve iyileştirme - meşru menfaat (m.5/2-f)</li>
          <li>
            Açık rızanıza bağlı olarak (m.5/1): ticari ileti gönderimi ve
            kişiselleştirilmiş reklam / benzer kitle oluşturma
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="4. Aktarım">
        <p>Verileriniz;</p>
        <ul>
          <li>Kargo firmalarına (teslimat için)</li>
          <li>Ödeme kuruluşlarına (ödeme için)</li>
          <li>
            Shopify Inc.’e (altyapı için - Kanada/ABD, yurt dışı aktarım)
          </li>
          <li>
            Açık rızanız var ise; e-posta ve telefon bilgileriniz tek yönlü
            şifrelenerek, geri döndürülemez hale getirilerek (hash
            algoritması ile) benzer ilgi alanına sahip kişilere reklam
            göstermek amacıyla Meta Platforms Inc. (Facebook/Instagram) ve
            Google LLC gibi reklam platformlarına
          </li>
        </ul>
        <p>KVKK m.5 ve m.9 kapsamında aktarılabilir.</p>
      </LegalSection>
      <LegalSection title="5. Saklama Süresi">
        <p>
          Mevzuatta öngörülen süreler (fatura için 10 yıl) boyunca, süre
          öngörülmeyen hallerde amacın gerektirdiği kadar saklanır, sonra
          silinir / yok edilir. Reklam için verilen açık rıza geri alınana
          kadar saklanır.
        </p>
      </LegalSection>
      <LegalSection title="6. Haklarınız (m.11)">
        <p>
          İşlenip işlenmediğini öğrenme, düzeltme, silme, aktarıldığı
          kişileri bilme, itiraz etme ve zarar giderimi haklarına
          sahipsiniz. Başvurularınızı {COMPANY.email} veya yukarıdaki
          adrese yapabilirsiniz, 30 gün içinde yanıtlanır.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
