import type { SalesOrder, StockReservation } from '../../types'

/**
 * `SalesOrder` kalemlerine göre bu siparişe ait rezervleri hizalar.
 * - Satır yoksa veya miktar geçersizse: `aktif` rezerv `serbest`e çekilir.
 * - Miktar azalırsa: aktif rezerv yeni miktara iner, fark kadar `serbest` kaydı eklenir.
 * - Yeni satır: yeni `aktif` rezerv (yeni id, createdAt = nowIso).
 * - Mevcut satır: aktif rezerv id/createdAt korunur; urunId ve miktar güncellenir.
 * - `tuketildi` ve mevcut `serbest` kayıtlar korunur, geri çevrilmez.
 * Diğer siparişlere ait rezervlere dokunulmaz. Fiili stok hareketi yok.
 */
export function syncStockReservationsForSalesOrder(
  all: StockReservation[],
  order: SalesOrder,
  nowIso: string,
  newId: () => string,
): StockReservation[] {
  const orderId = order.id
  const others = all.filter((r) => r.salesOrderId !== orderId)
  const current = all.filter((r) => r.salesOrderId === orderId)
  const currentActive = current.filter((r) => r.durum === 'aktif')
  const currentNonActive = current.filter((r) => r.durum !== 'aktif')

  const lineQty = new Map<string, number>()
  const lineUrun = new Map<string, string>()
  for (const line of order.kalemler) {
    lineQty.set(line.id, Number(line.miktar))
    lineUrun.set(line.id, line.urunId)
  }

  const activeByLine = new Map<string, StockReservation>()
  for (const r of currentActive) {
    if (!activeByLine.has(r.salesOrderLineId)) {
      activeByLine.set(r.salesOrderLineId, r)
    }
  }

  const nextActiveOrReleased: StockReservation[] = []
  const seenLineIds = new Set<string>()

  for (const [lineId, prev] of activeByLine.entries()) {
    seenLineIds.add(lineId)
    const qty = lineQty.get(lineId)
    const urunId = lineUrun.get(lineId) ?? prev.urunId
    if (!Number.isFinite(qty) || qty === undefined || qty <= 0) {
      nextActiveOrReleased.push({ ...prev, durum: 'serbest' })
      continue
    }
    if (qty < prev.miktar) {
      nextActiveOrReleased.push({
        ...prev,
        urunId,
        miktar: qty,
      })
      nextActiveOrReleased.push({
        id: newId(),
        salesOrderId: orderId,
        salesOrderLineId: lineId,
        urunId,
        miktar: prev.miktar - qty,
        durum: 'serbest',
        createdAt: nowIso,
      })
      continue
    }
    nextActiveOrReleased.push({
      ...prev,
      urunId,
      miktar: qty,
    })
  }

  for (const line of order.kalemler) {
    if (seenLineIds.has(line.id)) continue
    const miktar = Number(line.miktar)
    if (!Number.isFinite(miktar) || miktar <= 0) continue
    const hasNonActive = currentNonActive.some((x) => x.salesOrderLineId === line.id)
    if (hasNonActive) {
      // Daha önce tüketilmiş/serbest satırları geri canlandırmadan yeni aktif aç.
      nextActiveOrReleased.push({
        id: newId(),
        salesOrderId: orderId,
        salesOrderLineId: line.id,
        urunId: line.urunId,
        miktar,
        durum: 'aktif',
        createdAt: nowIso,
      })
    } else {
      nextActiveOrReleased.push({
        id: newId(),
        salesOrderId: orderId,
        salesOrderLineId: line.id,
        urunId: line.urunId,
        miktar,
        durum: 'aktif',
        createdAt: nowIso,
      })
    }
  }

  return [...others, ...currentNonActive, ...nextActiveOrReleased]
}
