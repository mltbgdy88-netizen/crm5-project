import { sonrakiDepoFisNo, varsayilanDepoAyar } from '../../lib/depoBelge'
import type { CrmData, DepoAyar, DepoIsEmri, Satis } from '../../types'

/** Yeni depo iş emri — `tekliftenSatis` ve `hizliSatisTamamla` ile paylaşılır. */
export function depoIsEmriUret(
  d: CrmData,
  satis: Satis,
  now: string,
  newId: () => string,
): { emir: DepoIsEmri; depoAyar: DepoAyar } {
  const aktif = (d.depoIslemleri ?? []).filter(
    (x) => x.durum !== 'teslim_edildi' && x.durum !== 'iptal',
  )
  const maxSira = aktif.reduce((m, x) => Math.max(m, x.hazirlamaSirasi), 0)
  const { fisNo, ayar } = sonrakiDepoFisNo(d.depoAyar ?? varsayilanDepoAyar())
  const plan = new Date()
  plan.setDate(plan.getDate() + 3)
  const emir: DepoIsEmri = {
    id: newId(),
    satisId: satis.id,
    musteriId: satis.musteriId,
    createdAt: now,
    updatedAt: now,
    depoFisNo: fisNo,
    teslimFisNo: '',
    durum: 'bekliyor',
    hazirlamaSirasi: maxSira + 1,
    sevkOnceligi: 'normal',
    planlananTeslimat: plan.toISOString(),
    teslimPersoneli: '',
    sevkiyatNotlari: '',
    depoIcNot: '',
    yeniBildirim: true,
    eksikHazirlama: false,
    teslimKanitiNot: '',
    teslimFotografDataUrl: '',
    teslimImzaDataUrl: '',
    teslimGerceklesmeTarihi: '',
  }
  return { emir, depoAyar: ayar }
}
