import type { DepoIsEmri } from '../types'

/** Bekliyor veya hazır, eşik saatinden uzun süredir güncellenmemiş */
export function depodaUnutulanIsEmirleri(
  islemler: DepoIsEmri[],
  esikSaat: number,
  simdi = new Date(),
): DepoIsEmri[] {
  const ms = esikSaat * 3600000
  const t0 = simdi.getTime()
  return islemler.filter((x) => {
    if (x.durum !== 'bekliyor' && x.durum !== 'hazir') return false
    const gecen = t0 - new Date(x.updatedAt).getTime()
    return gecen > ms
  })
}
