import { normalizeSalesOrder } from '../application/siparis/salesOrderShadow'
import { normalizePaymentAllocation } from '../application/finance/paymentAllocationNormalize'
import { normalizeDeliveryNote } from '../application/siparis/deliveryNoteNormalize'
import { normalizeStockReservation } from '../application/siparis/stockReservationNormalize'
import {
  defaultCrmDataMeta,
  migrateCrmDataAfterLoad,
  migrateCrmMetaFromRaw,
} from './crmDataMigration'
import type {
  Contact,
  CrmData,
  Deal,
  DepoIsEmri,
  Musteri,
  Satis,
  TahsilatFisi,
  TeklifKalem,
  WhatsappKuyrukKaydi,
  WhatsappOtomasyonAyar,
  WhatsappSablon,
  WhatsappSiparisDurumu,
  WhatsappSiparisTalebi,
  WhatsappSablonTur,
  Gorev,
  Tedarikci,
  GorevDurum,
  GorevNot,
  GorevOnceligi,
  GorevTur,
  GorevAyar,
} from '../types'
import { varsayilanDepoAyar } from './depoBelge'
import { firmadanMusteri, bosTeslimatTercihi } from './musteriDefaults'
import { varsayilanBelgeAyar } from './belgeNo'
import { varsayilanFinansAyar } from './tahsilatBelge'
import type {
  FiyatTipi,
  KategoriFiyat,
  DeliveryNote,
  PaymentAllocation,
  SalesOrder,
  StockReservation,
  TipBazliFiyat,
  Urun,
} from '../types'
import {
  normalizeKategoriFiyat,
  normalizeTipBazliFiyat,
  normalizeUrun,
  normalizeFiyatTipi,
  varsayilanFiyatTipleri,
} from './urunNormalize'
import {
  varsayilanWhatsappOtomasyon,
  varsayilanWhatsappSablonlari,
} from './whatsappDefaults'
import { varsayilanGorevAyar } from './gorevDefaults'

const GOREV_ONCELIKLER = new Set<string>(['dusuk', 'normal', 'yuksek', 'acil'])
const GOREV_DURUMLAR = new Set<string>([
  'bekliyor',
  'devam',
  'tamamlandi',
  'iptal',
])
const GOREV_TURLER = new Set<string>([
  'genel',
  'musteri',
  'satis',
  'tahsilat',
  'teslim',
  'teklif_takip',
  'memnuniyet',
  'otomatik_vade',
])

function normalizeGorevNot(x: unknown): GorevNot | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o || typeof o.id !== 'string' || !o.id) return null
  return {
    id: o.id,
    yazar: String(o.yazar ?? ''),
    metin: String(o.metin ?? ''),
    createdAt:
      typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
  }
}

