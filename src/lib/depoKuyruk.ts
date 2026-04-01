import type { DepoIsEmri, SevkOnceligi } from '../types'

const oncelikAgirlik: Record<SevkOnceligi, number> = {
  acil: 0,
  yuksek: 1,
  normal: 2,
  dusuk: 3,
}

/** Öncelik (acil önce), sonra hazırlama sırası. */
export function depoAktifListeSirala(islemler: DepoIsEmri[]): DepoIsEmri[] {
  const aktif = islemler.filter(
    (x) => x.durum !== 'teslim_edildi' && x.durum !== 'iptal',
  )
  return [...aktif].sort((a, b) => {
    const oa = oncelikAgirlik[a.sevkOnceligi]
    const ob = oncelikAgirlik[b.sevkOnceligi]
    if (oa !== ob) return oa - ob
    return a.hazirlamaSirasi - b.hazirlamaSirasi
  })
}
