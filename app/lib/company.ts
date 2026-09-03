/**
 * Satıcı/şirket bilgileri — tüm yasal sayfalar buradan okur.
 * Tüm değerler gerçek (2026-08-26); tek yerden güncellenir.
 */
export const COMPANY = {
  brand: 'Toprak Market',
  // Şahıs şirketi — unvan ticaret sicilindeki gerçek kişi adı, MERSİS yerine TCKN kullanılır.
  legalName: 'Ali Şimşek',
  address: 'İncilipınar Mahallesi 1221/1 Sokak No:6 Daire:1 Pamukkale / Denizli',
  email: 'info@toprakmarket.com',
  phone: '0850 303 55 81',
  whatsapp: '905326993520', // wa.me formatı: ülke kodu + numara, başında 0 yok
  tckn: '13711415766',
  taxOffice: 'Pamukkale',
  taxNo: '13711415766', // şahıs şirketi: vergi no = TCKN
  returnAddress: 'Selimpaşa Mah. 6047 Sokak No:1 Silivri / İstanbul',
  website: 'toprakmarket.com',
  deliveryWindow: '3–5 iş günü',
  sameDayCutoff: '14:00', // bu saate kadar verilen siparişler aynı gün kargoya verilir
  withdrawalDays: 14,
} as const;