function normalizeGorev(x: unknown): Gorev | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o || typeof o.id !== 'string' || !o.id) return null
  const onRaw = String(o.oncelik ?? 'normal')
  const oncelik: GorevOnceligi = GOREV_ONCELIKLER.has(onRaw)
    ? (onRaw as GorevOnceligi)
    : 'normal'
  const duRaw = String(o.durum ?? 'bekliyor')
  const durum: GorevDurum = GOREV_DURUMLAR.has(duRaw)
    ? (duRaw as GorevDurum)
    : 'bekliyor'
  const tuRaw = String(o.tur ?? 'genel')
  const tur: GorevTur = GOREV_TURLER.has(tuRaw) ? (tuRaw as GorevTur) : 'genel'
  const notHam = Array.isArray(o.ekipNotlari) ? o.ekipNotlari : []
  const ekipNotlari = notHam
    .map((n) => normalizeGorevNot(n))
    .filter((x): x is GorevNot => x !== null)
  return {
    id: o.id,
    baslik: String(o.baslik ?? ''),
    aciklama: String(o.aciklama ?? ''),
    atananKisi: String(o.atananKisi ?? ''),
    olusturanKisi: String(o.olusturanKisi ?? ''),
    oncelik,
    durum,
    sonTarih: String(o.sonTarih ?? new Date().toISOString().slice(0, 10)),
    hatirlatmaTarihi: String(
      o.hatirlatmaTarihi ?? o.sonTarih ?? new Date().toISOString().slice(0, 10),
    ),
    tur,
    musteriId:
      typeof o.musteriId === 'string' && o.musteriId
        ? o.musteriId
        : null,
    satisId:
      typeof o.satisId === 'string' && o.satisId ? o.satisId : null,
    teklifId:
      typeof o.teklifId === 'string' && o.teklifId ? o.teklifId : null,
    depoIsEmriId:
      typeof o.depoIsEmriId === 'string' && o.depoIsEmriId
        ? o.depoIsEmriId
        : null,
    tahsilatId:
      typeof o.tahsilatId === 'string' && o.tahsilatId ? o.tahsilatId : null,
    checkpointEtiket: String(o.checkpointEtiket ?? ''),
    checkpointSira: Number(o.checkpointSira) || 1,
    checkpointToplam: Number(o.checkpointToplam) || 0,
    tamamlanmaTarihi:
      typeof o.tamamlanmaTarihi === 'string' && o.tamamlanmaTarihi
        ? o.tamamlanmaTarihi
        : null,
    createdAt:
      typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
    updatedAt:
      typeof o.updatedAt === 'string' ? o.updatedAt : new Date().toISOString(),
    ekipNotlari,
  }
}

const WA_SABLON_TURLER = new Set<string>([
  'satis_fis',
  'tahsilat_makbuz',
  'teslim_belge',
  'ekstre',
  'stok_fiyat',
  'bakiye',
  'siparis',
  'odeme_linki',
  'hatirlatma',
  'kampanya',
  'durum',
  'operasyon',
  'genel',
])

function normalizeWhatsappSablon(x: unknown): WhatsappSablon | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o || typeof o.id !== 'string' || !o.id) return null
  const tur = String(o.tur ?? 'genel')
  const tt = WA_SABLON_TURLER.has(tur) ? (tur as WhatsappSablonTur) : 'genel'
  return {
    id: o.id,
    ad: String(o.ad ?? 'Şablon'),
    tur: tt,
    govde: String(o.govde ?? ''),
    sira: Number(o.sira) || 0,
    aktif: o.aktif !== false,
  }
}

function normalizeWhatsappKuyruk(x: unknown): WhatsappKuyrukKaydi | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o || typeof o.id !== 'string' || !o.id) return null
  const durum = o.durum
  const d =
    durum === 'gonderildi' || durum === 'iptal' || durum === 'bekliyor'
      ? durum
      : 'bekliyor'
  const kaynak = o.kaynak === 'otomasyon' ? 'otomasyon' : 'crm_el'
  const turRaw = String(o.tur ?? 'otomatik')
  let tur: WhatsappKuyrukKaydi['tur']
  if (turRaw === 'otomatik') tur = 'otomatik'
  else if (WA_SABLON_TURLER.has(turRaw)) tur = turRaw as WhatsappKuyrukKaydi['tur']
  else tur = 'otomatik'
  return {
    id: o.id,
    createdAt:
      typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
    musteriId:
      typeof o.musteriId === 'string' && o.musteriId
        ? o.musteriId
        : o.musteriId === null
          ? null
          : null,
    hedefTelefon: String(o.hedefTelefon ?? ''),
    tur: tur as WhatsappKuyrukKaydi['tur'],
    metin: String(o.metin ?? ''),
    durum: d,
    kaynak,
  }
}

function addGunUtc(iso: string, gun: number): string {
  const d = new Date(iso)
  d.setUTCDate(d.getUTCDate() + gun)
  return d.toISOString()
}

const WS_SIPARIS_DURUMLAR = new Set<WhatsappSiparisDurumu>([
  'bekliyor',
  'onaylandi',
  'reddedildi',
  'iptal',
])

