/**
 * Satıcı/şirket bilgileri — tüm yasal sayfalar buradan okur.
 * Köşeli parantezli değerler placeholder'dır; gerçek bilgiler girilene
 * kadar tek yerden güncellenir. (Yayın öncesi doldurulması zorunlu.)
 */
export const COMPANY = {
  brand: '3A Tarım',
  legalName: '[3A Tarım Bitki ve Bahçe Ürünleri Ticaret A.Ş.]',
  address: '[Mahalle, Cadde No, İlçe / İl]',
  email: '[attilasimsek35@gmail.com]',
  phone: '[+90 532 699 35 20]',
  mersis: '[MERSİS No]',
  taxOffice: '[Vergi Dairesi]',
  taxNo: '[Vergi No]',
  returnAddress: '[İade adresi — anlaşmalı kargo ile]',
  website: '3atarim.com',
  freeShippingThreshold: '₺2.500',
  deliveryWindow: '1–3 iş günü',
  withdrawalDays: 14,
} as const;
