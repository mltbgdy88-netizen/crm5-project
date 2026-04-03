import type { Musteri, Satis, TahsilatFisi } from '../types'
import {
  musteriAcikBakiye,
  musteriToplamSatis,
  musteriToplamTahsilat,
} from './finansHesap'
import { tutarFormatla } from './format'

/** Bakiye / cari sorusu için basit anahtar kelime kontrolü. */
export function cariSorguNiyetiVarMi(ham: string): boolean {
  const t = ham.trim()
  if (!t) return false
  const l = t.toLocaleLowerCase('tr')
  if (/\bbakiye\b/.test(l)) return true
  if (/\bcari\b/.test(l)) return true
  if (/borç|borc/.test(l)) return true
  return false
}

function norm(s: string): string {
  return s.trim().toLocaleLowerCase('tr')
}

/** Müşteri ünvanına göre basit eşleme (salt okuma). */
export function musteriBulCariSorgusu(
  musteriler: Musteri[],
  terim: string,
): Musteri | null {
  const q = norm(terim)
  if (!q) return null

  const unvanTam = musteriler.find((m) => norm(m.unvan) === q)
  if (unvanTam) return unvanTam

  const unvanIcinde = musteriler.find((m) => norm(m.unvan).includes(q))
  if (unvanIcinde) return unvanIcinde

  for (const m of musteriler) {
    const y = m.anaYetkili
    if (!y) continue
    const adTam = `${y.ad} ${y.soyad}`.trim()
    if (norm(adTam) === q) return m
    if (norm(adTam).includes(q)) return m
    if (y.ad && norm(y.ad).includes(q)) return m
  }

  return null
}

/** Niyet varken metinden müşteri adı / ünvan parçasını çıkarır. */
export function cariSorguTerimiCikar(ham: string): string {
  const t = ham.trim()
  if (!t) return ''

  let m = t.match(/^bakiye\s*[:]\s*(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^açık\s+bakiye\s*[:)]?\s*(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^acik\s+bakiye\s*[:)]?\s*(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^cari\s+bakiye\s*[:)]?\s*(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^cari\s*[:]\s*(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^müşteri\s+(.+?)\s+bakiye/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^musteri\s+(.+?)\s+bakiye/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^(.+?)\s+bakiyesi\s*[.!?]?$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^(.+?)\s+bakiye\s*[.!?]?$/i)
  if (m) return temizleCariArtiklar(m[1])
  m = t.match(/^bakiye\s+(.+)$/i)
  if (m) return temizleCariArtiklar(m[1])

  let s = t
  s = s.replace(/\bbakiye\b/gi, ' ')
  s = s.replace(/\bcari\b/gi, ' ')
  s = s.replace(/\b(açık|acik)\b/gi, ' ')
  s = s.replace(/\b(müşteri|musteri)\b/gi, ' ')
  s = s.replace(/\b(borç|borc|borçlu|borclu)\b/gi, ' ')
  s = s.replace(/\b(ne|kadar|var|hesap)\b/gi, ' ')
  s = s.replace(/[?.!,:;]+/g, ' ')
  return temizleCariArtiklar(s)
}

function temizleCariArtiklar(parca: string): string {
  return parca.replace(/\s+/g, ' ').trim()
}

export function cariSorgusuMetinCevap(
  musteri: Musteri | null,
  terim: string,
  satislar: Satis[],
  tahsilatlar: TahsilatFisi[],
): string {
  if (!terim.trim()) {
    return 'Hangi müşterinin bakiyesini öğrenmek istediğinizi yazın. Örnek: “bakiye: Ünvan A.Ş.” veya “X A.Ş. bakiyesi”.'
  }
  if (!musteri) {
    return `“${terim.trim()}” ile eşleşen müşteri bulunamadı. Ünvanı kontrol edin veya daha kısa bir parça deneyin.`
  }

  const acik = musteriAcikBakiye(satislar, tahsilatlar, musteri.id)
  const toplamSatis = musteriToplamSatis(satislar, musteri.id)
  const toplamTahsil = musteriToplamTahsilat(tahsilatlar, musteri.id)

  return [
    `Müşteri: ${musteri.unvan}`,
    `Açık bakiye (satış − onaylı tahsilat): ${tutarFormatla(acik)}.`,
    `Özet — toplam satış: ${tutarFormatla(toplamSatis)}, onaylı tahsilat: ${tutarFormatla(toplamTahsil)}.`,
  ].join('\n')
}
