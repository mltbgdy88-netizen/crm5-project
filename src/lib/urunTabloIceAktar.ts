import type { Urun } from '../types'

/** Excel/CSV başlıkları için anahtar eşlemesi (Türkçe / İngilizce varyantlar) */
export function tabloAnahtarNorm(k: string): string {
  return k
    .replace(/^\uFEFF/, '')
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/\s+/g, '')
    .replace(/_/g, '')
}

export function excelSatirHaritasi(
  row: Record<string, unknown>,
): Record<string, string> {
  const m: Record<string, string> = {}
  for (const [k, v] of Object.entries(row)) {
    m[tabloAnahtarNorm(k)] = String(v ?? '').trim()
  }
  return m
}

function al(m: Record<string, string>, ...keys: string[]): string {
  for (const k of keys) {
    const nk = tabloAnahtarNorm(k)
    const v = m[nk]
    if (v !== undefined && v !== '') return v
  }
  return ''
}

function alSayi(m: Record<string, string>, fallback: number, ...keys: string[]): number {
  const s = al(m, ...keys)
  if (!s) return fallback
  const raw = String(s).replace(/\s/g, '')
  const n =
    raw.includes(',') && raw.includes('.')
      ? Number(raw.replace(/\./g, '').replace(',', '.'))
      : Number(raw.replace(',', '.'))
  return Number.isFinite(n) ? n : fallback
}

export type UrunIceAktarCtx = {
  urunler: Urun[]
  addUrun: (p: Omit<Urun, 'id'>) => void
  updateUrun: (id: string, p: Partial<Urun>) => void
  bosKayit: () => Omit<Urun, 'id'>
}

/**
 * Tek satır (normalize edilmiş sütun adları → değer) ile ürün oluşturur veya günceller.
 */
export function urunSatiriniUygula(m: Record<string, string>, ctx: UrunIceAktarCtx): void {
  const kodVal = al(m, 'kod', 'ürünkodu', 'urunkodu', 'sku', 'stokkodu')
  if (!kodVal) return
  const mevcut = ctx.urunler.find(
    (u) => u.kod.toLocaleLowerCase('tr') === kodVal.toLocaleLowerCase('tr'),
  )
  const patch = {
    kod: kodVal,
    ad:
      al(m, 'ad', 'ürünadı', 'urunadi', 'açıklama', 'aciklama') ||
      mevcut?.ad ||
      kodVal,
    birim:
      al(m, 'birim', 'ölçübirimi', 'olcubirimi') || mevcut?.birim || 'Adet',
    listeFiyati: alSayi(
      m,
      mevcut?.listeFiyati ?? 0,
      'listefiyatı',
      'listefiyati',
      'listefiyat',
      'fiyat',
      'birimfiyat',
    ),
    kdvOrani: alSayi(m, mevcut?.kdvOrani ?? 20, 'kdv', 'kdvoranı', 'kdvorani'),
    barkod: al(m, 'barkod', 'barcode', 'ean') || mevcut?.barkod || '',
    rafKodu:
      al(m, 'rafkodu', 'raf', 'lokasyon', 'rafbilgisi') || mevcut?.rafKodu || '',
    urunGrubu:
      al(m, 'urungrubu', 'ürüngrubu', 'grup', 'kategori') ||
      mevcut?.urunGrubu ||
      '',
    stokMiktar: alSayi(
      m,
      mevcut?.stokMiktar ?? 0,
      'stokmiktar',
      'stok',
      'mevcutstok',
      'miktar',
    ),
    kritikStok: alSayi(
      m,
      mevcut?.kritikStok ?? 0,
      'kritikstok',
      'kritik',
      'minimumstok',
    ),
    tedarikSuresiGun: alSayi(
      m,
      mevcut?.tedarikSuresiGun ?? 0,
      'tedariksuresi',
      'tedarikgünü',
      'tedarikgunu',
      'tedarik',
    ),
  }
  if (mevcut) {
    ctx.updateUrun(mevcut.id, { ...mevcut, ...patch })
  } else {
    ctx.addUrun({ ...ctx.bosKayit(), ...patch })
  }
}
