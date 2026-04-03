/**
 * Deterministik demo CRM veri seti (salt veri; persistence veya context çağırmaz).
 * Adet ve enum dağılımları seed planı ile birebir uyumludur.
 */
import type {
  CrmData,
  DeliveryNote,
  DepoIsEmri,
  Gorev,
  Musteri,
  PaymentAllocation,
  SalesOrder,
  Satis,
  SatisOdemeDurumu,
  StockReservation,
  TahsilatFisi,
  TahsilatKanali,
  TeklifKalem,
  WhatsappSiparisTalebi,
  Urun,
} from '../types'
import { defaultCrmDataMeta, migrateCrmDataAfterLoad } from '../lib/crmDataMigration'
import { varsayilanDepoAyar } from '../lib/depoBelge'
import { varsayilanGorevAyar } from '../lib/gorevDefaults'
import { yeniMusteriCekirdek } from '../lib/musteriDefaults'
import { varsayilanBelgeAyar } from '../lib/belgeNo'
import { varsayilanFinansAyar } from '../lib/tahsilatBelge'
import { varsayilanFiyatTipleri } from '../lib/urunNormalize'
import {
  varsayilanWhatsappOtomasyon,
  varsayilanWhatsappSablonlari,
} from '../lib/whatsappDefaults'

const DEMO_YEAR = 2025
const BASE_ISO = '2025-01-10T09:00:00.000Z'

/** Sabit tohumlu deterministik 0..1 (Math.random yok). */
function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function addDaysIso(iso: string, gun: number): string {
  const d = new Date(iso)
  d.setUTCDate(d.getUTCDate() + gun)
  return d.toISOString()
}

const N_MUSTERI = 50
const N_URUN = 50
const N_SATIS = 48
const N_DEPO = 36
const N_DELIVERY = 24
const N_TAHSILAT = 52
const N_ALLOC = 22
const N_WA = 16
const N_GOREV = 32

/** Satış başına kalem: 0..23 → 1 kalem, 24..47 → 2 kalem → toplam 72 kalem. */
function lineCountForSale(si: number): number {
  return si < 24 ? 1 : 2
}

const RES_DUR_ORDER: StockReservation['durum'][] = [
  ...Array(34).fill('aktif'),
  ...Array(28).fill('tuketildi'),
  ...Array(10).fill('serbest'),
] as StockReservation['durum'][]

const DEPO_DUR_ORDER: DepoIsEmri['durum'][] = [
  ...Array(8).fill('bekliyor'),
  ...Array(6).fill('hazirlaniyor'),
  ...Array(8).fill('hazir'),
  ...Array(4).fill('yolda'),
  ...Array(8).fill('teslim_edildi'),
  ...Array(2).fill('iptal'),
] as DepoIsEmri['durum'][]

const DELIVERY_STATUS_ORDER: DeliveryNote['status'][] = [
  ...Array(4).fill('taslak'),
  ...Array(5).fill('hazir'),
  ...Array(3).fill('yolda'),
  ...Array(10).fill('teslim_edildi'),
  ...Array(2).fill('iptal'),
] as DeliveryNote['status'][]

const TAHSILAT_ONAY: TahsilatFisi['onayDurumu'][] = [
  ...Array(28).fill('onaylandi'),
  ...Array(14).fill('finans_onayi_bekliyor'),
  ...Array(10).fill('reddedildi'),
] as TahsilatFisi['onayDurumu'][]

const WA_DUR: WhatsappSiparisTalebi['durum'][] = [
  ...Array(6).fill('bekliyor'),
  ...Array(4).fill('onaylandi'),
  ...Array(4).fill('reddedildi'),
  ...Array(2).fill('iptal'),
] as WhatsappSiparisTalebi['durum'][]

const GOREV_DUR: Gorev['durum'][] = [
  ...Array(10).fill('bekliyor'),
  ...Array(8).fill('devam'),
  ...Array(12).fill('tamamlandi'),
  ...Array(2).fill('iptal'),
] as Gorev['durum'][]

const GOREV_ONCELIK: Gorev['oncelik'][] = [
  ...Array(6).fill('dusuk'),
  ...Array(14).fill('normal'),
  ...Array(8).fill('yuksek'),
  ...Array(4).fill('acil'),
] as Gorev['oncelik'][]

const GOREV_TUR: Gorev['tur'][] = [
  ...Array(8).fill('musteri'),
  ...Array(6).fill('satis'),
  ...Array(5).fill('tahsilat'),
  ...Array(5).fill('teslim'),
  ...Array(4).fill('teklif_takip'),
  ...Array(2).fill('genel'),
  ...Array(1).fill('memnuniyet'),
  ...Array(1).fill('otomatik_vade'),
] as Gorev['tur'][]

