import {Link} from 'react-router';
import {COMPANY} from '~/lib/company';
import {LegalPage, LegalSection} from '~/components/folia/LegalPage';

export const meta = () => [{title: 'Toprak Market | Kullanım Şartları'}];

export default function KullanimSartlari() {
  return (
    <LegalPage title="Kullanım Şartları" updatedAt="17 Eylül 2026">
      <LegalSection title="Genel Bakış">
        <p>
          Toprak Market satıcısına hoş geldiniz! “Biz”, “bize” ve “bizim”
          ifadeleri {COMPANY.legalName}’i ifade eder. Toprak Market, müşteri
          olarak size özenle seçilmiş bir alışveriş deneyimi sunmak amacıyla,
          ilgili tüm bilgiler, içerik, özellikler, araçlar, ürünler ve
          hizmetler de dahil olmak üzere bu mağazayı ve web sitesini
          işletmektedir (“Hizmetler”). Toprak Market, hizmetleri size
          sunmamızı sağlamak üzere Shopify tarafından desteklenmektedir.
        </p>
        <p>
          Aşağıdaki hüküm ve koşullar ile burada atıf yapılan tüm politikalar
          (birlikte “Hizmet Şartları” veya “Şartlar”), Hizmetleri
          kullandığınızda sahip olduğunuz hak ve sorumlulukları açıklar.
        </p>
        <p>
          Yasal haklarınızla ilgili önemli bilgiler içerdiği ve garanti
          sorumluluğunun reddi ve sorumluluğun sınırlandırılması gibi
          alanları kapsadığı için lütfen bu Hizmet Şartları’nı dikkatlice
          okuyun.
        </p>
        <p>
          Hizmetlerimizi ziyaret ederek, bunlarla etkileşimde bulunarak veya
          bunları kullanarak, bu Hizmet Şartları ve{' '}
          <Link to="/gizlilik-politikasi">Gizlilik Politikamız</Link> ile
          bağlı kalmayı kabul edersiniz. Bu Hizmet Şartları veya Gizlilik
          Politikası’nı kabul etmiyorsanız, Hizmetlerimizi kullanmamalı veya
          bunlara erişmemelisiniz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 1 - Erişim ve Hesap">
        <p>
          Bu Hizmet Şartlarını kabul ederek, Türk Medeni Kanunu uyarınca
          reşit (18 yaşını doldurmuş) olduğunuzu ve reşit olmayan bakmakla
          yükümlü olduğunuz kişilerin, sahip olduğunuz, satın aldığınız veya
          yönettiğiniz cihazlarda Hizmetleri kullanmasına izin vermek için
          bize onay verdiğinizi beyan edersiniz.
        </p>
        <p>
          Hizmetleri kullanmak, online mağazalarımıza erişmek veya bunlarda
          gezinmek ya da sunduğumuz herhangi bir ürün veya hizmeti satın
          almak için; e-posta adresiniz, fatura, ödeme ve kargo bilgileri
          gibi belirli bilgileri sağlamanız istenebilir. Mağazalarımızda
          sağladığınız tüm bilgilerin doğru, güncel ve eksiksiz olduğunu ve
          bu bilgileri sağlamak için gerekli tüm haklara sahip olduğunuzu
          beyan ve garanti edersiniz.
        </p>
        <p>
          Hesap kimlik bilgilerinizin güvenliğini sağlamak ve hesabınız
          altında gerçekleştirilen tüm faaliyetlerden münhasıran siz
          sorumlusunuz. Hesabınızı başka bir kişiye aktaramaz, satamaz,
          devredemez veya lisanslayamazsınız.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 2 - Ürünlerimiz">
        <p>
          Online mağazalarımızda ürün ve hizmetlerimizin doğru bir şekilde
          temsil edilmesi için her türlü çabayı gösteriyoruz. Ancak mağazaya
          erişmek için kullandığınız cihaz türü ile cihaz ayarları ve
          yapılandırmasına bağlı olarak, renklerin veya ürün görünümünün
          ekranınızda farklı görünebileceğini lütfen unutmayın.
        </p>
        <p>
          Online mağazalarımızda gösterilen veya sunulan ürün veya
          hizmetlerin görünümünün veya kalitesinin beklentilerinizi
          karşılayacağını veya aynı olacağını garanti etmiyoruz.
        </p>
        <p>
          Ürünlere ilişkin tüm açıklamalar, tamamen kendi takdirimize bağlı
          olarak ve önceden haber vermeksizin herhangi bir zamanda
          değiştirilebilir. Herhangi bir ürünü dilediğimiz zaman satıştan
          kaldırma hakkını saklı tutarız ve sunduğumuz ürünlerin
          miktarlarını, duruma göre belirli bir kişi, coğrafi bölge veya
          yargı alanı için sınırlayabiliriz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 3 - Siparişler">
        <p>
          Bir sipariş verdiğinizde, satın alma teklifinde bulunmuş olursunuz.
          Toprak Market, siparişinizi herhangi bir nedenle ve kendi takdirine
          bağlı olarak kabul etme veya reddetme hakkını saklı tutar.
          Siparişiniz, Toprak Market tarafından kabul edildiği teyit edilene
          kadar kabul edilmiş sayılmaz. Siparişinizin kabul edilebilmesi için
          ödemenizin tarafımızca alınması ve işlenmesi gerekir. Siparişi
          göndermeden önce lütfen dikkatle kontrol edin; zira bir sipariş
          kabul edildikten sonra Toprak Market iptal taleplerini
          karşılayamayabilir. Siparişin kabul edilmemesi, değiştirilmesi
          veya iptal edilmesi halinde; sipariş sırasında sağladığınız
          e-posta adresi, fatura adresi ve/veya telefon numarası üzerinden
          sizinle iletişime geçmeye çalışırız.
        </p>
        <p>
          Satın aldığınız ürünler yalnızca{' '}
          <Link to="/kargo-ve-iade">İade Politikamıza</Link> uygun olarak
          iade veya değişime tabidir.
        </p>
        <p>
          Satın aldığınız ürünlerin ticari amaçlı yeniden satış veya ihracat
          için değil, kişisel veya ev kullanımınız için olduğunu beyan ve
          garanti edersiniz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 4 - Fiyatlar ve Faturalandırma">
        <p>
          Fiyatlar, indirimler ve kampanyalar önceden haber verilmeksizin
          değiştirilebilir. Bir ürün veya hizmet için tahsil edilecek fiyat,
          siparişin verildiği tarihte geçerli olan fiyattır ve sipariş
          onayı e-postanızda belirtilir. İlan edilen fiyatlara KDV dâhildir.
          Kargo koşulları <Link to="/kargo-ve-iade">Kargo ve İade</Link>{' '}
          sayfasında belirtilir.
        </p>
        <p>
          Online mağazalarımızda yayınlanan fiyatlar, fiziksel mağazalarda
          veya online ya da üçüncü şahısların işlettiği diğer mağazalarda
          sunulan fiyatlardan farklı olabilir. Hizmetlerimizde zaman zaman,
          fiyatları etkileyebilecek ve bu Şartlardan ayrı olarak Hüküm ve
          Koşullar’a tabi olan promosyonlar sunabiliriz. Bir promosyonun
          şartları ile bu Şartlar arasında bir çelişki olması durumunda,
          promosyon şartları geçerli olacaktır.
        </p>
        <p>
          Mağazalarımızda yapacağınız tüm alışverişlerde güncel, eksiksiz ve
          doğru satın alma, ödeme ve hesap bilgilerinizi sağlamayı kabul
          etmektesiniz. İşlemlerinizi tamamlayabilmemiz ve gerektiğinde
          sizinle iletişime geçebilmemiz için; e-posta adresiniz, kredi
          kartı numaralarınız ve son kullanma tarihleri dahil olmak üzere
          hesap ve diğer bilgilerinizi derhal güncellemeyi kabul edersiniz.
        </p>
        <p>
          (i) Sağladığınız kredi kartı bilgilerinin doğru, eksiksiz ve tam
          olduğunu, (ii) söz konusu kredi kartını satın alma işlemi için
          kullanmaya yetkili olduğunuzu, (iii) tarafınızdan yapılan
          harcamaların kredi kartı şirketiniz tarafından karşılanacağını ve
          (iv) kargo ve işleme ücretleri ile varsa geçerli tüm vergiler
          dahil olmak üzere, yayımlanan fiyatlar üzerinden oluşan tüm
          ücretleri ödeyeceğinizi beyan ve garanti edersiniz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 5 - Kargo ve Teslimat">
        <p>
          Kargo ve teslimat gecikmelerinden sorumlu değiliz. Tüm teslimat
          süreleri tahmini olup garanti edilmemektedir. Kargo şirketinden
          veya kontrolümüz dışında gelişen olaylardan kaynaklanan
          gecikmelerden sorumlu değiliz. Ürünün zarar görmesi ve kaybolması
          riski, ürün size teslim edilene kadar tarafımıza aittir (6502
          sayılı Kanun m.48/3).
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 6 - Fikri Mülkiyet">
        <p>
          Hizmetlerimiz, tüm ticari markalar, markalar, metinler, görseller,
          resimler, grafikler, ürün değerlendirmeleri, video ve ses
          içerikleri ile bunların tasarımı, seçimi ve düzenlenmesi dahil
          ancak bunlarla sınırlı olmamak üzere, Toprak Market, satış
          ortakları veya lisans verenlerin mülkiyetindedir ve 5846 sayılı
          Fikir ve Sanat Eserleri Kanunu, 6769 sayılı Sınai Mülkiyet Kanunu
          ve ilgili uluslararası mevzuatla korunmaktadır.
        </p>
        <p>
          Bu Şartlar, Hizmetleri yalnızca kişisel, ticari olmayan
          kullanımınız için kullanmanıza izin vermektedir. Hizmetlerdeki
          materyallerin hiçbirini önceden yazılı onayımız olmadan
          çoğaltamaz, dağıtamaz, değiştiremez, türev eserler oluşturamaz,
          kamuya açık olarak sergileyemez, kamuya açık olarak icra edemez,
          yeniden yayınlayamaz, indiremez, mağazaya koyamaz veya
          iletemezsiniz. Burada açıkça belirtilmedikçe, burada yer alan
          hiçbir hüküm; Toprak Market, Shopify veya herhangi bir üçüncü
          tarafa ait patent, ticari marka, telif hakkı veya diğer fikrî
          mülkiyet hakları kapsamında size bir lisans veya başka bir hak
          tanıdığı şeklinde yorumlanamaz. Hizmetlerin yetkisiz kullanımı,
          fikri mülkiyet mevzuatının ihlali anlamına
          gelebilir. Burada açıkça verilmeyen tüm haklar Toprak Market
          tarafından saklı tutulmaktadır.
        </p>
        <p>
          Toprak Market’in isimleri, logosu, ürün ve hizmet isimleri,
          tasarımları ve sloganları Toprak Market’in veya satış ortağının
          veya lisans verenin ticari markasıdır. Toprak Market’in önceden
          yazılı onayı olmadan bu tür ticari markaları kullanamazsınız.
          Shopify’ın adı, logosu, ürün ve hizmet adları, tasarımları ve
          sloganları Shopify’ın ticari markalarıdır. Hizmetlerde yer alan
          diğer tüm adlar, logolar, ürün ve hizmet adları, tasarımlar ve
          sloganlar ilgili sahiplerinin ticari markalarıdır.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 7 - İsteğe Bağlı Araçlar">
        <p>
          Hizmetlerin bir parçası olarak, üçüncü taraflarca sunulan ve
          tarafımızca izlenmeyen, kontrol edilmeyen veya yönlendirilmesi
          yapılmayan müşteri araçlarına erişim sağlayabilirsiniz.
        </p>
        <p>
          Bu araçlara erişimi herhangi bir garanti, beyan veya şart
          olmaksızın ve herhangi bir onay vermeden “olduğu gibi” ve “mevcut
          olduğu şekilde” sağladığımızı kabul ve beyan edersiniz. İsteğe
          bağlı üçüncü taraf araçlarının kullanımından kaynaklanan veya
          bununla ilgili hiçbir sorumluluğumuz olmayacaktır.
        </p>
        <p>
          Sitede sunulan isteğe bağlı araçların sizin tarafınızdan kullanımı
          tamamen kendi riskiniz ve takdirinize bağlıdır ve ilgili üçüncü
          taraf sağlayıcı(lar) tarafından sağlanan araçların kullanım
          koşullarını bildiğinizden ve onayladığınızdan emin olmalısınız.
        </p>
        <p>
          Gelecekte, Hizmetler aracılığıyla yeni özellikler (yeni araçlar ve
          kaynakların sunulması dahil) de sağlayabiliriz. Bu tür yeni
          özellikler de Hizmetlerin bir parçası olarak kabul edilecek ve bu
          Hizmet Şartları’nın konusu olacaktır.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 8 - Üçüncü Taraf Bağlantıları">
        <p>
          Hizmetler, üçüncü taraflarca sağlanan veya işletilen web
          sitelerine ait materyaller ve köprüler (ekli üçüncü taraf
          işlevleri dahil) içerebilir. Erişmeyi seçtiğiniz herhangi bir
          üçüncü taraf materyalin veya web sitesinin içeriğini ya da
          doğruluğunu incelemekten veya değerlendirmekten sorumlu değiliz.
          Hizmetlerimizden ayrılıp bu materyallere veya üçüncü taraf web
          sitelerine erişmeye karar verirseniz, bunu kendi sorumluluğunuzda
          yaparsınız.
        </p>
        <p>
          Herhangi bir üçüncü taraf web sitesine erişiminizden ya da bu
          sitelerdeki ürün, hizmet, kaynak veya içerikleri satın almanızdan
          veya kullanmanızdan kaynaklanan hiçbir zarar veya kayıptan sorumlu
          değiliz. Lütfen üçüncü tarafın politikalarını ve uygulamalarını
          dikkatlice inceleyin ve herhangi bir işleme başlamadan önce
          bunları anladığınızdan emin olun. Üçüncü taraf ürünleri ve
          hizmetleriyle ilgili şikayetler, talepler, endişeler veya sorular
          doğrudan üçüncü tarafa iletilmelidir.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 9 - Shopify İle İlişki">
        <p>
          Toprak Market, Hizmetleri size sunmamızı sağlayan Shopify
          tarafından desteklenmektedir. Ancak mağazamızda yapacağınız her
          türlü satış ve satın alma işlemi doğrudan Toprak Market ile
          yapılmaktadır. Hizmetleri kullanarak, Shopify sizinle Toprak Market
          arasındaki herhangi bir satışın hiçbir yönünden sorumlu
          olmadığını; satın alınan ürün ve hizmetlerden kaynaklanan her
          türlü yaralanma, zarar veya kayıp dâhil olmak üzere hiçbir
          sorumluluk taşımadığını kabul ve beyan edersiniz. Bu vesileyle,
          Toprak Market ile yaptığınız satın alma ve işlemlerden doğan veya
          bunlarla bağlantılı tüm talep, zarar ve sorumluluklara ilişkin
          olarak Shopify’ı ve bağlı kuruluşlarını açıkça ibra edersiniz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 10 - Gizlilik Politikası">
        <p>
          Hizmetler aracılığıyla topladığımız tüm kişisel bilgiler,{' '}
          <Link to="/gizlilik-politikasi">Gizlilik Politikamız</Link>’a
          tabidir; ayrıca belirli kişisel bilgiler, burada görüntülenebilen{' '}
          <a
            href="https://www.shopify.com/legal/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Shopify Gizlilik Politikası
          </a>
          ’na tabi olabilir. Hizmetleri kullanarak, bu Gizlilik Politikasını
          okuduğunuzu kabul edersiniz.
        </p>
        <p>
          Hizmetler, Shopify tarafından barındırıldığı için, Shopify size
          Hizmetleri sunmak ve iyileştirmek amacıyla, Hizmetlere erişiminiz
          ve kullanımınızla ilgili kişisel bilgilerinizi toplar ve işler.
          Hizmetlere gönderdiğiniz bilgiler, size hizmet sunulabilmesi
          amacıyla; ikamet ettiğiniz ülkeden farklı ülkelerde bulunabilecek
          Shopify ve üçüncü taraflara iletilebilir ve paylaşılabilir.
          Kişisel bilgilerinizin bizim tarafımızdan, Shopify tarafından ve
          iş ortaklarımızca nasıl kullanıldığına ilişkin ayrıntılar için{' '}
          <Link to="/gizlilik-politikasi">Gizlilik Politikamızı</Link>{' '}
          inceleyin.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 11 - Geri Bildirim">
        <p>
          Herhangi bir fikir, öneri, geri bildirim, inceleme, teklif, plan
          veya başka bir içeriği (topluca “Geri Bildirim”) gönderir,
          yüklerseniz, paylaşırsanız, e-posta ile iletirseniz veya başka bir
          şekilde aktarırsanız; söz konusu Geri Bildirimi her türlü ortamda
          ve ticari kullanım dahil her amaçla kullanma, çoğaltma,
          değiştirme, yayımlama, dağıtma ve sergileme konusunda bize
          süresiz, dünya çapında, alt lisans verilebilir ve telifsiz bir
          lisans vermiş olursunuz. Örneğin, bu lisans kapsamındaki
          haklarımızı; Hizmetleri işletmek, sunmak, değerlendirmek,
          geliştirmek, iyileştirmek ve tanıtmak ile Hizmet Şartları
          kapsamındaki yükümlülüklerimizi yerine getirmek ve haklarımızı
          kullanmak için kullanabiliriz.
        </p>
        <p>
          Ayrıca şunları beyan ve garanti edersiniz: (i) tüm Geri
          Bildirimler üzerinde mülkiyet hakkına veya gerekli tüm haklara
          sahip olduğunuzu; (ii) Geri Bildirim sunmanızla bağlantılı olarak
          aldığınız her türlü bedel veya teşviki açıkladığınızı; ve (iii)
          Geri Bildiriminizin bu Şartlara uygun olduğunu. (1) Geri
          Bildiriminizi gizli tutma, (2) Geri Bildiriminiz için herhangi bir
          bedel ödeme veya (3) Geri Bildiriminize yanıt verme yükümlülüğümüz
          yoktur.
        </p>
        <p>
          Kendi takdirimize bağlı olarak; hukuka aykırı, saldırgan,
          tehditkâr, iftira niteliğinde, karalayıcı, pornografik, müstehcen
          veya başka şekilde sakıncalı olduğunu ya da herhangi bir tarafın
          fikrî mülkiyet haklarını veya bu Hizmet Şartlarını ihlal ettiğini
          tespit ettiğimiz Geri Bildirimleri izleyebilir, düzenleyebilir
          veya kaldırabiliriz; ancak buna ilişkin bir yükümlülüğümüz yoktur.
        </p>
        <p>
          Geri bildiriminizin telif hakkı, ticari marka, gizlilik, kişilik
          veya diğer kişisel veya özel haklar dahil olmak üzere herhangi bir
          üçüncü tarafın hakkını ihlal etmeyeceğini kabul edersiniz. Ayrıca,
          geri bildiriminizin hakaret içeren veya başka şekilde yasa dışı,
          küfürlü veya müstehcen geri bildirim içermeyeceğini veya
          Hizmetlerin veya ilgili herhangi bir web sitesinin işleyişini
          herhangi bir şekilde etkileyebilecek herhangi bir bilgisayar
          virüsü veya diğer kötü amaçlı yazılım içermeyeceğini kabul
          edersiniz. Sahte bir e-posta adresi kullanamaz, kendinizden başka
          biri gibi davranamaz veya herhangi bir geri bildirimin kaynağı
          konusunda bizi veya üçüncü tarafları yanıltamazsınız. Yaptığınız
          her türlü geri bildirimden ve bunların doğruluğundan yalnızca siz
          sorumlusunuz. Sizin veya herhangi bir üçüncü tarafın paylaştığı
          Geri Bildirimler için hiçbir sorumluluk kabul etmeyiz ve herhangi
          bir yükümlülük üstlenmeyiz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 12 - Hatalar, Tutarsızlıklar ve Eksiklikler">
        <p>
          Hizmetlerde zaman zaman ürün tanımları, fiyatları, promosyonları,
          teklifleri, ürün kargo ücretleri, nakil süreleri ve stok durumu
          ile ilgili yazım hataları, tutarsızlıklar veya eksiklikler içeren
          bilgiler bulunabilir. Herhangi bir bilginin hatalı olması
          durumunda, önceden haber vermeksizin (siparişinizi gönderdikten
          sonra bile) herhangi bir zamanda hataları, tutarsızlıkları veya
          eksiklikleri düzeltme, bilgileri değiştirme, güncelleme veya
          iptal etme hakkını saklı tutarız.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 13 - Yasaklı Kullanımlar">
        <p>
          Hizmetlere yalnızca hukuka uygun amaçlarla erişebilir ve
          Hizmetleri bu amaçlarla kullanabilirsiniz. Hizmetlere doğrudan
          veya dolaylı olarak aşağıdaki amaçlarla erişemez veya Hizmetleri
          bu amaçlarla kullanamazsınız: (a) herhangi bir yasa dışı veya
          kötü niyetli amaçla; (b) herhangi bir ulusal veya uluslararası
          düzenlemeyi, kuralı, yasayı veya yerel yönetmeliği ihlal etmek
          için; (c) Fikri Mülkiyet Haklarımızı veya
          başkalarının Fikri Mülkiyet Haklarını ihlal etmek veya çiğnemek
          için; (d) çalışanlarımızı veya başka herhangi bir kişiyi taciz
          etmek, kötüye kullanmak, hakaret etmek, zarar vermek, karalamak,
          iftira atmak, küçük düşürmek, korkutmak veya zarar vermek için;
          (e) yanlış veya yanıltıcı bilgi iletmek için; (f) bu Şartlara
          uymayan herhangi bir materyali göndermek, bilerek almak,
          yüklemek, indirmek, kullanmak veya yeniden kullanmak için; (g)
          herhangi bir “istenmeyen e-posta”, “zincir mektup”, “spam” veya
          benzeri herhangi bir talep de dahil olmak üzere herhangi bir
          reklam veya tanıtım materyalini iletmek veya gönderilmesini
          sağlamak için; (h) başka bir kişiyi veya kuruluşu taklit etmek
          veya taklit etmeye teşebbüs etmek için; veya (i) Hizmetlerin
          herhangi bir kişi tarafından kullanımını veya keyfini kısıtlayan
          veya engelleyen veya bizim tarafımızdan belirlendiği üzere
          Toprak Market, Shopify veya Hizmet kullanıcılarına zarar
          verebilecek veya onları sorumluluğa maruz bırakabilecek başka
          herhangi bir davranışta bulunmak.
        </p>
        <p>
          Ayrıca aşağıdakileri yapmamayı kabul edersiniz: (a) Hizmetlerin
          işlevselliğini veya çalışmasını etkileyecek şekilde kullanılacak
          veya kullanılabilecek virüsleri veya diğer kötü amaçlı kod
          türlerini yüklemek veya iletmek; (b) Hizmetlerin herhangi bir
          bölümünü çoğaltmak, kopyalamak, çıkarmak, satmak, yeniden satmak
          veya istismar etmek; (c) başkalarının kişisel bilgilerini
          toplamak veya izlemek; (d) hizmetleri spam, kimlik avı, sahte web
          sitesi veya aldatma amacıyla kullanmak; (e) Hizmetlere erişmek
          için herhangi bir robot, örümcek, kazıma, veri toplama ve çıkarma
          araçları, otomatik cihaz veya işlem, yapay zekâ araçları (örneğin
          agentic yapay zekâ) veya otomatik ya da manuel yöntemler
          kullanmak; veya (f) Hizmetlere erişimi kısıtlamak için
          kullandığımız güvenlik veya yetkilendirme özelliklerine, robot
          engelleme başlıklarına veya diğer önlemlere müdahale etmek,
          bunları atlatmak veya bertaraf etmek. Bu Şartların herhangi bir
          bölümünü ihlal ettiğinizi tespit etmemiz durumunda, hesabınızı
          herhangi bir zamanda, önceden haber vermeksizin askıya alma,
          devre dışı bırakma veya sonlandırma hakkını saklı tutarız.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 14 - Ajanlar">
        <p>
          14.1 Bu bölüm (“Ajan Şartları”), herhangi bir Hizmete erişmek,
          Hizmetleri kullanmak veya Hizmetlerle etkileşimde bulunmak üzere
          bir Ajanı kullanmanız, izin vermeniz, etkinleştirmeniz veya
          devreye alınmasına neden olmanız halinde geçerlidir. “Ajan”,
          herhangi bir kişi veya kuruluş adına veya talimatı üzerine özerk
          veya yarı özerk eylemler gerçekleştiren ve doğrudan gözetim
          olmaksızın bir kişinin cihazı kullanılarak veya onun adına
          çalıştırılabilen herhangi bir yazılım veya hizmet anlamına gelir.
        </p>
        <p>
          14.2 Hiçbir Ajan, kendisini her zaman tanıtmadığı ve aşağıda 14.4.
          bölümde belirtilen gerekliliklere sıkı sıkıya uygun çalışmadığı
          sürece Hizmetlere erişemez, bunları kullanamaz veya bunlarla
          etkileşimde bulunamaz. Ayrıca, Ajanın herhangi bir hizmete
          erişmemesi, kullanmaması veya etkileşimde bulunmaması yönünde
          talepte bulunduğumuz takdirde, hiçbir Ajan, Hizmetlere erişemez,
          kullanamaz veya etkileşimde bulunamaz.
        </p>
        <p>
          14.3 Herhangi bir Ajanın Hizmetlere nasıl ve hangi şekilde
          erişebileceğini, Hizmetleri nasıl kullanabileceğini ve Hizmetlerle
          nasıl etkileşime girebileceğini, teknik önlemler dahil olmak
          üzere sınırlayabiliriz.
        </p>
        <p>
          14.4 Ajanlar şunları yapmalıdır: (i) tüm HTTP/HTTPS isteklerinde,
          isteğin bir Ajandan geldiğini belirtmeli ve isteğin kullanıcı
          aracısı dizesine “Agent/[ajan adı]” ifadesini kullanarak Ajanın
          adını açıkça beyan etmelidir; (ii) herhangi bir erişimin,
          kullanımın veya etkileşimin bir Ajandan geldiğini gizlememeli
          veya belirsizleştirmemelidir; örneğin (a) insan davranışlarını ve
          etkileşim kalıplarını taklit ederek veya (b) CAPTCHA’yı veya
          bilgisayar kullanımını insanlardan ayırt etmeyi amaçlayan
          önlemleri tamamlayarak veya atlatarak; (iii) etkileşimlerin bir
          insandan mı yoksa bir bilgisayardan mı geldiğini belirlemeyi
          amaçlayan herhangi bir soruya veya isteğe doğru bir şekilde yanıt
          vermelidir; (iv) Ajanların Hizmetlere erişimini, kullanımını veya
          etkileşimini engellemeyi, sınırlamayı, değiştirmeyi veya kontrol
          etmeyi amaçlayan herhangi bir önlemi atlatmamalı veya başka bir
          şekilde önlememelidir.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 15 - Fesih">
        <p>
          Bu sözleşmeyi veya Hizmetlere (veya bunların herhangi bir
          bölümüne) erişiminizi, tamamen kendi takdirimize bağlı olarak,
          herhangi bir zamanda bildirimde bulunmaksızın feshedebiliriz ve
          fesih tarihine kadar olan tüm borçlarınızdan sorumlu olmaya devam
          edersiniz.
        </p>
        <p>
          Aşağıdaki bölümler herhangi bir fesih sonrasında geçerli olmaya
          devam edecektir: Fikri Mülkiyet, Geri Bildirim, Fesih,
          Garantilerin Reddi, Sorumluluğun Sınırlandırılması, Tazminat,
          Bölünebilirlik, Feragat; Tüm Anlaşma, Devir, Uygulanacak Hukuk,
          Gizlilik Politikası ve niteliği gereği fesih sonrasında da
          geçerli olması gereken diğer hükümler.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 16 - Garantilerin Reddi">
        <p>
          Hizmetler üzerinde veya Hizmetler aracılığıyla sunulan bilgiler
          yalnızca genel bilgilendirme amaçlıdır. Bu bilgilerin doğruluğu,
          eksiksizliği veya faydalılığı konusunda herhangi bir garanti
          vermeyiz. Bu bilgilere dayanarak yapacağınız her türlü işlem
          tamamen kendi sorumluluğunuzdadır. Hizmetlerimizi ziyaret eden
          siz veya diğer ziyaretçiler tarafından bu materyallere
          güvenilmesinden veya içeriğinden haberdar olan herhangi bir kişi
          tarafından bu materyallere dayanılmasından kaynaklanan her türlü
          sorumluluk ve yükümlülüğü reddediyoruz.
        </p>
        <p>
          {COMPANY.legalName} TARAFINDAN AÇIKÇA BELİRTİLEN DURUMLAR HARİÇ
          OLMAK ÜZERE, HİZMETLER VE HİZMETLER ARACILIĞIYLA SUNULAN TÜM
          ÜRÜNLER, AÇIK VEYA ZIMNİ HİÇBİR BEYAN, GARANTİ VEYA KOŞUL
          OLMAKSIZIN, “OLDUĞU GİBİ” VE “MEVCUT OLDUĞU ŞEKİLDE” SUNULUR.
          BUNA; TİCARİ ELVERİŞLİLİK, TİCARETE UYGUN KALİTE, BELİRLİ BİR
          AMACA UYGUNLUK, DAYANIKLILIK, MÜLKİYET VE İHLAL ETMEMEYE İLİŞKİN
          ZIMNİ GARANTİLER VEYA KOŞULLAR DA DAHİLDİR. HİZMETLERİ
          KULLANIMINIZIN KESİNTİSİZ, ZAMANINDA, GÜVENLİ VEYA HATASIZ
          OLACAĞINI GARANTİ ETMEYİZ, BEYAN ETMEYİZ VEYA TAAHHÜT ETMEYİZ.
          TÜKETİCİLERİN 6502 SAYILI KANUN VE İLGİLİ MEVZUATTAN DOĞAN YASAL
          HAKLARI SAKLIDIR.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 17 - Sorumluluğun Sınırlandırılması">
        <p>
          YÜRÜRLÜKTEKİ MEVZUATIN İZİN VERDİĞİ EN GENİŞ ÖLÇÜDE; HİÇBİR
          DURUMDA {COMPANY.legalName}, İŞ ORTAKLARIMIZ, YÖNETİCİLERİMİZ,
          YETKİLİLERİMİZ, ÇALIŞANLARIMIZ, BAĞLI KURULUŞLARIMIZ,
          TEMSİLCİLERİMİZ, YÜKLENİCİLERİMİZ, HİZMET SAĞLAYICILARIMIZ VEYA
          LİSANS VERENLERİMİZ YA DA SHOPİFY VE ONUN BAĞLI KURULUŞLARINA AİT
          OLANLAR; SÖZLEŞMEYE, HAKSIZ FİİLE (İHMAL DAHİL), KUSURSUZ
          SORUMLULUĞA VEYA BAŞKA BİR HUKUKİ SEBEBE DAYANIP DAYANMADIĞINA
          BAKILMAKSIZIN; HİZMETLERİN HERHANGİ BİRİNİ KULLANMANIZDAN VEYA
          HİZMETLER ARACILIĞIYLA TEMİN EDİLEN HERHANGİ BİR ÜRÜNDEN YA DA
          HİZMETLERİ VEYA HERHANGİ BİR ÜRÜNÜ KULLANIMINIZLA HERHANGİ BİR
          ŞEKİLDE BAĞLANTILI OLAN DİĞER HERHANGİ BİR TALEPTEN
          KAYNAKLANAN; KÂR KAYBI, GELİR KAYBI, TASARRUF KAYBI, VERİ KAYBI,
          İKAME MALİYETLERİ VEYA BENZERİ ZARARLAR DÂHİL ANCAK BUNLARLA
          SINIRLI OLMAMAK ÜZERE; HER TÜRLÜ DOĞRUDAN, DOLAYLI, ARIZİ,
          CEZAİ, ÖZEL VEYA DOLAYLI ZARAR, YARALANMA, KAYIP VEYA TALEPTEN
          SORUMLU TUTULAMAZ. BU KAPSAM; HİZMETLER ARACILIĞIYLA YAYIMLANAN,
          İLETİLEN VEYA BAŞKA ŞEKİLDE KULLANIMA SUNULAN HERHANGİ BİR
          İÇERİKTEKİ HATALAR VEYA EKSİKLİKLER DAHİL OLMAK ÜZERE;
          HİZMETLERİN VEYA HERHANGİ BİR İÇERİĞİN (YA DA ÜRÜNÜN)
          KULLANIMININ BİR SONUCU OLARAK ORTAYA ÇIKAN HER TÜRLÜ KAYIP VEYA
          ZARARI DA KAPSAR; SÖZ KONUSU ZARARLARIN OLASILIĞI HAKKINDA
          BİLGİLENDİRİLMİŞ OLUNMASI HALİNDE DAHİ.
        </p>
        <p>
          Tüketicilerin 6502 sayılı Kanun ve ilgili mevzuattan doğan yasal
          hakları saklıdır.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 18 - Tazminat">
        <p>
          (1) Bu Hizmet Şartlarını veya atıf yoluyla dahil edilen belgeleri
          ihlal etmenizden, (2) herhangi bir kanunu veya üçüncü bir tarafın
          haklarını ihlal etmenizden veya (3) Hizmetlere erişiminizden ve
          Hizmetleri kullanımınızdan kaynaklanan ya da bunlarla bağlantılı
          olarak üçüncü taraflara ödenmesi gereken her türlü kayıp, zarar,
          sorumluluk veya talep (makul avukatlık ücretleri dahil)
          karşısında; {COMPANY.legalName}, Shopify ve bağlı kuruluşlarını,
          iş ortaklarını, direktörlerini, yetkilileri, çalışanları,
          temsilcileri, yüklenicileri, lisans verenleri ve hizmet
          sağlayıcılarını tazmin etmeyi, savunmayı ve zarardan ari tutmayı
          kabul edersiniz.
        </p>
        <p>
          Tazminat kapsamındaki herhangi bir talebi size bildireceğiz;
          ancak bildirimin gecikmesi, maddi bir zarara uğramadığınız
          sürece yükümlülüklerinizi ortadan kaldırmaz. Bu tür taleplerin
          savunmasını ve uzlaşmasını, avukat seçimi dahil olmak üzere,
          masrafları size ait olmak üzere biz yürütebiliriz; ancak sizden
          parasal olmayan bir yükümlülük doğuran herhangi bir uzlaşmayı,
          makul olmayan şekilde reddedilmeyecek onayınız olmadan kabul
          etmeyiz. İlgili belgeleri sağlayarak tazminat kapsamındaki
          taleplerin savunulmasında iş birliği yapmayı kabul edersiniz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 19 - Bölünebilirlik">
        <p>
          Bu Hizmet Şartlarının herhangi bir hükmünün hukuka aykırı,
          geçersiz veya uygulanamaz olduğuna yetkili bir mahkeme tarafından
          karar verilmesi halinde; söz konusu hüküm, yürürlükteki mevzuatın
          izin verdiği en geniş ölçüde uygulanabilir olmaya devam eder ve
          uygulanamaz kısım bu Hizmet Şartlarından ayrılmış sayılır. Bu
          durum, kalan diğer hükümlerin geçerliliğini ve uygulanabilirliğini
          etkilemez.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 20 - Feragat; Tüm Anlaşma">
        <p>
          Bu Hizmet Şartları’nda belirtilen herhangi bir hakkı veya hükmü
          kullanmamamız veya uygulamamamız, söz konusu hak veya hükümden
          feragat ettiğimiz anlamına gelmez.
        </p>
        <p>
          Bu Hizmet Şartları ve sitede veya Hizmetlere ilişkin olarak
          tarafımızca yayımlanan tüm politikalar veya işletme kuralları;
          Hizmetleri kullanımınıza ilişkin olarak sizinle aramızdaki tüm
          anlaşmayı ve mutabakatı oluşturur ve daha önce veya eş zamanlı
          olarak yapılmış; sözlü veya yazılı tüm anlaşmaların, bildirimlerin
          ve tekliflerin (Hizmet Şartlarının önceki sürümleri dahil ancak
          bunlarla sınırlı olmamak üzere) yerine geçer.
        </p>
        <p>
          Bu Hizmet Şartlarının yorumlanmasında ortaya çıkabilecek her
          türlü belirsizlik, şartları hazırlayan taraf aleyhine
          yorumlanamaz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 21 - Devir">
        <p>
          Bu sözleşmeyi veya bu Şartlar kapsamındaki hak ve
          yükümlülüklerinizin herhangi birini, önceden yazılı onayımız
          olmadan devredemez, aktaramaz veya temlik edemezsiniz ve bu
          yöndeki her türlü girişim geçersiz sayılacaktır. Bu Şartları, hak
          ve yükümlülüklerimizi, size bildirimde bulunmaksızın veya
          onayınızı almaksızın devredebilir, temlik edebilir veya
          aktarabiliriz.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 22 - Uygulanacak Hukuk">
        <p>
          Bu Hizmet Şartları ve Hizmetlerin sunulmasına ilişkin ayrı
          sözleşmeler Türkiye Cumhuriyeti hukukuna tabidir ve bu hukuka göre
          yorumlanır. Uyuşmazlıklarda Türk mahkemeleri yetkilidir; tüketici
          işlemlerinde, Ticaret Bakanlığı’nca ilan edilen parasal sınırlar
          dâhilinde tüketicinin yerleşim yerindeki Tüketici Hakem Heyetleri
          ve Tüketici Mahkemeleri yetkilidir.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 23 - Başlıklar">
        <p>
          Bu sözleşmede kullanılan başlıklar yalnızca kolaylık sağlamak
          amacıyla eklenmiştir ve bu Şartları sınırlamaz veya başka şekilde
          etkilemez.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 24 - Hizmet Şartlarında Değişiklikler">
        <p>
          Hizmet Şartlarının en güncel versiyonunu bu sayfada dilediğiniz
          zaman inceleyebilirsiniz.
        </p>
        <p>
          Tamamen kendi takdirimize bağlı olarak, bu Hizmet Şartlarının
          herhangi bir bölümünü web sitemizde güncelleme ve değişiklikler
          yayımlayarak güncelleme, değiştirme veya yenileme hakkını saklı
          tutarız. Web sitemizdeki değişiklikleri düzenli olarak kontrol
          etmek sizin sorumluluğunuzdadır. Bu Şartlarda yapılacak önemli
          değişiklikleri ilgili yasalara uygun olarak size bildireceğiz ve
          bu değişiklikler bildirimde belirtilen tarihte yürürlüğe
          girecektir. Bu Hizmet Şartlarında yapılan herhangi bir değişikliğin
          yayınlanmasının ardından Hizmetleri kullanmaya veya bunlara
          erişmeye devam etmeniz, bu değişiklikleri kabul ettiğiniz anlamına
          gelir.
        </p>
      </LegalSection>

      <LegalSection title="Bölüm 25 - İletişim Bilgileri">
        <p>
          Hizmet Şartları ile ilgili sorularınızı {COMPANY.email} adresine
          gönderebilirsiniz.
        </p>
        <p>İletişim bilgilerimiz aşağıda yer almaktadır:</p>
        <ul>
          <li>
            {COMPANY.legalName} - {COMPANY.brand}
          </li>
          <li>{COMPANY.email}</li>
          <li>Adres: {COMPANY.address}</li>
          <li>Vergi no: {COMPANY.taxNo}</li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
