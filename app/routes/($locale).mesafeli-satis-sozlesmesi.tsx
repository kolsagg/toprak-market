import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: '3A Tarım | Mesafeli Satış Sözleşmesi'}];

export default function MesafeliSatisSozlesmesi() {
  return (
    <LegalPage title="Mesafeli Satış Sözleşmesi" updatedAt="2 Temmuz 2026">
      <LegalSection title="1. Taraflar">
        <p>
          İşbu Mesafeli Satış Sözleşmesi (“Sözleşme”); bir tarafta{' '}
          {COMPANY.legalName} (“Satıcı”) ile diğer tarafta {COMPANY.website}{' '}
          sitesi üzerinden sipariş veren müşteri (“Alıcı”) arasında, 6502
          sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler
          Yönetmeliği hükümlerine uygun olarak elektronik ortamda kurulmuştur.
        </p>
        <ul>
          <li>Satıcı unvanı: {COMPANY.legalName}</li>
          <li>Adres: {COMPANY.address}</li>
          <li>MERSİS: {COMPANY.mersis}</li>
          <li>E-posta: {COMPANY.email}</li>
          <li>Telefon: {COMPANY.phone}</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Konu">
        <p>
          Sözleşmenin konusu, Alıcı’nın Satıcı’ya ait internet sitesinden
          elektronik ortamda siparişini verdiği, sipariş özetinde nitelikleri
          ve satış fiyatı belirtilen ürünlerin satışı ve teslimi ile ilgili
          tarafların hak ve yükümlülüklerinin belirlenmesidir.
        </p>
      </LegalSection>
      <LegalSection title="3. Ürün, Fiyat ve Teslimat">
        <p>
          Ürünlerin cinsi, adedi ve vergiler dâhil satış fiyatı sipariş
          özetinde ve Alıcı’ya iletilen sipariş onayı e-postasında yer alır.
          Siparişler ödemenin onaylanmasını takiben {COMPANY.deliveryWindow}{' '}
          içinde kargoya verilir; teslimat süresi her hâlükârda 30 günü aşamaz.
          {' '}{COMPANY.freeShippingThreshold} ve üzeri siparişlerde kargo
          ücretsizdir; altındaki siparişlerde kargo bedeli ödeme adımında
          gösterilir.
        </p>
        <p>
          Ürünler taşıma sırasında zarar görmeyecek şekilde özel
          ambalajla gönderilir. Teslim anında hasarlı olduğu tespit edilen
          paketler için kargo görevlisine tutanak tutturulmalı ve{' '}
          {COMPANY.email} adresine bildirilmelidir.
        </p>
      </LegalSection>
      <LegalSection title="4. Cayma Hakkı">
        <p>
          Alıcı, ürünün kendisine tesliminden itibaren{' '}
          {COMPANY.withdrawalDays} gün içinde hiçbir gerekçe göstermeksizin
          cayma hakkını kullanabilir. Cayma bildirimi {COMPANY.email} adresine
          yazılı olarak iletilir. Cayma hakkının kullanılması hâlinde ürün, iade
          talimatlarına uygun şekilde {COMPANY.returnAddress} adresine
          gönderilir; ödemeler bildirimin ulaşmasından itibaren 14 gün içinde
          iade edilir. Detaylı süreç için{' '}
          <Link to="/kargo-ve-iade">Kargo ve İade</Link> sayfasına bakınız.
        </p>
      </LegalSection>
      <LegalSection title="5. Cayma Hakkının İstisnaları">
        <p>
          Mesafeli Sözleşmeler Yönetmeliği m.15 uyarınca; çabuk bozulabilen
          veya son kullanma tarihi geçebilecek mallar ile Alıcı’nın istekleri
          doğrultusunda hazırlanan kişiye özel ürünlerde cayma hakkı
          kullanılamaz. Safran soğanı gibi çabuk bozulabilen canlı bitkisel
          ürünler bu kapsamda değerlendirilir; sağlıklı teslim edilen üründe
          saklama veya kullanım hatasından kaynaklanan bozulmalar iade kapsamı
          dışındadır.
        </p>
      </LegalSection>
      <LegalSection title="6. Uyuşmazlık">
        <p>
          İşbu Sözleşme’den doğan uyuşmazlıklarda, Ticaret Bakanlığı’nca ilan
          edilen parasal sınırlar dâhilinde Alıcı’nın yerleşim yerindeki
          Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.
        </p>
      </LegalSection>
      <LegalSection title="7. Yürürlük">
        <p>
          Alıcı, sipariş onayı öncesinde işbu Sözleşme’nin tüm koşullarını
          okuduğunu ve kabul ettiğini beyan eder. Sözleşme, sipariş tarihinde
          yürürlüğe girer.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