const ALLOC_SOURCE: PaymentAllocation['source'][] = [
  ...Array(12).fill('legacy_auto'),
  ...Array(8).fill('manual'),
  ...Array(2).fill('rule'),
] as PaymentAllocation['source'][]

const SALES_ORDER_SOURCE: SalesOrder['source'][] = [
  'hizli_satis',
  'manuel',
  'whatsapp',
]

const KANALLAR: TahsilatKanali[] = [
  'nakit',
  'havale',
  'kredi_karti',
  'pos',
  'cari',
  'diger',
]

function buildCustomers(rng: () => number): Musteri[] {
  const out: Musteri[] = []
  for (let i = 1; i <= N_MUSTERI; i++) {
    const id = `demo-c-${pad2(i)}`
    const t = addDaysIso(BASE_ISO, -i)
    const core = yeniMusteriCekirdek(`Demo Cari ${pad2(i)}`, {
      musteriTipi: i % 3 === 0 ? 'kurumsal' : i % 3 === 1 ? 'bayi' : 'toptan',
      siniflandirma: i % 4 === 0 ? 'bayi' : 'diger',
    })
    out.push({
      ...core,
      id,
      createdAt: t,
      updatedAt: t,
      yasamAsamasi: 'aktif',
      riskSkoru: Math.floor(rng() * 40),
      segment: `SEG-${pad2((i % 12) + 1)}`,
    })
  }
  return out
}

function buildUrunler(rng: () => number): Urun[] {
  const out: Urun[] = []
  for (let i = 1; i <= N_URUN; i++) {
    const id = `demo-u-${pad2(i)}`
    const liste = 100 + (i % 8) * 25 + Math.floor(rng() * 20)
    out.push({
      id,
      kod: `DU-${pad2(i)}`,
      ad: `Demo Ürün ${pad2(i)}`,
      birim: 'Adet',
      listeFiyati: liste,
      kdvOrani: 20,
      sikKullanilan: i % 7 === 0,
      aktif: true,
      barkod: `8690000${String(1000 + i)}`,
      rafKodu: `R-${pad2((i % 20) + 1)}`,
      urunGrubu: i % 5 === 0 ? 'Grup-A' : 'Grup-B',
      stokMiktar: 400 + i * 3 + Math.floor(rng() * 30),
      kritikStok: 5,
      tedarikSuresiGun: 3,
      anaUrunId: null,
      varyantlar: [],
      stokDepolar: [{ depoKodu: 'MERKEZ', miktar: 400 + i * 3 }],
      kartGecmisi: [],
    })
  }
  return out
}

function satisOdemeForIndex(si: number): SatisOdemeDurumu {
  if (si < 18) return 'tamam'
  if (si < 30) return 'kismi'
  return 'bekliyor'
}

