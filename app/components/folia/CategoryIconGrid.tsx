import {Link} from 'react-router';

import bahceTopragiIyilestirme from '~/assets/kategori-ikonlari/bahce-topragi-iyilestirme.webp';
import bitkiyeOzelToprakKarisimlari from '~/assets/kategori-ikonlari/bitkiye-ozel-toprak-karisimlari.webp';
import budamaMakaslari from '~/assets/kategori-ikonlari/budama-makaslari.webp';
import cimTohumuVeGubresi from '~/assets/kategori-ikonlari/cim-tohumu-ve-gubresi.webp';
import dekoratifSaksilar from '~/assets/kategori-ikonlari/dekoratif-saksilar.webp';
import endustriyelTarimUrunleri from '~/assets/kategori-ikonlari/endustriyel-tarim-urunleri.webp';
import hamTorfCesitleri from '~/assets/kategori-ikonlari/ham-torf-cesitleri.webp';
import hasereKontrolUrunleri from '~/assets/kategori-ikonlari/hasere-kontrol-urunleri.webp';
import hindistanCeviziTorfu from '~/assets/kategori-ikonlari/hindistan-cevizi-torfu.webp';
import ilaclamaPompalari from '~/assets/kategori-ikonlari/ilaclama-pompalari-ve-puskurtuculer.webp';
import leonarditVeHumikFulvikAsit from '~/assets/kategori-ikonlari/leonardit-ve-humik-fulvik-asit.webp';
import npkVeYavasSalinimliGubreler from '~/assets/kategori-ikonlari/npk-ve-yavas-salinimli-gubreler.webp';
import pmToprakDuzenleyiciler from '~/assets/kategori-ikonlari/pm-toprak-duzenleyiciler.webp';
import profesyonelYetistiriciKarisimlari from '~/assets/kategori-ikonlari/profesyonel-yetistirici-karisimlari.webp';
import salonVeBalkonBitkiBakimi from '~/assets/kategori-ikonlari/salon-ve-balkon-bitki-bakimi.webp';
import sebzeYatagiTopragi from '~/assets/kategori-ikonlari/sebze-yatagi-topragi.webp';
import solucanGubresi from '~/assets/kategori-ikonlari/solucan-gubresi.webp';
import suTutucuToprakDuzenleyiciler from '~/assets/kategori-ikonlari/su-tutucu-toprak-duzenleyiciler.webp';
import suVeHavaDengeleyiciler from '~/assets/kategori-ikonlari/su-ve-hava-dengeleyiciler.webp';
import tarimPerliti from '~/assets/kategori-ikonlari/tarim-perliti.webp';
import topraksizTarim from '~/assets/kategori-ikonlari/topraksiz-tarim.webp';

/**
 * Category shortcuts shown under the hero. The icon artwork already carries its
 * own label, so `title` is only used for `alt`/`aria-label`. `handle` is the
 * collection each icon opens — collections that don't exist yet 404 until the
 * merchant creates them.
 */
const CATEGORY_ICONS: {handle: string; title: string; image: string}[] = [
  {
    handle: 'pm-toprak-duzenleyiciler',
    title: 'PM Toprak Düzenleyiciler',
    image: pmToprakDuzenleyiciler,
  },
  {
    handle: 'dekoratif-saksilar',
    title: 'Dekoratif Saksılar',
    image: dekoratifSaksilar,
  },
  {
    handle: 'ilaclama-pompalari-ve-puskurtuculer',
    title: 'İlaçlama Pompaları ve Püskürtücüler',
    image: ilaclamaPompalari,
  },
  {
    handle: 'budama-makaslari',
    title: 'Budama Makasları',
    image: budamaMakaslari,
  },
  {
    handle: 'salon-ve-balkon-bitki-bakimi',
    title: 'Salon ve Balkon Bitki Bakımı',
    image: salonVeBalkonBitkiBakimi,
  },
  {
    handle: 'bitkiye-ozel-toprak-karisimlari',
    title: 'Bitkiye Özel Saksı Toprak Karışımları',
    image: bitkiyeOzelToprakKarisimlari,
  },
  {
    handle: 'bahce-topragi-iyilestirme',
    title: 'Bahçe Toprağı İyileştirme',
    image: bahceTopragiIyilestirme,
  },
  {
    handle: 'cim-tohumu-ve-gubresi',
    title: 'Çim Tohumu ve Gübresi',
    image: cimTohumuVeGubresi,
  },
  {
    handle: 'ham-torf-cesitleri',
    title: 'Ham Torf Çeşitleri',
    image: hamTorfCesitleri,
  },
  {
    handle: 'tarim-perliti',
    title: 'Tarım Perliti Çeşitleri',
    image: tarimPerliti,
  },
  {
    handle: 'solucan-gubresi',
    title: 'Solucan Gübresi',
    image: solucanGubresi,
  },
  {
    handle: 'hindistan-cevizi-torfu',
    title: 'Hindistan Cevizi Torfu',
    image: hindistanCeviziTorfu,
  },
  {
    handle: 'leonardit-ve-humik-fulvik-asit',
    title: 'Leonardit ve Humik Fulvik Asit',
    image: leonarditVeHumikFulvikAsit,
  },
  {
    handle: 'su-tutucu-toprak-duzenleyiciler',
    title: 'Su Tutucu Toprak Düzenleyiciler',
    image: suTutucuToprakDuzenleyiciler,
  },
  {
    handle: 'su-ve-hava-dengeleyiciler',
    title: 'Su ve Hava Dengeleyiciler',
    image: suVeHavaDengeleyiciler,
  },
  {
    handle: 'npk-ve-yavas-salinimli-gubreler',
    title: 'NPK ve Yavaş Salınımlı Gübreler',
    image: npkVeYavasSalinimliGubreler,
  },
  {
    handle: 'profesyonel-yetistirici-karisimlari',
    title: 'Profesyonel Yetiştirici Karışımları',
    image: profesyonelYetistiriciKarisimlari,
  },
  {
    handle: 'sebze-yatagi-topragi',
    title: 'Sebze Yatağı Toprağı',
    image: sebzeYatagiTopragi,
  },
  {
    handle: 'hidroponik',
    title: 'Topraksız Tarım (Hidroponik) Ürünleri',
    image: topraksizTarim,
  },
  {
    handle: 'endustriyel-tarim-urunleri',
    title: 'Endüstriyel Tarım Ürünleri',
    image: endustriyelTarimUrunleri,
  },
  {
    handle: 'hasere-kontrol-urunleri',
    title: 'Haşere Kontrol Ürünleri',
    image: hasereKontrolUrunleri,
  },
];

export function CategoryIconGrid() {
  return (
    <section className="mx-auto max-w-[1320px] px-6 py-12 md:px-12 md:py-16">
      <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
        {CATEGORY_ICONS.map((category) => (
          <li key={category.handle}>
            <Link
              to={`/collections/${category.handle}`}
              prefetch="intent"
              aria-label={category.title}
              className="group flex items-center justify-center rounded-lg p-2 transition-transform duration-300 hover:-translate-y-1"
            >
              <img
                src={category.image}
                alt={category.title}
                loading="lazy"
                width={120}
                height={120}
                className="h-[96px] w-auto object-contain md:h-[120px]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
