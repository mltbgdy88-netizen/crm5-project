import type { PaymentAllocation } from '../../types'

const ALLOCATION_SOURCES: PaymentAllocation['source'][] = [
  'legacy_auto',
  'manual',
  'rule',
]

/** Ham kaydı güvenli PaymentAllocation tipine çevirir. */
export function normalizePaymentAllocation(raw: unknown): PaymentAllocation | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string') return null
  if (typeof o.tahsilatId !== 'string') return null
  if (typeof o.salesOrderId !== 'string') return null
  if (typeof o.createdAt !== 'string') return null
  const allocatedAmount = Number(o.allocatedAmount)
  if (!Number.isFinite(allocatedAmount) || allocatedAmount < 0) return null
  const source = ALLOCATION_SOURCES.includes(o.source as PaymentAllocation['source'])
    ? (o.source as PaymentAllocation['source'])
    : 'legacy_auto'
  const legacySatisId =
    o.legacySatisId === null || o.legacySatisId === undefined
      ? null
      : typeof o.legacySatisId === 'string'
        ? o.legacySatisId
        : null
  return {
    id: o.id,
    tahsilatId: o.tahsilatId,
    salesOrderId: o.salesOrderId,
    legacySatisId,
    allocatedAmount,
    createdAt: o.createdAt,
    note: typeof o.note === 'string' ? o.note : '',
    source,
  }
}