function buildSatisVeSiparis(
  customers: Musteri[],
  urunler: Urun[],
): { satislar: Satis[]; salesOrders: SalesOrder[] } {
  const satislar: Satis[] = []
  const salesOrders: SalesOrder[] = []

  let lineCursor = 0
  for (let si = 0; si < N_SATIS; si++) {
    const musteriId = customers[si % N_MUSTERI].id
    const satisId = `demo-s-${pad2(si + 1)}`
    const soId = `demo-so-${pad2(si + 1)}`
    const nLines = lineCountForSale(si)
    const kalemler: TeklifKalem[] = []
    const soLines: SalesOrder['kalemler'] = []

    for (let li = 0; li < nLines; li++) {
      const urun = urunler[(si + li + lineCursor) % N_URUN]
      const lineId = `demo-sol-${pad2(si + 1)}-${li}`
      const miktar = 1 + ((si + li) % 3)
      const birimFiyat = urun.listeFiyati
      const k: TeklifKalem = {
        id: lineId,
        urunId: urun.id,
        miktar,
        birimFiyat,
        iskontoYuzde: li === 1 ? 5 : 0,
        manuelFiyat: false,
        satirNotu: '',
      }
      kalemler.push(k)
      soLines.push({ ...k })
    }
    lineCursor += nLines

    const ara = kalemler.reduce((t, k) => {
      const net = k.miktar * k.birimFiyat * (1 - k.iskontoYuzde / 100)
      return t + net
    }, 0)
    const kdvTutari = Math.round(ara * 0.2 * 100) / 100
    const genelToplam = Math.round((ara + kdvTutari) * 100) / 100
    const odeme = satisOdemeForIndex(si)
    let odenenTutar = 0
    if (odeme === 'tamam') odenenTutar = genelToplam
    else if (odeme === 'kismi')
      odenenTutar = Math.round(genelToplam * 0.45 * 100) / 100

    const createdAt = addDaysIso(BASE_ISO, -(N_SATIS - si))

    satislar.push({
      id: satisId,
      satisNo: `SAT-${DEMO_YEAR}-${String(si + 1).padStart(5, '0')}`,
      createdAt,
      musteriId,
      teklifId: null,
      saticiAdi: 'Demo Temsilci',
      kalemler,
      genelIskontoYuzde: 0,
      kdvOrani: 20,
      araToplam: Math.round(ara * 100) / 100,
      kdvTutari,
      genelToplam,
      notlar: '',
      vadeTarihi: addDaysIso(createdAt, 14 + (si % 10)).slice(0, 10),
      faturalandi: si % 5 === 0,
      odenenTutar,
      odemeDurumu: odeme,
    })

    salesOrders.push({
      id: soId,
      legacySatisId: satisId,
      source: SALES_ORDER_SOURCE[si % 3],
      createdAt,
      musteriId,
      teklifId: null,
      satisNo: satislar[satislar.length - 1].satisNo,
      kalemler: soLines,
      genelIskontoYuzde: 0,
      kdvOrani: 20,
      araToplam: Math.round(ara * 100) / 100,
      kdvTutari,
      genelToplam,
    })
  }

  return { satislar, salesOrders }
}

function buildReservations(salesOrders: SalesOrder[]): StockReservation[] {
  const out: StockReservation[] = []
  let idx = 0
  for (const so of salesOrders) {
    for (const line of so.kalemler) {
      out.push({
        id: `demo-sr-${pad2(idx + 1)}`,
        salesOrderId: so.id,
        salesOrderLineId: line.id,
        urunId: line.urunId,
        miktar: line.miktar,
        durum: RES_DUR_ORDER[idx],
        createdAt: addDaysIso(BASE_ISO, -(100 - idx)),
      })
      idx++
    }
  }
  return out
}

function buildDepo(satislar: Satis[]): DepoIsEmri[] {
  const out: DepoIsEmri[] = []
  for (let i = 0; i < N_DEPO; i++) {
    const s = satislar[i]
    const createdAt = addDaysIso(s.createdAt, 1)
    out.push({
      id: `demo-depo-${pad2(i + 1)}`,
      satisId: s.id,
      musteriId: s.musteriId,
      createdAt,
      updatedAt: addDaysIso(createdAt, 2),
      depoFisNo: `DEP-${DEMO_YEAR}-${String(i + 1).padStart(5, '0')}`,
      teslimFisNo:
        DEPO_DUR_ORDER[i] === 'teslim_edildi' || DEPO_DUR_ORDER[i] === 'yolda'
          ? `TLS-${DEMO_YEAR}-${String(i + 1).padStart(5, '0')}`
          : '',
      durum: DEPO_DUR_ORDER[i],
      hazirlamaSirasi: i + 1,
      sevkOnceligi: i % 4 === 0 ? 'acil' : i % 3 === 0 ? 'yuksek' : 'normal',
      planlananTeslimat: addDaysIso(createdAt, 3).slice(0, 10),
      teslimPersoneli: i % 2 === 0 ? 'Depo A' : 'Depo B',
      sevkiyatNotlari: '',
      depoIcNot: '',
      yeniBildirim: i < 5,
      eksikHazirlama: i === 11,
      teslimKanitiNot: DEPO_DUR_ORDER[i] === 'teslim_edildi' ? 'Teslim edildi' : '',
      teslimFotografDataUrl: '',
      teslimImzaDataUrl: '',
      teslimGerceklesmeTarihi:
        DEPO_DUR_ORDER[i] === 'teslim_edildi' ? addDaysIso(createdAt, 5) : '',
    })
  }
  return out
}

