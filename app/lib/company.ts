/**
 * Satıcı/şirket bilgileri — tüm yasal sayfalar buradan okur.
 * Köşeli parantezli değerler placeholder'dır; gerçek bilgiler girilene
 * kadar tek yerden güncellenir. (Yayın öncesi doldurulması zorunlu.)
 */
export const COMPANY = {
  brand: 'Toprak Market',
  // Şahıs şirketi — unvan ticaret sicilindeki gerçek kişi adı, MERSİS yerine TCKN kullanılır.
  legalName: 'Ali Şimşek',
  address: 'İncilipınar Mahallesi 1221/1 Sokak No:6 Daire:1 Pamukkale / Denizli',
  email: 'attilasimsek35@gmail.com',
  phone: '0850 303 55 81',
  tckn: '13711415766',
  taxOffice: '[Vergi Dairesi]',
  taxNo: '[Vergi No]',
  returnAddress: '[İade adresi — anlaşmalı kargo ile]',
  website: 'toprakmarket.com',
  deliveryWindow: '1–3 iş günü',
  withdrawalDays: 14,
} as const;
