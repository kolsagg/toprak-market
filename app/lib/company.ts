/**
 * Satıcı/şirket bilgileri — tüm yasal sayfalar buradan okur.
 * Köşeli parantezli değerler placeholder'dır; gerçek bilgiler girilene
 * kadar tek yerden güncellenir. (Yayın öncesi doldurulması zorunlu.)
 */
export const COMPANY = {
  brand: 'Toprak Market',
  legalName: '[Toprak Market Bitki ve Bahçe Ürünleri Ticaret A.Ş.]',
  address: '[Mahalle, Cadde No, İlçe / İl]',
  email: 'attilasimsek35@gmail.com',
  phone: '0850 303 55 81',
  mersis: '[MERSİS No]',
  taxOffice: '[Vergi Dairesi]',
  taxNo: '[Vergi No]',
  returnAddress: '[İade adresi — anlaşmalı kargo ile]',
  website: 'toprakmarket.com',
  deliveryWindow: '1–3 iş günü',
  withdrawalDays: 14,
} as const;