function buildDelivery(
  satislar: Satis[],
  salesOrders: SalesOrder[],
  depo: DepoIsEmri[],
): DeliveryNote[] {
  const out: DeliveryNote[] = []
  for (let i = 0; i < N_DELIVERY; i++) {
    const s = satislar[i]
    const so = salesOrders.find((x) => x.legacySatisId === s.id)!
    const st = DELIVERY_STATUS_ORDER[i]
    const depoRow = depo[i]
    const createdAt = addDaysIso(s.createdAt, 2)
    const lines = so.kalemler.map((k) => ({
      id: `demo-dnl-${pad2(i + 1)}-${k.id.slice(-1)}`,
      salesOrderLineId: k.id,
      urunId: k.urunId,
      miktar: k.miktar,
      aciklama: '',
    }))
    out.push({
      id: `demo-dn-${pad2(i + 1)}`,
      deliveryNo: `DN-${DEMO_YEAR}-${String(i + 1).padStart(5, '0')}`,
      salesOrderId: so.id,
      legacySatisId: s.id,
      depoIsEmriId: depoRow?.id ?? null,
      status: st,
      createdAt,
      plannedAt: addDaysIso(createdAt, 1),
      deliveredAt: st === 'teslim_edildi' ? addDaysIso(createdAt, 4) : '',
      deliveredBy: st === 'teslim_edildi' ? 'Kurye Demo' : '',
      recipientName: 'Teslim Alan',
      proofNote: '',
      proofPhotoDataUrl: '',
      proofSignDataUrl: '',
      lines,
    })
  }
  return out
}

function buildTahsilatVeAlloc(
  customers: Musteri[],
  satislar: Satis[],
  salesOrders: SalesOrder[],
  rng: () => number,
): { tahsilatlar: TahsilatFisi[]; paymentAllocations: PaymentAllocation[] } {
  const tahsilatlar: TahsilatFisi[] = []
  const paymentAllocations: PaymentAllocation[] = []

  for (let ti = 0; ti < N_TAHSILAT; ti++) {
    const musteriId = customers[(ti * 3 + 7) % N_MUSTERI].id
    const onay = TAHSILAT_ONAY[ti]
    const createdAt = addDaysIso(BASE_ISO, -(60 - ti))
    const tutar = Math.round((200 + ti * 37 + rng() * 80) * 100) / 100

    tahsilatlar.push({
      id: `demo-t-${pad2(ti + 1)}`,
      fisNo: `THS-${DEMO_YEAR}-${String(ti + 1).padStart(5, '0')}`,
      makbuzNo: `MKB-${DEMO_YEAR}-${String(ti + 1).padStart(5, '0')}`,
      createdAt,
      musteriId,
      satisId: ti < 40 ? satislar[ti % N_SATIS].id : null,
      tutar,
      kanal: KANALLAR[ti % KANALLAR.length],
      aciklama: ti % 6 === 0 ? 'Mahsup demo' : '',
      temsilciAdi: 'Demo Finans',
      onayDurumu: onay,
      yonlendirmeUrl: '',
      odemeLinkiKullanildi: false,
    })
  }

  for (let ai = 0; ai < N_ALLOC; ai++) {
    const t = tahsilatlar[ai]
    if (t.onayDurumu !== 'onaylandi') continue
    const so = salesOrders[ai]
    const allocAmt = Math.min(
      t.tutar,
      Math.round(so.genelToplam * 0.35 * 100) / 100,
    )
    paymentAllocations.push({
      id: `demo-pa-${pad2(ai + 1)}`,
      tahsilatId: t.id,
      salesOrderId: so.id,
      legacySatisId: so.legacySatisId,
      allocatedAmount: allocAmt,
      createdAt: addDaysIso(t.createdAt, 1),
      note: '',
      source: ALLOC_SOURCE[ai],
    })
  }

  return { tahsilatlar, paymentAllocations }
}

function buildWhatsapp(urunler: Urun[], customers: Musteri[]): WhatsappSiparisTalebi[] {
  const out: WhatsappSiparisTalebi[] = []
  for (let wi = 0; wi < N_WA; wi++) {
    const durum = WA_DUR[wi]
    const u = urunler[(wi * 5 + 3) % N_URUN]
    const kalem: TeklifKalem = {
      id: `demo-wak-${pad2(wi + 1)}`,
      urunId: u.id,
      miktar: 1 + (wi % 4),
      birimFiyat: u.listeFiyati,
      iskontoYuzde: 0,
      manuelFiyat: false,
      satirNotu: '',
    }
    out.push({
      id: `demo-wa-${pad2(wi + 1)}`,
      createdAt: addDaysIso(BASE_ISO, -(40 - wi)),
      kaynak: 'whatsapp',
      hedefTelefon: `9055${String(1000000 + wi).slice(0, 7)}`,
      musteriId: wi % 3 === 0 ? null : customers[(wi * 2) % N_MUSTERI].id,
      hamMetin: `Sipariş talebi ${wi + 1}`,
      kalemler: [kalem],
      durum,
      not: durum === 'reddedildi' ? 'Stok yetersiz (demo)' : '',
      odemeIstendiAt: wi < 2 && durum === 'bekliyor' ? addDaysIso(BASE_ISO, -5) : null,
    })
  }
  return out
}