function normalizeWhatsappSiparisKalem(o: unknown): TeklifKalem | null {
  if (!o || typeof o !== 'object') return null
  const x = o as Record<string, unknown>
  const id = typeof x.id === 'string' && x.id.trim() ? x.id.trim() : null
  const urunId =
    typeof x.urunId === 'string' && x.urunId.trim() ? x.urunId.trim() : null
  if (!id || !urunId) return null
  const miktar = Number(x.miktar)
  const birimFiyat = Number(x.birimFiyat)
  const iskontoYuzde = Number(x.iskontoYuzde)
  if (!Number.isFinite(miktar) || miktar <= 0) return null
  if (!Number.isFinite(birimFiyat)) return null
  if (!Number.isFinite(iskontoYuzde)) return null
  return {
    id,
    urunId,
    miktar,
    birimFiyat,
    iskontoYuzde,
    manuelFiyat: Boolean(x.manuelFiyat),
    satirNotu: typeof x.satirNotu === 'string' ? x.satirNotu : '',
  }
}

function normalizeWhatsappSiparisTalebi(
  o: unknown,
): WhatsappSiparisTalebi | null {
  if (!o || typeof o !== 'object') return null
  const x = o as Record<string, unknown>
  const id = typeof x.id === 'string' && x.id.trim() ? x.id.trim() : null
  const createdAt =
    typeof x.createdAt === 'string' && x.createdAt ? x.createdAt : null
  if (!id || !createdAt) return null
  if (x.kaynak !== 'whatsapp') return null
  const durumRaw = x.durum
  if (typeof durumRaw !== 'string' || !WS_SIPARIS_DURUMLAR.has(durumRaw as WhatsappSiparisDurumu)) {
    return null
  }
  const durum = durumRaw as WhatsappSiparisDurumu
  let musteriId: string | null = null
  if (x.musteriId === null || x.musteriId === undefined) {
    musteriId = null
  } else if (typeof x.musteriId === 'string') {
    musteriId = x.musteriId.trim() || null
  } else {
    return null
  }
  const kHam = Array.isArray(x.kalemler) ? x.kalemler : []
  const kalemler = kHam
    .map((k) => normalizeWhatsappSiparisKalem(k))
    .filter((k): k is TeklifKalem => k !== null)
  let odemeIstendiAt: string | null = null
  if (typeof x.odemeIstendiAt === 'string') {
    odemeIstendiAt = x.odemeIstendiAt.trim() || null
  } else if (x.odemeIstendiAt !== null && x.odemeIstendiAt !== undefined) {
    return null
  }

  return {
    id,
    createdAt,
    kaynak: 'whatsapp',
    hedefTelefon: String(x.hedefTelefon ?? ''),
    musteriId,
    hamMetin: String(x.hamMetin ?? ''),
    kalemler,
    durum,
    not: typeof x.not === 'string' ? x.not : '',
    odemeIstendiAt,
  }
}

/** Tarayıcı yerel depolama anahtarı (sürüm ile uyumluluk için sabit). */
const YEREL_ANAHTAR = 'crm5-data-v1'

function normalizeTedarikci(x: unknown): Tedarikci | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'string' && o.id.trim() ? o.id.trim() : null
  if (!id) return null
  return {
    id,
    ad: typeof o.ad === 'string' ? o.ad : '',
    not: typeof o.not === 'string' ? o.not : '',
  }
}

const bos: CrmData = {
  meta: defaultCrmDataMeta(),
  companies: [],
  customers: [],
  contacts: [],
  deals: [],
  urunler: [],
  fiyatTipleri: varsayilanFiyatTipleri(),
  kategoriFiyatlari: [],
  tipFiyatlari: [],
  teklifSablonlari: [],
  teklifler: [],
  satislar: [],
  salesOrders: [],
  stockReservations: [],
  deliveryNotes: [],
  paymentAllocations: [],
  satisHedefleri: [],
  belgeAyar: varsayilanBelgeAyar(),
  tahsilatlar: [],
  finansAyar: varsayilanFinansAyar(),
  depoIslemleri: [],
  depoAyar: varsayilanDepoAyar(),
  whatsappSablonlar: varsayilanWhatsappSablonlari(),
  whatsappOtomasyon: varsayilanWhatsappOtomasyon(),
  whatsappKuyruk: [],
  whatsappSiparisTalepleri: [],
  gorevler: [],
  gorevAyar: varsayilanGorevAyar(),
  tedarikciler: [],
}

