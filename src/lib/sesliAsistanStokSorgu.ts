import type { Urun } from '../types'

/** Kullanıcı metninden ürün arama terimini çıkarır (basit kalıplar). */
export function stokSorguTerimiCikar(ham: string): string {
  const t = ham.trim()
  if (!t) return ''

  let m = t.match(/^stok\s*[:]\s*(.+)$/i)
  if (m) return m[1].trim()
  m = t.match(/^stok\s+(.+)$/i)
  if (m) return m[1].trim()
  m = t.match(/^stokta\s+(.+)$/i)
  if (m) return m[1].trim()
  m = t.match(/^(.+?)\s+stok(?:u)?\s*[.!?]?$/i)
  if (m) return m[1].trim()
  m = t.match(/^kaç\s+(?:adet|tane)?\s*(?:var)?\s*[:)]?\s*(.+)$/i)
  if (m) return m[1].trim()

  return t
}

/**
 * Bu mesajda ürün stok sorgusu öncelikli mi (cari anahtar kelimesi olsa bile).
 * Örn. "stok: X" veya "X stoku" her zaman stok yoluna gider.
 */
export function stokSorgusuOncelikliMi(ham: string): boolean {
  const t = ham.trim()
  if (!t) return true
  if (/^stok\s*:/i.test(t)) return true
  if (/^stok\s+\S/i.test(t)) return true
  if (/^stokta\s/i.test(t)) return true
  if (/\s+stok(?:u)?\s*$/i.test(t)) return true
  if (/^kaç\s+(?:adet|tane)?/i.test(t)) return true
  return false
}

function norm(s: string): string {
  return s.trim().toLocaleLowerCase('tr')
}

/** Kod, barkod veya ada göre tek ürün seçer (salt okuma). */
export function urunBulStokSorgusu(urunler: Urun[], terim: string): Urun | null {
  const q = norm(terim)
  if (!q) return null

  const kodTam = urunler.find((u) => norm(u.kod) === q)
  if (kodTam) return kodTam

  const barkodTam = urunler.find((u) => u.barkod && norm(u.barkod) === q)
  if (barkodTam) return barkodTam

  const adTam = urunler.find((u) => norm(u.ad) === q)
  if (adTam) return adTam

  const kodIcinde = urunler.find((u) => norm(u.kod).includes(q))
  if (kodIcinde) return kodIcinde

  const adIcinde = urunler.find((u) => norm(u.ad).includes(q))
  if (adIcinde) return adIcinde

  return null
}

/** Türkçe cevap metni. */
export function stokSorgusuMetinCevap(urun: Urun | null, terim: string): string {
  if (!terim.trim()) {
    return 'Lütfen ürün kodu, barkod veya adının bir kısmını yazın. Örnek: “stok: ABC-01” veya ürün adı.'
  }
  if (!urun) {
    return `“${terim.trim()}” ile eşleşen ürün bulunamadı. Kod veya adı kontrol edin.`
  }
  const m = urun.stokMiktar
  const b = urun.birim || 'adet'
  return `${urun.ad} (${urun.kod}): stok miktarı ${m} ${b}.`
}
