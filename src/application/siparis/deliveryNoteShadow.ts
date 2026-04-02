import type { DeliveryNote, DepoIsEmri, Satis } from '../../types'

/**
 * Depo iş emri teslim edildi + teslim fiş no mevcut iken gölge teslim belgesi üretir.
 * Satış veya satır yoksa bile not oluşturulabilir (satırlar boş kalır).
 */
export function buildDeliveryNoteOnTeslimFisi(
  emir: DepoIsEmri,
  satis: Satis | undefined,
  salesOrderId: string,
  nowIso: string,
  newId: () => string,
): DeliveryNote | null {
  const deliveryNo = (emir.teslimFisNo ?? '').trim()
  if (!deliveryNo) return null

  const lines =
    satis?.kalemler
      .filter((k) => Number(k.miktar) > 0)
      .map((k) => ({
        id: newId(),
        salesOrderLineId: k.id,
        urunId: k.urunId,
        miktar: k.miktar,
        aciklama: '',
      })) ?? []

  return {
    id: newId(),
    deliveryNo,
    salesOrderId,
    legacySatisId: emir.satisId,
    depoIsEmriId: emir.id,
    /** Fiş no bu an üretildiği / tamamlandığı için teslim kapanış durumu. */
    status: 'teslim_edildi',
    createdAt: nowIso,
    plannedAt:
      typeof emir.planlananTeslimat === 'string' ? emir.planlananTeslimat : '',
    deliveredAt: emir.teslimGerceklesmeTarihi || nowIso,
    deliveredBy: emir.teslimPersoneli ?? '',
    recipientName: '',
    proofNote: emir.teslimKanitiNot ?? '',
    proofPhotoDataUrl: emir.teslimFotografDataUrl ?? '',
    proofSignDataUrl: emir.teslimImzaDataUrl ?? '',
    lines,
  }
}