function normalize(
  raw: Partial<CrmData>,
): CrmData {
  const companies = Array.isArray(raw.companies) ? raw.companies : []
  let customers = Array.isArray(raw.customers) ? raw.customers : []
  const contacts: Contact[] = Array.isArray(raw.contacts) ? raw.contacts : []
  const deals: Deal[] = Array.isArray(raw.deals) ? raw.deals : []
  const urunHam = Array.isArray(raw.urunler) ? raw.urunler : []
  const urunler: Urun[] = urunHam
    .map((u) => normalizeUrun(u))
    .filter((x): x is Urun => x !== null)

  const fiyatTipHam = Array.isArray(raw.fiyatTipleri) ? raw.fiyatTipleri : []
  let fiyatTipleri: FiyatTipi[]
  if (fiyatTipHam.length === 0) {
    fiyatTipleri = varsayilanFiyatTipleri()
  } else {
    fiyatTipleri = fiyatTipHam
      .map((x, i) => normalizeFiyatTipi(x, i))
      .filter((x): x is FiyatTipi => x !== null)
    if (fiyatTipleri.length === 0) fiyatTipleri = varsayilanFiyatTipleri()
  }

  const kategoriFiyatlari: KategoriFiyat[] = (
    Array.isArray(raw.kategoriFiyatlari) ? raw.kategoriFiyatlari : []
  )
    .map((x, i) => normalizeKategoriFiyat(x, i))
    .filter((x): x is KategoriFiyat => x !== null && x.urunGrubu.length > 0)

  const tipFiyatlari: TipBazliFiyat[] = (
    Array.isArray(raw.tipFiyatlari) ? raw.tipFiyatlari : []
  )
    .map((x) => normalizeTipBazliFiyat(x))
    .filter((x): x is TipBazliFiyat => x !== null)
  const teklifSablonlari = Array.isArray(raw.teklifSablonlari)
    ? raw.teklifSablonlari
    : []
  const teklifler = Array.isArray(raw.teklifler) ? raw.teklifler : []
  const satisHam = Array.isArray(raw.satislar) ? raw.satislar : []
  const satislar: Satis[] = satisHam.map((s) => {
    const genelToplam = Number(s.genelToplam) || 0
    let odenenTutar = Number(s.odenenTutar)
    if (Number.isNaN(odenenTutar)) odenenTutar = 0
    const vadeTarihi =
      typeof s.vadeTarihi === 'string' && s.vadeTarihi
        ? s.vadeTarihi
        : addGunUtc(s.createdAt, 30)
    const faturalandi =
      typeof s.faturalandi === 'boolean' ? s.faturalandi : false
    let odemeDurumu = s.odemeDurumu
    if (!odemeDurumu) {
      const kalan = genelToplam - odenenTutar
      if (odenenTutar <= 0) odemeDurumu = 'bekliyor'
      else if (kalan <= 0.01) odemeDurumu = 'tamam'
      else odemeDurumu = 'kismi'
    }
    return {
      ...s,
      genelToplam,
      vadeTarihi,
      faturalandi,
      odenenTutar,
      odemeDurumu,
    }
  })
  const salesOrderHam = Array.isArray(raw.salesOrders) ? raw.salesOrders : []
  const salesOrders: SalesOrder[] = salesOrderHam
    .map((row) => normalizeSalesOrder(row))
    .filter((x): x is SalesOrder => x !== null)
  const rezervHam = Array.isArray(raw.stockReservations)
    ? raw.stockReservations
    : []
  const stockReservations: StockReservation[] = rezervHam
    .map((row) => normalizeStockReservation(row))
    .filter((x): x is StockReservation => x !== null)
  const teslimHam = Array.isArray(raw.deliveryNotes) ? raw.deliveryNotes : []
  const deliveryNotes: DeliveryNote[] = teslimHam
    .map((row) => normalizeDeliveryNote(row))
    .filter((x): x is DeliveryNote => x !== null)
  const payAllocHam = Array.isArray(raw.paymentAllocations)
    ? raw.paymentAllocations
    : []
  const paymentAllocations: PaymentAllocation[] = payAllocHam
    .map((row) => normalizePaymentAllocation(row))
    .filter((x): x is PaymentAllocation => x !== null)
  const satisHedefleri = Array.isArray(raw.satisHedefleri)
    ? raw.satisHedefleri
    : []
  const belgeAyar = raw.belgeAyar ?? varsayilanBelgeAyar()
  const tahsilatHam = Array.isArray(raw.tahsilatlar) ? raw.tahsilatlar : []
  const tahsilatlar: TahsilatFisi[] = tahsilatHam.map((t) => ({
    ...t,
    satisId:
      t.satisId !== undefined && t.satisId !== null && t.satisId !== ''
        ? t.satisId
        : null,
    onayDurumu: t.onayDurumu ?? 'onaylandi',
    yonlendirmeUrl:
      typeof t.yonlendirmeUrl === 'string' ? t.yonlendirmeUrl : '',
    odemeLinkiKullanildi: t.odemeLinkiKullanildi ?? false,
  }))
  const finansAyar = {
    ...varsayilanFinansAyar(),
    ...(raw.finansAyar && typeof raw.finansAyar === 'object'
      ? raw.finansAyar
      : {}),
  }

  const depoIsHam = Array.isArray(raw.depoIslemleri) ? raw.depoIslemleri : []
  const depoIslemleri: DepoIsEmri[] = depoIsHam.map((x) => ({
    ...x,
    teslimFisNo: typeof x.teslimFisNo === 'string' ? x.teslimFisNo : '',
    yeniBildirim: x.yeniBildirim ?? false,
    eksikHazirlama: x.eksikHazirlama ?? false,
    teslimKanitiNot: x.teslimKanitiNot ?? '',
    teslimFotografDataUrl: x.teslimFotografDataUrl ?? '',
    teslimImzaDataUrl: x.teslimImzaDataUrl ?? '',
    teslimGerceklesmeTarihi: x.teslimGerceklesmeTarihi ?? '',
    depoIcNot: x.depoIcNot ?? '',
    sevkiyatNotlari: x.sevkiyatNotlari ?? '',
    teslimPersoneli: x.teslimPersoneli ?? '',
  }))
  const depoAyar = {
    ...varsayilanDepoAyar(),
    ...(raw.depoAyar && typeof raw.depoAyar === 'object' ? raw.depoAyar : {}),
  }

  const whatsappOtomasyon: WhatsappOtomasyonAyar = {
    ...varsayilanWhatsappOtomasyon(),
    ...(raw.whatsappOtomasyon &&
    typeof raw.whatsappOtomasyon === 'object'
      ? (raw.whatsappOtomasyon as WhatsappOtomasyonAyar)
      : {}),
  }

  let whatsappSablonlar: WhatsappSablon[]
  if (!Array.isArray(raw.whatsappSablonlar)) {
    whatsappSablonlar = varsayilanWhatsappSablonlari()
  } else {
    whatsappSablonlar = raw.whatsappSablonlar
      .map((x) => normalizeWhatsappSablon(x))
      .filter((x): x is WhatsappSablon => x !== null)
  }

  const waKHam = Array.isArray(raw.whatsappKuyruk)
    ? raw.whatsappKuyruk
    : []
  const whatsappKuyruk: WhatsappKuyrukKaydi[] = waKHam
    .map((x) => normalizeWhatsappKuyruk(x))
    .filter((x): x is WhatsappKuyrukKaydi => x !== null)

  const wsSipHam = Array.isArray(raw.whatsappSiparisTalepleri)
    ? raw.whatsappSiparisTalepleri
    : []
  const whatsappSiparisTalepleri: WhatsappSiparisTalebi[] = wsSipHam
    .map((x) => normalizeWhatsappSiparisTalebi(x))
    .filter((x): x is WhatsappSiparisTalebi => x !== null)

  const gorevHam = Array.isArray(raw.gorevler) ? raw.gorevler : []
  const gorevler: Gorev[] = gorevHam
    .map((x) => normalizeGorev(x))
    .filter((x): x is Gorev => x !== null)

  const gorevAyar: GorevAyar = {
    ...varsayilanGorevAyar(),
    ...(raw.gorevAyar && typeof raw.gorevAyar === 'object'
      ? (raw.gorevAyar as GorevAyar)
      : {}),
  }

  const tedarikHam = Array.isArray(raw.tedarikciler) ? raw.tedarikciler : []
  const tedarikciler: Tedarikci[] = tedarikHam
    .map((x) => normalizeTedarikci(x))
    .filter((x): x is Tedarikci => x !== null)

  if (customers.length === 0 && companies.length > 0) {
    customers = companies.map(firmadanMusteri)
  }

  customers = customers.map((m): Musteri => ({
    ...m,
    cariRiskLimiti:
      typeof m.cariRiskLimiti === 'number' ? m.cariRiskLimiti : 0,
    teslimatTercihleri:
      m.teslimatTercihleri &&
      typeof m.teslimatTercihleri === 'object' &&
      'tercihMetni' in m.teslimatTercihleri
        ? {
            tercihMetni: String(m.teslimatTercihleri.tercihMetni ?? ''),
            teslimatAdresId:
              m.teslimatTercihleri.teslimatAdresId &&
              typeof m.teslimatTercihleri.teslimatAdresId === 'string'
                ? m.teslimatTercihleri.teslimatAdresId
                : null,
          }
        : bosTeslimatTercihi(),
  }))

  const bagliKisiler = contacts.map((c) => ({
    ...c,
    customerId:
      c.customerId !== undefined && c.customerId !== null
        ? c.customerId
        : c.companyId,
  }))

  const bagliFirsatlar = deals.map((d) => ({
    ...d,
    customerId:
      d.customerId !== undefined && d.customerId !== null
        ? d.customerId
        : d.companyId,
  }))

  const meta = migrateCrmMetaFromRaw(raw.meta)

  const normalized: CrmData = {
    meta,
    companies,
    customers,
    contacts: bagliKisiler,
    deals: bagliFirsatlar,
    urunler,
    fiyatTipleri,
    kategoriFiyatlari,
    tipFiyatlari,
    teklifSablonlari,
    teklifler,
    satislar,
    salesOrders,
    stockReservations,
    deliveryNotes,
    paymentAllocations,
    satisHedefleri,
    belgeAyar,
    tahsilatlar,
    finansAyar,
    depoIslemleri,
    depoAyar,
    whatsappSablonlar,
    whatsappOtomasyon,
    whatsappKuyruk,
    whatsappSiparisTalepleri,
    gorevler,
    gorevAyar,
    tedarikciler,
  }

  return migrateCrmDataAfterLoad(normalized)
}

export function veriYukle(): CrmData {
  try {
    const ham = localStorage.getItem(YEREL_ANAHTAR)
    if (!ham) return { ...bos, belgeAyar: varsayilanBelgeAyar() }
    const cozulmus = JSON.parse(ham) as Partial<CrmData>
    return normalize(cozulmus)
  } catch {
    return { ...bos }
  }
}

export function veriKaydet(veri: CrmData): void {
  localStorage.setItem(YEREL_ANAHTAR, JSON.stringify(veri))
}

export function yerelDepolamayiTemizle(): void {
  localStorage.removeItem(YEREL_ANAHTAR)
}

/** Normalize edilmiş tam CRM JSON (yedek dosyası için). */
export function crmDisaAktarJson(): string {
  return JSON.stringify(veriYukle(), null, 2)
}

/** Yedek JSON içe aktarır; başarılı olunca `veriKaydet` çağrılır. */
export function crmIceAktarJson(ham: unknown): { ok: boolean; hata?: string } {
  try {
    const d = normalize(ham as Partial<CrmData>)
    veriKaydet(d)
    return { ok: true }
  } catch (e) {
    return { ok: false, hata: e instanceof Error ? e.message : String(e) }
  }
}
