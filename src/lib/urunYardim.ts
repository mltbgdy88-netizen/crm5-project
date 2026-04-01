import type { Urun } from '../types'

export const URUN_KART_GECMIS_LIMIT = 80

export function urunToplamStok(u: Urun): number {
  const ana = Number(u.stokMiktar) || 0
  const vary = (u.varyantlar ?? []).reduce(
    (s, v) => s + (Number(v.stokMiktar) || 0),
    0,
  )
  return ana + vary
}

export function urunKritikAltinda(u: Urun): boolean {
  const k = Number(u.kritikStok) || 0
  if (k <= 0) return false
  return urunToplamStok(u) <= k
}

export function urunKartGecmisiKisalt(
  liste: Urun['kartGecmisi'],
  yeni: Urun['kartGecmisi'][number],
): Urun['kartGecmisi'] {
  return [yeni, ...liste].slice(0, URUN_KART_GECMIS_LIMIT)
}
