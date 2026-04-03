import type { DepoIsEmri, Satis, SatisHedefi, TahsilatFisi, Teklif } from '../types'

export function gerceklesenTutar(
  satislar: Pick<Satis, 'createdAt' | 'saticiAdi' | 'genelToplam'>[],
  satici: string,
  yil: number,
  ay: number,
): number {
  return satislar
    .filter((s) => {
      const d = new Date(s.createdAt)
      return (
        s.saticiAdi.trim().toLowerCase() === satici.trim().toLowerCase() &&
        d.getFullYear() === yil &&
        d.getMonth() + 1 === ay
      )
    })
    .reduce((t, s) => t + s.genelToplam, 0)
}

export function satisToplamAy(
  satislar: Pick<Satis, 'createdAt' | 'genelToplam'>[],
  yil: number,
  ay: number,
): number {
  return satislar
    .filter((s) => {
      const d = new Date(s.createdAt)
      return d.getFullYear() === yil && d.getMonth() + 1 === ay
    })
    .reduce((t, s) => t + s.genelToplam, 0)
}

export function tahsilatToplamAy(
  tahsilatlar: Pick<TahsilatFisi, 'createdAt' | 'tutar' | 'onayDurumu'>[],
  yil: number,
  ay: number,
): number {
  return tahsilatlar
    .filter((t) => t.onayDurumu === 'onaylandi')
    .filter((t) => {
      const d = new Date(t.createdAt)
      return d.getFullYear() === yil && d.getMonth() + 1 === ay
    })
    .reduce((a, t) => a + t.tutar, 0)
}

export function hedefGerceklesmeYuzdeAy(
  satislar: Pick<Satis, 'createdAt' | 'saticiAdi' | 'genelToplam'>[],
  hedefler: SatisHedefi[],
  yil: number,
  ay: number,
): number {
  const aylik = hedefler.filter((h) => h.yil === yil && h.ay === ay)
  let toplamH = 0
  let toplamG = 0
  for (const h of aylik) {
    toplamH += h.hedefTutar
    toplamG += gerceklesenTutar(satislar, h.saticiAdi, h.yil, h.ay)
  }
  if (toplamH <= 0) return 0
  return Math.round((toplamG / toplamH) * 100)
}

export function temsilciSayisiAy(
  satislar: Pick<Satis, 'createdAt' | 'saticiAdi'>[],
  yil: number,
  ay: number,
): number {
  const set = new Set<string>()
  for (const s of satislar) {
    const d = new Date(s.createdAt)
    if (d.getFullYear() !== yil || d.getMonth() + 1 !== ay) continue
    const ad = s.saticiAdi.trim()
    if (ad) set.add(ad.toLowerCase())
  }
  return set.size
}

export function son30GunSatisToplam(
  satislar: Pick<Satis, 'createdAt' | 'genelToplam'>[],
): number {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  return satislar
    .filter((s) => new Date(s.createdAt).getTime() >= cutoff)
    .reduce((a, s) => a + s.genelToplam, 0)
}

export function onayBekleyenTeklifSayisi(teklifler: Teklif[]): number {
  return teklifler.filter((t) =>
    t.onayAdimlari.some((a) => a.durum === 'beklemede'),
  ).length
}

export function acikDepoIsSayisi(isler: DepoIsEmri[]): number {
  return isler.filter(
    (i) => i.durum !== 'teslim_edildi' && i.durum !== 'iptal',
  ).length
}
