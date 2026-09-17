# ikas CSV vs Shopify katalog analizi (2026-09-08)

Kaynak: `C:\Users\emrekolunsag\Downloads\ikas-urunler (24).csv` (283 satir, 41 kolon, UTF-8 BOM, virgul ayracli).
Shopify: Admin API `products` (574 urun, 1177 varyant). Hicbir degisiklik yapilmadi.

## CSV yapisi
- 1 satir = 1 varyant. `Urun Grup ID` urunu, `Varyant ID` varyanti tanimlar. 246 urun / 283 varyant.
- Varyantli urunler 29 adet; hepsi tek eksen (`Varyant Tip 1` + `Varyant Deger 1`); `Varyant Tip 2` bos.
  Eksen adlari: `PAKET SECENEGI ( 5L / 10L )` (23 urun), `Fito Sparring` (Semillas Fito cim, 9 varyant),
  `Adet Litre Secenegi` (3), `Agirlik` (1), `Hacim` (OPC yilan kovucu: 3 AYRI urun olarak girilmis, ayni isim).
- Fiyat: `Satis Fiyati` + `Indirimli Fiyati` (5 satirda dolu; Shopify'da compareAt/price ciftine denk).
- Gorsel: `Resim URL` noktali virgulle ayrilmis coklu URL (cdn.myikas.com, 1-10 gorsel).
- Kategori: `Kategoriler` noktali virgulle ayrilmis, `>` ile hiyerarsik (77 benzersiz yol). Shopify'da 27 koleksiyon var; birebir eslesme yok.
- `Aciklama` HTML. `Metadata Baslik/Aciklama` SEO. `Slug` ikas URL.
- `Tip`: PHYSICAL 278, BUNDLE 4 (stok bos), DIGITAL 1 (WhatsApp katalog).
- `Varyant Aktiflik` false: sadece Sphagnum Ham Torf 5 Litre.
- Bos/kullanissiz: Alis Fiyati, Barkod, HS Kod, birim alanlari, Trendyol kanali (hep PASSIVE).
- `Sepet Basina Minimum Alma Adeti`: 9 toptan urunde (20/70 adet) — Shopify'da karsiligi yok (ozel gelistirme ister).

## Eslestirme (ikas -> Shopify)
- Handle ile 17, normalize baslik ile 134, elle 1 (Pasa Kilici -> peygamber-kilici-saksi-topragi): **152 ortak urun**.
- **~94 ikas urunu Shopify'da yok**: hasere ilaclari (Chrysamed/Bayer/Deepest/Fasnox...), akulu budama aletleri,
  Genta/Lippa cim tohumlari ve cim gubreleri, aylik sebze tohumu setleri (10), Tarm sprey besinler (5), OPC (3).
- **Shopify'da olup ikas'ta olmayan 402 urun** (kendin-sec malzemeleri haric) — 206'sinin koleksiyonu bile yok.
- Kendin-sec toprak: 20 malzeme urunu (`ana-torf` 9, `duzenleyici` 9, `kendin-sec-gubre` 2, `Miktar` opsiyonu) + 1 ana urun. ikas'ta yok, korunacak.

## Ortak urunlerde farklar
- Varyant adlari Shopify'da bozuk: 24 urunde `Secenek 1/2`, Tropikal Bitki Topragi'nda 10L varyanti hic yok
  (`Default Title`), Kalin Tarim Perliti'nde `Secenek 2/3`. ikas'ta dogru adlar var (5 Litre/10 Litre vb.).
- Fiyat farki: 13 tek varyantli urun + 3 varyantli urun (Premium Bonsai 382/528 vs 256/342, pomzalar 225/305 vs 223/303).
- ikas indirimli fiyat (5 urun) Shopify'a tasinmamis.
- 152 ortak urunun hepsinin Shopify gorseli var; 126'sinin koleksiyonu var, 26'sinin yok.

## Uygulama (2026-09-08/09) — tamamlandi
Kararlar: A1 sadece varyant (ad + `Satis Fiyati`; indirim yok sayildi). A2 vendor "Toprak Market"; BUNDLE/DIGITAL eklenmedi;
OPC 3 ayri urun. A3 sil degil DRAFT. Kendin-sec 21 urun dokunulmadi. Envanter takibi tum varyantlarda kapali.
Koleksiyon eslemesi: Hasere* -> hasere-kontrol-urunleri; Cim* -> cim-tohumu-ve-gubresi; Ilaclama -> ilaclama-pompalari-ve-puskurtuculer;
Akulu aletler -> budama-makaslari; PM Toprak Duzenleyiciler -> tm-toprak-duzenleyiciler; Tarm spreyler -> salon-ve-balkon-bitki-bakimi;
10 sebze tohumu seti koleksiyonsuz (karar: simdilik acilmadi).

Sonuc: 668 urun / 267 ACTIVE (152 ortak + 21 kendin-sec + 94 yeni) / 401 DRAFT. 1273 varyant, takipli 0.
Shopify seceneği adinda " / " kabul etmiyor -> "PAKET SECENEGI ( 5L / 10L )" "Paket Secenegi" olarak yazildi.
ikas aciklama/SEO metinleri "Perlit Market" markasini geciyor (94 yeni urunde) — ayri temizlik isi.

Geri alma dosyalari (`reports/ikas-migration-2026-09-08/`): `shop_before.json` (tam onceki durum), `a3_drafted_ids.json` (ACTIVE'e donecek ID'ler),
`a2_created.json` (silinecek yeni urun ID'leri), `a1_log*.json` (varyant degisiklikleri), `match.json` (ikas grup -> handle).
