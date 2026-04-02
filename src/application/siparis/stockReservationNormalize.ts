import type { StockReservation, StockReservationDurum } from '../../types'

const DURUMLAR: StockReservationDurum[] = ['aktif', 'tuketildi', 'serbest']

/** Yerel depodan okunan ham rezerv kaydını güvenli tipe çevirir. */
export function normalizeStockReservation(
  raw: unknown,
): StockReservation | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string') return null
  if (typeof o.salesOrderId !== 'string') return null
  if (typeof o.salesOrderLineId !== 'string') return null
  if (typeof o.urunId !== 'string') return null
  if (typeof o.createdAt !== 'string') return null
  if (!DURUMLAR.includes(o.durum as StockReservationDurum)) return null
  const miktar = Number(o.miktar)
  if (!Number.isFinite(miktar) || miktar <= 0) return null
  return {
    id: o.id,
    salesOrderId: o.salesOrderId,
    salesOrderLineId: o.salesOrderLineId,
    urunId: o.urunId,
    miktar,
    durum: o.durum as StockReservationDurum,
    createdAt: o.createdAt,
  }
}