function buildGorevler(customers: Musteri[], satislar: Satis[]): Gorev[] {
  const out: Gorev[] = []
  const t0 = BASE_ISO
  for (let gi = 0; gi < N_GOREV; gi++) {
    out.push({
      id: `demo-g-${pad2(gi + 1)}`,
      baslik: `Demo görev ${gi + 1}`,
      aciklama: 'Smoke / demo görevi',
      atananKisi: gi % 2 === 0 ? 'Ayşe' : 'Mehmet',
      olusturanKisi: 'Sistem',
      oncelik: GOREV_ONCELIK[gi],
      durum: GOREV_DUR[gi],
      sonTarih: addDaysIso(t0, gi + 3).slice(0, 10),
      hatirlatmaTarihi: addDaysIso(t0, gi + 1).slice(0, 10),
      tur: GOREV_TUR[gi],
      musteriId: gi % 4 === 0 ? customers[gi % N_MUSTERI].id : null,
      satisId: gi % 5 === 0 ? satislar[gi % N_SATIS].id : null,
      teklifId: null,
      depoIsEmriId: null,
      tahsilatId: null,
      checkpointEtiket: '',
      checkpointSira: 1,
      checkpointToplam: 0,
      tamamlanmaTarihi:
        GOREV_DUR[gi] === 'tamamlandi' ? addDaysIso(t0, gi) : null,
      createdAt: addDaysIso(t0, -gi),
      updatedAt: addDaysIso(t0, -gi + 1),
      ekipNotlari: [],
    })
  }
  return out
}

export function generateDemoSeed(): CrmData {
  const rng = mulberry32(0xdec0de)

  const customers = buildCustomers(rng)
  const urunler = buildUrunler(rng)
  const { satislar, salesOrders } = buildSatisVeSiparis(customers, urunler)
  const stockReservations = buildReservations(salesOrders)
  const depoIslemleri = buildDepo(satislar)
  const deliveryNotes = buildDelivery(satislar, salesOrders, depoIslemleri)
  const { tahsilatlar, paymentAllocations } = buildTahsilatVeAlloc(
    customers,
    satislar,
    salesOrders,
    rng,
  )
  const whatsappSiparisTalepleri = buildWhatsapp(urunler, customers)
  const gorevler = buildGorevler(customers, satislar)

  const belgeAyar = { ...varsayilanBelgeAyar(), yil: DEMO_YEAR, sonSatisSira: N_SATIS }
  const finansAyar = {
    ...varsayilanFinansAyar(),
    yil: DEMO_YEAR,
    sonTahsilatFisSira: N_TAHSILAT,
    sonMakbuzSira: N_TAHSILAT,
  }
  const depoAyar = {
    ...varsayilanDepoAyar(),
    yil: DEMO_YEAR,
    sonDepoSira: N_DEPO,
    sonTeslimSira: N_DEPO,
  }

  const raw: CrmData = {
    meta: defaultCrmDataMeta(),
    companies: [],
    customers,
    contacts: [],
    deals: [],
    urunler,
    fiyatTipleri: varsayilanFiyatTipleri(),
    kategoriFiyatlari: [],
    tipFiyatlari: [],
    teklifSablonlari: [],
    teklifler: [],
    satislar,
    salesOrders,
    stockReservations,
    deliveryNotes,
    paymentAllocations,
    satisHedefleri: [
      {
        id: 'demo-hedef-1',
        saticiAdi: 'Demo Temsilci',
        yil: DEMO_YEAR,
        ay: 3,
        hedefTutar: 500_000,
      },
    ],
    belgeAyar,
    tahsilatlar,
    finansAyar,
    depoIslemleri,
    depoAyar,
    whatsappSablonlar: varsayilanWhatsappSablonlari(),
    whatsappOtomasyon: varsayilanWhatsappOtomasyon(),
    whatsappKuyruk: [],
    whatsappSiparisTalepleri,
    gorevler,
    gorevAyar: varsayilanGorevAyar(),
    tedarikciler: [
      { id: 'demo-ted-1', ad: 'Demo Tedarik A.Ş.', not: 'Örnek kayıt' },
    ],
  }

  return migrateCrmDataAfterLoad(raw)
}

export const DEMO_SEED = generateDemoSeed()
