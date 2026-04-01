import type { Musteri } from '../types'

/** WhatsApp mesaj uzunluğu pratik üst sınır */
const UZUNLUK_UST = 6000

/** Müşteri kartından WhatsApp için tercih edilen telefon */
export function musteriWhatsappTelefon(m: Musteri): string {
  const t =
    m.anaYetkili?.telefon?.trim() ||
    m.satinAlmaYetkilisi?.telefon?.trim() ||
    m.muhasebeYetkilisi?.telefon?.trim() ||
    ''
  return t
}

export function whatsappMesajKisalt(mesaj: string): string {
  if (mesaj.length <= UZUNLUK_UST) return mesaj
  return mesaj.slice(0, UZUNLUK_UST - 1) + '…'
}

/**
 * {{anahtar}} yer tutucularını değiştirir.
 */
export function whatsappSablonDoldur(
  govde: string,
  vars: Record<string, string>,
): string {
  let s = govde
  for (const [k, v] of Object.entries(vars)) {
    const rx = new RegExp(`\\{\\{\\s*${escapeRegex(k)}\\s*\\}\\}`, 'gi')
    s = s.replace(rx, v)
  }
  return s
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * wa.me bağlantısı. Numara yalnızca rakam; TR için 90 ülke kodu eklenir.
 */
export function waMeUrl(telRaw: string, mesaj: string): string {
  let digits = telRaw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '90' + digits.slice(1)
  if (!digits.startsWith('90') && digits.length === 10) digits = '90' + digits
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/'
  const t = encodeURIComponent(whatsappMesajKisalt(mesaj))
  return `${base}?text=${t}`
}
