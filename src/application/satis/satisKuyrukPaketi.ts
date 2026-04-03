import { salesOrderFromSatis } from '../siparis/salesOrderShadow'
import { depoIsEmriUret } from './depoIsEmriOlustur'
import { sonrakiBelgeNo } from '../../lib/belgeNo'
import { varsayilanDepoAyar } from '../../lib/depoBelge'
import { kdvBol, teklifAraToplamKdvHaric } from '../../lib/teklifHesap'
import type {
  BelgeNumaraAyar,
  CrmData,
  DepoAyar,
  DepoIsEmri,
  Satis,
  SalesOrder,
  SalesOrderSource,
  StockReservation,
  TeklifKalem,
} from '../../types'

export type SatisKuyrukPaket = {
  satis: Satis
  belgeAyar: BelgeNumaraAyar
  salesOrderShadow: SalesOrder
  yeniRezervler: StockReservation[]
  emir: DepoIsEmri
  depoAyarNext: DepoAyar
}

export type SatisKuyrukPaketGirdi = {
  musteriId: string
  teklifId: string | null
  kalemler: TeklifKalem[]
  genelIskontoYuzde: number
  kdvOrani: number
  saticiAdi: string
  notlar: string
  salesOrderSource: SalesOrderSource
}

/**
 * Satış + SalesOrder gölgesi + StockReservation + depo iş emri üretir.
 * `tekliftenSatis` ve `hizliSatisTamamla` aynı paketi kullanır.
 */
export function satisKuyrukPaketiOlustur(
  d: CrmData,
  p: SatisKuyrukPaketGirdi,
  newId: () => string,
): SatisKuyrukPaket | null {
  if (!d.customers.some((m) => m.id === p.musteriId)) return null
  const kalemler = p.kalemler.filter(
    (k) =>
      k.urunId &&
      Number.isFinite(k.miktar) &&
      k.miktar > 0 &&
      Number.isFinite(k.birimFiyat),
  )
  if (kalemler.length === 0) return null

  const ara = teklifAraToplamKdvHaric(kalemler, p.genelIskontoYuzde)
  const { kdvTutari, genelToplam } = kdvBol(ara, p.kdvOrani)
  const { belgeNo, ayar } = sonrakiBelgeNo(d.belgeAyar, 'satis')
  const now = new Date().toISOString()
  const vade = new Date(now)
  vade.setUTCDate(vade.getUTCDate() + 30)

  const satis: Satis = {
    id: newId(),
    satisNo: belgeNo,
    createdAt: now,
    musteriId: p.musteriId,
    teklifId: p.teklifId,
    saticiAdi: p.saticiAdi,
    kalemler: structuredClone(kalemler),
    genelIskontoYuzde: p.genelIskontoYuzde,
    kdvOrani: p.kdvOrani,
    araToplam: ara,
    kdvTutari,
    genelToplam,
    notlar: p.notlar,
    vadeTarihi: vade.toISOString(),
    faturalandi: false,
    odenenTutar: 0,
    odemeDurumu: 'bekliyor',
  }

  const salesOrderShadow = salesOrderFromSatis(
    satis,
    p.salesOrderSource,
    newId(),
  )
  const yeniRezervler: StockReservation[] = salesOrderShadow.kalemler.map(
    (line) => ({
      id: newId(),
      salesOrderId: salesOrderShadow.id,
      salesOrderLineId: line.id,
      urunId: line.urunId,
      miktar: line.miktar,
      durum: 'aktif' as const,
      createdAt: now,
    }),
  )

  const yeniSatislar = [...d.satislar, satis]
  const yeniSalesOrders = [...d.salesOrders, salesOrderShadow]
  const dDepo: CrmData = {
    ...d,
    satislar: yeniSatislar,
    salesOrders: yeniSalesOrders,
    depoIslemleri: d.depoIslemleri ?? [],
    depoAyar: d.depoAyar ?? varsayilanDepoAyar(),
  }
  const { emir, depoAyar: depoAyarNext } = depoIsEmriUret(dDepo, satis, now, newId)

  return {
    satis,
    belgeAyar: ayar,
    salesOrderShadow,
    yeniRezervler,
    emir,
    depoAyarNext,
  }
}
