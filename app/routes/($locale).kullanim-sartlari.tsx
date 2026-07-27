import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Kullanım Şartları'}];

export default function KullanimSartlari() {
  return (
    <LegalPage title="Kullanım Şartları" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Genel">
        <p>
          Bu internet sitesi {COMPANY.legalName} tarafından işletilmektedir.
          Siteyi ziyaret ederek veya alışveriş yaparak aşağıdaki koşulları
          kabul etmiş sayılırsınız.
        </p>
      </LegalSection>
      <LegalSection title="2. Fikri Mülkiyet">
        <p>
          Sitedeki tüm içerik (metin, görsel, logo, tasarım) {COMPANY.brand}
          ’ya aittir veya lisanslıdır; izinsiz kopyalanamaz, çoğaltılamaz ve
          ticari amaçla kullanılamaz.
        </p>
      </LegalSection>
      <LegalSection title="3. Kullanım Kuralları">
        <ul>
          <li>Site yalnızca hukuka uygun amaçlarla kullanılabilir.</li>
          <li>
            Sitenin işleyişini bozacak müdahaleler (zararlı yazılım, aşırı
            otomatik istek vb.) yasaktır.
          </li>
          <li>
            Hesap bilgilerinin gizliliğinden kullanıcı sorumludur.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="4. Fiyat ve Stok">
        <p>
          Ürün fiyatları ve stok durumu önceden bildirilmeksizin
          değiştirilebilir. Açık maddi hatalardan (örn. sıfır fiyat)
          kaynaklanan siparişler iptal edilebilir; tahsil edilen tutar iade
          edilir.
        </p>
      </LegalSection>
      <LegalSection title="5. Sorumluluk Sınırı">
        <p>
          {COMPANY.brand}, sitenin kesintisiz veya hatasız çalışacağını taahhüt
          etmez. Kullanım rehberlerindeki bilgiler genel niteliktedir; ürünün
          kullanıldığı koşullara göre sonuçlar değişebilir.
        </p>
      </LegalSection>
      <LegalSection title="6. Değişiklikler ve İletişim">
        <p>
          {COMPANY.brand} bu şartları güncelleyebilir; güncel sürüm bu sayfada
          yayımlanır. Sorularınız için{' '}
          <Link to="/iletisim">iletişim sayfasını</Link> kullanabilir veya{' '}
          {COMPANY.email} adresine yazabilirsiniz.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
