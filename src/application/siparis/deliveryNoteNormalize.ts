import type {
  DeliveryNote,
  DeliveryNoteLine,
  DeliveryNoteStatus,
} from '../../types'

const STATUSES: DeliveryNoteStatus[] = [
  'taslak',
  'hazir',
  'yolda',
  'teslim_edildi',
  'iptal',
]

function normalizeDeliveryNoteLine(raw: unknown): DeliveryNoteLine | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string') return null
  if (typeof o.salesOrderLineId !== 'string') return null
  if (typeof o.urunId !== 'string') return null
  const miktar = Number(o.miktar)
  if (!Number.isFinite(miktar) || miktar <= 0) return null
  return {
    id: o.id,
    salesOrderLineId: o.salesOrderLineId,
    urunId: o.urunId,
    miktar,
    aciklama: typeof o.aciklama === 'string' ? o.aciklama : '',
  }
}

export function normalizeDeliveryNote(raw: unknown): DeliveryNote | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string') return null
  if (typeof o.deliveryNo !== 'string') return null
  if (typeof o.salesOrderId !== 'string') return null
  if (typeof o.legacySatisId !== 'string') return null
  if (typeof o.createdAt !== 'string') return null
  if (!STATUSES.includes(o.status as DeliveryNoteStatus)) return null

  const depoIsEmriId =
    o.depoIsEmriId === null || o.depoIsEmriId === undefined
      ? null
      : typeof o.depoIsEmriId === 'string'
        ? o.depoIsEmriId
        : null

  const lines = Array.isArray(o.lines)
    ? o.lines
        .map(normalizeDeliveryNoteLine)
        .filter((x): x is DeliveryNoteLine => x !== null)
    : []

  return {
    id: o.id,
    deliveryNo: o.deliveryNo,
    salesOrderId: o.salesOrderId,
    legacySatisId: o.legacySatisId,
    depoIsEmriId,
    status: o.status as DeliveryNoteStatus,
    createdAt: o.createdAt,
    plannedAt: typeof o.plannedAt === 'string' ? o.plannedAt : '',
    deliveredAt: typeof o.deliveredAt === 'string' ? o.deliveredAt : '',
    deliveredBy: typeof o.deliveredBy === 'string' ? o.deliveredBy : '',
    recipientName: typeof o.recipientName === 'string' ? o.recipientName : '',
    proofNote: typeof o.proofNote === 'string' ? o.proofNote : '',
    proofPhotoDataUrl:
      typeof o.proofPhotoDataUrl === 'string' ? o.proofPhotoDataUrl : '',
    proofSignDataUrl:
      typeof o.proofSignDataUrl === 'string' ? o.proofSignDataUrl : '',
    lines,
  }
}
