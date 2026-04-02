import type {
  Satis,
  SalesOrder,
  SalesOrderLine,
  SalesOrderSource,
} from '../../types'

const SOURCES: SalesOrderSource[] = ['manuel', 'hizli_satis', 'whatsapp']

function normalizeLine(raw: unknown): SalesOrderLine | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string' || typeof o.urunId !== 'string') return null
  const miktar = Number(o.miktar)
  const birimFiyat = Number(o.birimFiyat)
  const iskontoYuzde = Number(o.iskontoYuzde)
  if (
    !Number.isFinite(miktar) ||
    !Number.isFinite(birimFiyat) ||
    !Number.isFinite(iskontoYuzde)
  ) {
    return null
  }
  return {
    id: o.id,
    urunId: o.urunId,
    miktar,
    birimFiyat,
    iskontoYuzde,
    manuelFiyat: Boolean(o.manuelFiyat),
    satirNotu: typeof o.satirNotu === 'string' ? o.satirNotu : '',
  }
}

/** Yerel depodan okunan ham kaydı güvenli `SalesOrder`a çevirir. */
export function normalizeSalesOrder(raw: unknown): SalesOrder | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.id !== 'string' || typeof o.legacySatisId !== 'string') return null
  if (!SOURCES.includes(o.source as SalesOrderSource)) return null
  if (typeof o.createdAt !== 'string' || typeof o.musteriId !== 'string') return null
  if (typeof o.satisNo !== 'string') return null
  const teklifId =
    o.teklifId === null || o.teklifId === undefined
      ? null
      : typeof o.teklifId === 'string'
        ? o.teklifId
        : null
  const kalemler = Array.isArray(o.kalemler)
    ? o.kalemler
        .map(normalizeLine)
        .filter((x): x is SalesOrderLine => x !== null)
    : []
  const genelIskontoYuzde = Number(o.genelIskontoYuzde)
  const kdvOrani = Number(o.kdvOrani)
  const araToplam = Number(o.araToplam)
  const kdvTutari = Number(o.kdvTutari)
  const genelToplam = Number(o.genelToplam)
  if (
    ![genelIskontoYuzde, kdvOrani, araToplam, kdvTutari, genelToplam].every(
      Number.isFinite,
    )
  ) {
    return null
  }
  return {
    id: o.id,
    legacySatisId: o.legacySatisId,
    source: o.source as SalesOrderSource,
    createdAt: o.createdAt,
    musteriId: o.musteriId,
    teklifId,
    satisNo: o.satisNo,
    kalemler,
    genelIskontoYuzde,
    kdvOrani,
    araToplam,
    kdvTutari,
    genelToplam,
  }
}

/** Satış kalemlerinden gölge sipariş satırları (tek kaynaklı eşleme). */
export function salesOrderLinesFromSatis(satis: Satis): SalesOrderLine[] {
  return satis.kalemler.map((k) => ({
    id: k.id,
    urunId: k.urunId,
    miktar: k.miktar,
    birimFiyat: k.birimFiyat,
    iskontoYuzde: k.iskontoYuzde,
    manuelFiyat: k.manuelFiyat,
    satirNotu: k.satirNotu,
  }))
}

/**
 * `updateSatis` sonrası gölge kaydı: yalnızca özet alanlar ve satırlar.
 * `id`, `source`, `legacySatisId`, `createdAt`, `teklifId` korunur.
 */
export function syncSalesOrderShadowFromSatis(
  order: SalesOrder,
  satis: Satis,
): SalesOrder {
  return {
    ...order,
    musteriId: satis.musteriId,
    satisNo: satis.satisNo,
    araToplam: satis.araToplam,
    kdvTutari: satis.kdvTutari,
    genelToplam: satis.genelToplam,
    kalemler: salesOrderLinesFromSatis(satis),
    genelIskontoYuzde: satis.genelIskontoYuzde,
    kdvOrani: satis.kdvOrani,
  }
}

/**
 * Yeni `Satis` ile aynı anda yazılacak gölge sipariş.
 * `salesOrderId` Satis.id’den farklı, bağımsız kimliktir.
 */
export function salesOrderFromSatis(
  satis: Satis,
  source: SalesOrderSource,
  salesOrderId: string,
): SalesOrder {
  return {
    id: salesOrderId,
    legacySatisId: satis.id,
    source,
    createdAt: satis.createdAt,
    musteriId: satis.musteriId,
    teklifId: satis.teklifId,
    satisNo: satis.satisNo,
    kalemler: salesOrderLinesFromSatis(satis),
    genelIskontoYuzde: satis.genelIskontoYuzde,
    kdvOrani: satis.kdvOrani,
    araToplam: satis.araToplam,
    kdvTutari: satis.kdvTutari,
    genelToplam: satis.genelToplam,
  }
}
