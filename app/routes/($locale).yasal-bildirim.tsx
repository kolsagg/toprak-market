import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Yasal Bildirim'}];

export default function YasalBildirim() {
  return (
    <LegalPage title="Yasal Bildirim" updatedAt="17 Eylül 2026">
      <LegalSection title="1. Mağaza Bilgileri">
        <p>
          Bu internet sitesi ({COMPANY.website}) üzerinde sunulan tüm
          hizmetler ve ticari faaliyetler, aşağıda bilgileri yer alan şahıs
          firması tarafından yasal olarak yürütülmektedir:
        </p>
        <ul>
          <li>Ticari Unvan (İşletme Sahibi): {COMPANY.legalName} – {COMPANY.brand}</li>
          <li>İşletme Adresi: {COMPANY.address}</li>
          <li>Telefon Numarası: {COMPANY.phone}</li>
          <li>Kurumsal E-posta Adresi: {COMPANY.email}</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Vergi ve Sicil Bilgileri">
        <p>
          6563 Sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun
          uyarınca firmamıza ait resmi tescil bilgileri aşağıda
          sunulmuştur:
        </p>
        <ul>
          <li>Vergi Dairesi: {COMPANY.taxOffice} Vergi Dairesi</li>
          <li>Vergi Kimlik Numarası (T.C. Kimlik No): {COMPANY.tckn}</li>
          <li>Ticaret / Esnaf Sicil Numarası: {COMPANY.taxNo}</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Sorumluluk Reddi (Disclaimer)">
        <p>
          Toprak Market, web sitesinde yer alan ürün açıklamaları, fiyatlar
          ve stok bilgilerinin güncelliğini korumak için azami çaba
          gösterir. Ancak teknik aksaklıklardan veya gecikmelerden
          kaynaklanan fiyat hatalarında, firmamız siparişi iptal etme ve
          ücreti müşteriye tam iade etme hakkını saklı tutar. Sitede yer
          alan tarım ürünleri, toprak ve gübre bilgilendirmeleri genel
          tavsiye niteliğindedir.
        </p>
      </LegalSection>
      <LegalSection title="4. İletişim">
        <p>
          Yasal bildirimler, şikayetler veya iş ortaklıkları için firmamıza
          ait olan {COMPANY.email} adresi üzerinden bizimle resmi olarak
          iletişime geçebilirsiniz.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
