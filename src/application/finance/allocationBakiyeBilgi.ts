import type {
  PaymentAllocation,
  Satis,
  SatisOdemeDurumu,
  TahsilatFisi,
} from '../../types'
import { odemeDurumuHesapla } from '../../lib/finansHesap'

function tahsilatOnayli(t: TahsilatFisi): boolean {
  return t.onayDurumu === 'onaylandi'
}

/**
 * Salt okunur: müşterinin satışlarına bağlı, onaylı tahsilatların tahsis toplamı.
 * Genel cari (satisId’siz) tahsilatlar bu toplama girmez — bilinçli fark kaynağı.
 */
export function musteriTahsisToplami(
  satislar: readonly Satis[],
  tahsilatlar: readonly TahsilatFisi[],
  paymentAllocations: readonly PaymentAllocation[],
  musteriId: string,
): number {
  const satisIds = new Set(
    satislar.filter((s) => s.musteriId === musteriId).map((s) => s.id),
  )
  const tahsilById = new Map(tahsilatlar.map((t) => [t.id, t]))
  let sum = 0
  for (const a of paymentAllocations) {
    const sid = a.legacySatisId
    if (!sid || !satisIds.has(sid)) continue
    const tf = tahsilById.get(a.tahsilatId)
    if (!tf || !tahsilatOnayli(tf)) continue
    sum += Number(a.allocatedAmount) || 0
  }
  return Math.round(sum * 100) / 100
}

/** Tahsis satırlarına göre müşteri “açık” bilgisi (legacy ile karşılaştırma için). */
export function musteriAcikBakiyeTahsisBilgi(
  satislar: readonly Satis[],
  tahsilatlar: readonly TahsilatFisi[],
  paymentAllocations: readonly PaymentAllocation[],
  musteriId: string,
): number {
  const borc = satislar
    .filter((s) => s.musteriId === musteriId)
    .reduce((t, x) => t + x.genelToplam, 0)
  const tahsis = musteriTahsisToplami(
    satislar,
    tahsilatlar,
    paymentAllocations,
    musteriId,
  )
  return Math.max(0, Math.round((borc - tahsis) * 100) / 100)
}

export type SatisTahsisOzeti = {
  tahsisToplam: number
  kalanTahsis: number
  odemeDurumuTahsis: SatisOdemeDurumu
}

/** Tek satış: onaylı tahsilata bağlı tahsis toplamı ve buna göre kalan / durum (bilgi). */
export function satisTahsisOzeti(
  s: Satis,
  tahsilatlar: readonly TahsilatFisi[],
  paymentAllocations: readonly PaymentAllocation[],
): SatisTahsisOzeti {
  const tahsilById = new Map(tahsilatlar.map((t) => [t.id, t]))
  let tahsisToplam = 0
  for (const a of paymentAllocations) {
    if (a.legacySatisId !== s.id) continue
    const tf = tahsilById.get(a.tahsilatId)
    if (!tf || !tahsilatOnayli(tf)) continue
    tahsisToplam += Number(a.allocatedAmount) || 0
  }
  tahsisToplam = Math.round(tahsisToplam * 100) / 100
  const kalanTahsis = Math.max(
    0,
    Math.round((s.genelToplam - tahsisToplam) * 100) / 100,
  )
  const odemeDurumuTahsis = odemeDurumuHesapla({
    genelToplam: s.genelToplam,
    odenenTutar: tahsisToplam,
  })
  return { tahsisToplam, kalanTahsis, odemeDurumuTahsis }
}
