import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  addFiyatTipiData,
  addKategoriFiyatData,
  addTipFiyatData,
  addUrunData,
  deleteFiyatTipiData,
  deleteKategoriFiyatData,
  deleteTipFiyatData,
  deleteUrunData,
  topluListeFiyatYuzdeData,
  topluTipFiyatYuzdeData,
  updateFiyatTipiData,
  updateKategoriFiyatData,
  updateTipFiyatData,
  updateUrunData,
  urunStokIslemData,
} from '../application/catalog/catalogActions'
import {
  addWhatsappSablonData,
  deleteWhatsappSablonData,
  updateWhatsappSablonData,
  whatsappKuyrugaEkleData,
  whatsappKuyrukDurumGuncelleData,
  whatsappOtomasyonGuncelleData,
} from '../application/communications/whatsappActions'
import {
  addGorevData,
  deleteGorevData,
  gorevAyarGuncelleData,
  gorevNotEkleData,
  updateGorevData,
} from '../application/tasks/taskActions'
import { sonrakiBelgeNo } from '../lib/belgeNo'
import { bosTeklifOmurgasi } from '../lib/bosTeklif'
import {
  musteriAcikBakiye,
  odemeDurumuHesapla,
  tahsilatMahsusUygula,
} from '../lib/finansHesap'
import { makbuzYazdirPenceresi } from '../lib/makbuzYazdir'
import {
  sonrakiDepoFisNo,
  sonrakiTeslimFisNo,
  varsayilanDepoAyar,
} from '../lib/depoBelge'
import { teslimBelgeYazdir } from '../lib/depoFisYazdir'
import { createLocalCrmRepository } from '../infrastructure/storage/localCrmRepository'
import { varsayilanWhatsappOtomasyon } from '../lib/whatsappDefaults'
import { varsayilanGorevAyar } from '../lib/gorevDefaults'
import {
  memnuniyetGoreviOlustur,
  teklifTakipGoreviOlustur,
  uygulaVadeGecikmeGorevleri,
} from '../lib/gorevOtomatik'
import { sonrakiTahsilatNo } from '../lib/tahsilatBelge'
import {
  salesOrderFromSatis,
  syncSalesOrderShadowFromSatis,
} from '../application/siparis/salesOrderShadow'
import { buildDeliveryNoteOnTeslimFisi } from '../application/siparis/deliveryNoteShadow'
import { syncStockReservationsForSalesOrder } from '../application/siparis/stockReservationSync'
import { kdvBol, teklifAraToplamKdvHaric } from '../lib/teklifHesap'
import type {
  BelgeNumaraAyar,
  Company,
  Contact,
  CrmData,
  Deal,
  DealStage,
  DeliveryNote,
  DepoAyar,
  DepoIsEmri,
  FinansAyar,
  FiyatTipi,
  KategoriFiyat,
  Musteri,
  MusteriHareket,
  MusteriOzet,
  OnayAdimDurum,
  PaymentAllocation,
  SalesOrder,
  StockReservation,
  Satis,
  SatisHedefi,
  TahsilatFisi,
  TahsilatKanali,
  Teklif,
  TeklifSablon,
  TipBazliFiyat,
  WhatsappKuyrukKaydi,
  WhatsappOtomasyonAyar,
  WhatsappSablon,
  Gorev,
  GorevAyar,
  GorevNot,
  Urun,
} from '../types'
import { TAHSILAT_KANAL_LABEL } from '../types'

const crmRepository = createLocalCrmRepository()

function newId(): string {
  return crypto.randomUUID()
}

function bildirGorevDurum(baslik: string, govde: string): void {
  try {
    if (
      typeof globalThis.Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      new globalThis.Notification(baslik, { body: govde })
    }
  } catch {
    /* tarayıcı kısıtı */
  }
}

/** Mevcut görev listesine ekleri ve vade gecikmesi otomasyonunu uygular */
function vadeGorevleriyleBirlestir(d: CrmData, ekstra: Gorev[]): Gorev[] {
  const now = new Date().toISOString()
  const taban = [...d.gorevler, ...ekstra]
  const ek = uygulaVadeGecikmeGorevleri({ ...d, gorevler: taban }, newId, now)
  return [...taban, ...ek]
}

/** Teklif `durum` değişince üretilecek takip görevi; tüm güncelleme yollarında aynı kural. */
function teklifDurumundanTakipGorevleri(
  d: CrmData,
  eski: Teklif,
  yeni: Teklif,
  now: string,
): Gorev[] {
  const tg = teklifTakipGoreviOlustur(
    d,
    yeni,
    eski.durum,
    yeni.durum,
    newId,
    now,
  )
  return tg ? [tg] : []
}

function bildirDepoYeni(fisNo: string): void {
  try {
    if (
      typeof globalThis.Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      new Notification('Yeni depo fişi', { body: fisNo })
    }
  } catch {
    /* tarayıcı kısıtı */
  }
}

function depoIsEmriUret(
  d: CrmData,
  satis: Satis,
  now: string,
): { emir: DepoIsEmri; depoAyar: DepoAyar } {
  const aktif = d.depoIslemleri.filter(
    (x) => x.durum !== 'teslim_edildi' && x.durum !== 'iptal',
  )
  const maxSira = aktif.reduce(
    (m, x) => Math.max(m, x.hazirlamaSirasi),
    0,
  )
  const { fisNo, ayar } = sonrakiDepoFisNo(d.depoAyar ?? varsayilanDepoAyar())
  const plan = new Date()
  plan.setDate(plan.getDate() + 3)
  const emir: DepoIsEmri = {
    id: newId(),
    satisId: satis.id,
    musteriId: satis.musteriId,
    createdAt: now,
    updatedAt: now,
    depoFisNo: fisNo,
    teslimFisNo: '',
    durum: 'bekliyor',
    hazirlamaSirasi: maxSira + 1,
    sevkOnceligi: 'normal',
    planlananTeslimat: plan.toISOString(),
    teslimPersoneli: '',
    sevkiyatNotlari: '',
    depoIcNot: '',
    yeniBildirim: true,
    eksikHazirlama: false,
    teslimKanitiNot: '',
    teslimFotografDataUrl: '',
    teslimImzaDataUrl: '',
    teslimGerceklesmeTarihi: '',
  }
  return { emir, depoAyar: ayar }
}

function musteriFinansOzetGuncelle(
  d: CrmData,
  musteriId: string,
  sonTahsilat?: string,
): Musteri[] {
  const bakiye = musteriAcikBakiye(d.satislar, d.tahsilatlar, musteriId)
  const now = new Date().toISOString()
  return d.customers.map((m) => {
    if (m.id !== musteriId) return m
    return {
      ...m,
      updatedAt: now,
      ozet: {
        ...m.ozet,
        acikBakiye: bakiye,
        ...(sonTahsilat ? { sonTahsilatTarihi: sonTahsilat } : {}),
      },
    }
  })
}

type CrmContextValue = {
  data: CrmData
  companies: Company[]
  customers: Musteri[]
  contacts: Contact[]
  deals: Deal[]
  urunler: Urun[]
  fiyatTipleri: FiyatTipi[]
  kategoriFiyatlari: KategoriFiyat[]
  tipFiyatlari: TipBazliFiyat[]
  teklifSablonlari: TeklifSablon[]
  teklifler: Teklif[]
  satislar: Satis[]
  /** Salt okunur gölge sipariş omurgası (yazma API’si yok). */
  salesOrders: SalesOrder[]
  /** Salt okunur stok rezerv gölgesi (yazma API’si yok). */
  stockReservations: StockReservation[]
  /** Salt okunur teslim fişi gölgesi (yazma API'si yok). */
  deliveryNotes: DeliveryNote[]
  /** Salt okunur tahsilat dağıtım gölgesi (yazma API'si yok). */
  paymentAllocations: PaymentAllocation[]
  satisHedefleri: SatisHedefi[]
  tahsilatlar: TahsilatFisi[]
  finansAyar: FinansAyar
  depoIslemleri: DepoIsEmri[]
  depoAyar: DepoAyar
  belgeAyar: BelgeNumaraAyar
  customerById: (id: string | null) => Musteri | undefined
  urunById: (id: string | null) => Urun | undefined
  urunKodaGore: (kod: string) => Urun | undefined
  urunKodaVeyaBarkodaGore: (s: string) => Urun | undefined
  addCustomer: (musteri: Omit<Musteri, 'id' | 'createdAt' | 'updatedAt'>) => Musteri
  updateCustomer: (id: string, patch: Partial<Musteri>) => void
  deleteCustomer: (id: string) => void
  musteriHareketEkle: (
    musteriId: string,
    h: Omit<MusteriHareket, 'id'>,
  ) => void
  musteriHareketSil: (musteriId: string, hareketId: string) => void
  musteriOzetGuncelle: (musteriId: string, ozet: Partial<MusteriOzet>) => void
  addCompany: (p: Omit<Company, 'id' | 'createdAt'>) => Company
  updateCompany: (id: string, p: Partial<Omit<Company, 'id' | 'createdAt'>>) => void
  deleteCompany: (id: string) => void
  addContact: (p: Omit<Contact, 'id' | 'createdAt'>) => Contact
  updateContact: (id: string, p: Partial<Omit<Contact, 'id' | 'createdAt'>>) => void
  deleteContact: (id: string) => void
  addDeal: (p: Omit<Deal, 'id' | 'createdAt'>) => Deal
  updateDeal: (id: string, p: Partial<Omit<Deal, 'id' | 'createdAt'>>) => void
  deleteDeal: (id: string) => void
  setDealStage: (id: string, stage: DealStage) => void
  companyById: (id: string | null) => Company | undefined
  contactById: (id: string | null) => Contact | undefined
  addUrun: (p: Omit<Urun, 'id'>) => Urun
  updateUrun: (id: string, p: Partial<Urun>) => void
  deleteUrun: (id: string) => void
  urunStokIslem: (
    urunId: string,
    op: {
      tur: 'giris' | 'cikis'
      miktar: number
      depoKodu?: string
      aciklama?: string
    },
  ) => void
  topluListeFiyatYuzde: (yuzde: number, urunIds?: string[]) => void
  topluTipFiyatYuzde: (yuzde: number, urunIds?: string[]) => void
  addFiyatTipi: (p: Omit<FiyatTipi, 'id'>) => FiyatTipi
  updateFiyatTipi: (id: string, p: Partial<FiyatTipi>) => void
  deleteFiyatTipi: (id: string) => void
  addKategoriFiyat: (p: Omit<KategoriFiyat, 'id'>) => KategoriFiyat
  updateKategoriFiyat: (id: string, p: Partial<KategoriFiyat>) => void
  deleteKategoriFiyat: (id: string) => void
  addTipFiyat: (p: Omit<TipBazliFiyat, 'id'>) => TipBazliFiyat
  updateTipFiyat: (id: string, p: Partial<TipBazliFiyat>) => void
  deleteTipFiyat: (id: string) => void
  addTeklifSablon: (p: Omit<TeklifSablon, 'id'>) => TeklifSablon
  updateTeklifSablon: (id: string, p: Partial<TeklifSablon>) => void
  deleteTeklifSablon: (id: string) => void
  yeniTeklif: (musteriId: string) => Teklif
  updateTeklif: (id: string, patch: Partial<Teklif>) => void
  deleteTeklif: (id: string) => void
  teklifRevizyonEkle: (teklifId: string, aciklama: string) => void
  teklifOnayBaslat: (teklifId: string, rolAdlari?: string[]) => void
  teklifOnayAdimiIsle: (
    teklifId: string,
    adimId: string,
    durum: Extract<OnayAdimDurum, 'onaylandi' | 'reddedildi'>,
    not: string,
  ) => void
  tekliftenSatis: (teklifId: string) => Satis | null
  updateSatis: (id: string, patch: Partial<Satis>) => void
  tahsilatEkle: (input: {
    musteriId: string
    satisId: string | null
    tutar: number
    kanal: TahsilatKanali
    aciklama: string
    temsilciAdi: string
  }) => TahsilatFisi | null
  finansTahsilatOnayla: (tahsilatId: string) => void
  finansTahsilatReddet: (tahsilatId: string) => void
  tahsilatMakbuzYazdir: (tahsilatId: string) => void
  odemeLinkiKullanildiIsaretle: (tahsilatId: string) => void
  belgeAyarGuncelle: (a: Partial<BelgeNumaraAyar>) => void
  finansGenelAyarGuncelle: (a: Partial<FinansAyar>) => void
  satisiDepoyaGonder: (satisId: string) => DepoIsEmri | null
  updateDepoIsEmri: (id: string, patch: Partial<DepoIsEmri>) => void
  depoAyarGuncelle: (a: Partial<DepoAyar>) => void
  depoYeniBildirimleriTemizle: () => void
  addSatisHedefi: (p: Omit<SatisHedefi, 'id'>) => SatisHedefi
  updateSatisHedefi: (id: string, p: Partial<SatisHedefi>) => void
  deleteSatisHedefi: (id: string) => void
  whatsappSablonlar: WhatsappSablon[]
  whatsappOtomasyon: WhatsappOtomasyonAyar
  whatsappKuyruk: WhatsappKuyrukKaydi[]
  whatsappOtomasyonGuncelle: (p: Partial<WhatsappOtomasyonAyar>) => void
  addWhatsappSablon: (p: Omit<WhatsappSablon, 'id'>) => WhatsappSablon
  updateWhatsappSablon: (id: string, p: Partial<WhatsappSablon>) => void
  deleteWhatsappSablon: (id: string) => void
  whatsappKuyrugaEkle: (input: {
    musteriId: string | null
    hedefTelefon: string
    tur: WhatsappKuyrukKaydi['tur']
    metin: string
    kaynak: WhatsappKuyrukKaydi['kaynak']
  }) => WhatsappKuyrukKaydi
  whatsappKuyrukDurumGuncelle: (
    id: string,
    durum: WhatsappKuyrukKaydi['durum'],
  ) => void
  gorevler: Gorev[]
  gorevAyar: GorevAyar
  addGorev: (p: Omit<Gorev, 'id' | 'createdAt' | 'updatedAt'>) => Gorev
  updateGorev: (id: string, p: Partial<Gorev>) => void
  deleteGorev: (id: string) => void
  gorevNotEkle: (gorevId: string, not: Omit<GorevNot, 'id' | 'createdAt'>) => void
  gorevAyarGuncelle: (p: Partial<GorevAyar>) => void
}

const CrmContext = createContext<CrmContextValue | null>(null)

export function CrmProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CrmData>(() => crmRepository.load())

  useEffect(() => {
    crmRepository.save(data)
  }, [data])

  const customerById = useCallback(
    (id: string | null) =>
      id ? data.customers.find((c) => c.id === id) : undefined,
    [data.customers],
  )

  const urunById = useCallback(
    (id: string | null) =>
      id ? data.urunler.find((u) => u.id === id) : undefined,
    [data.urunler],
  )

  const urunKodaGore = useCallback(
    (kod: string) =>
      data.urunler.find(
        (u) => u.kod.toLowerCase() === kod.trim().toLowerCase(),
      ),
    [data.urunler],
  )

  const urunKodaVeyaBarkodaGore = useCallback(
    (q: string) => {
      const s = q.trim()
      if (!s) return undefined
      const kodEs = data.urunler.find(
        (u) => u.kod.toLowerCase() === s.toLowerCase(),
      )
      if (kodEs) return kodEs
      const barkEs = data.urunler.find((u) => u.barkod === s)
      if (barkEs) return barkEs
      for (const u of data.urunler) {
        if ((u.varyantlar ?? []).some((v) => v.barkod === s)) return u
      }
      return undefined
    },
    [data.urunler],
  )

  const companyById = useCallback(
    (id: string | null) =>
      id ? data.companies.find((c) => c.id === id) : undefined,
    [data.companies],
  )

  const contactById = useCallback(
    (id: string | null) =>
      id ? data.contacts.find((c) => c.id === id) : undefined,
    [data.contacts],
  )

  const addCustomer = useCallback(
    (payload: Omit<Musteri, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      const m: Musteri = {
        ...payload,
        id: newId(),
        createdAt: now,
        updatedAt: now,
      }
      setData((d) => ({ ...d, customers: [...d.customers, m] }))
      return m
    },
    [],
  )

  const updateCustomer = useCallback((id: string, patch: Partial<Musteri>) => {
    const now = new Date().toISOString()
    setData((d) => ({
      ...d,
      customers: d.customers.map((m) => {
        if (m.id !== id) return m
        const {
          ozet,
          hareketler,
          etiketler,
          ozelAlanlar,
          alanEslestirme,
          adresler,
          subeler,
          teslimatTercihleri,
          ...scalar
        } = patch
        return {
          ...m,
          ...scalar,
          updatedAt: now,
          ...(ozet !== undefined ? { ozet: { ...m.ozet, ...ozet } } : {}),
          ...(hareketler !== undefined ? { hareketler } : {}),
          ...(etiketler !== undefined ? { etiketler } : {}),
          ...(ozelAlanlar !== undefined ? { ozelAlanlar } : {}),
          ...(alanEslestirme !== undefined ? { alanEslestirme } : {}),
          ...(adresler !== undefined ? { adresler } : {}),
          ...(subeler !== undefined ? { subeler } : {}),
          ...(teslimatTercihleri !== undefined
            ? {
                teslimatTercihleri: {
                  ...m.teslimatTercihleri,
                  ...teslimatTercihleri,
                },
              }
            : {}),
        }
      }),
    }))
  }, [])

  const deleteCustomer = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      customers: d.customers.filter((c) => c.id !== id),
      contacts: d.contacts.map((c) =>
        c.customerId === id ? { ...c, customerId: null } : c,
      ),
      deals: d.deals.map((x) =>
        x.customerId === id ? { ...x, customerId: null } : x,
      ),
    }))
  }, [])

  const musteriHareketEkle = useCallback(
    (musteriId: string, h: Omit<MusteriHareket, 'id'>) => {
      const row: MusteriHareket = { ...h, id: newId() }
      const now = new Date().toISOString()
      setData((d) => ({
        ...d,
        customers: d.customers.map((m) =>
          m.id === musteriId
            ? {
                ...m,
                updatedAt: now,
                hareketler: [row, ...m.hareketler],
              }
            : m,
        ),
      }))
    },
    [],
  )

  const musteriHareketSil = useCallback(
    (musteriId: string, hareketId: string) => {
      const now = new Date().toISOString()
      setData((d) => ({
        ...d,
        customers: d.customers.map((m) =>
          m.id === musteriId
            ? {
                ...m,
                updatedAt: now,
                hareketler: m.hareketler.filter((x) => x.id !== hareketId),
              }
            : m,
        ),
      }))
    },
    [],
  )

  const musteriOzetGuncelle = useCallback(
    (musteriId: string, ozet: Partial<MusteriOzet>) => {
      const now = new Date().toISOString()
      setData((d) => ({
        ...d,
        customers: d.customers.map((m) =>
          m.id === musteriId
            ? {
                ...m,
                updatedAt: now,
                ozet: { ...m.ozet, ...ozet },
              }
            : m,
        ),
      }))
    },
    [],
  )

  const addCompany = useCallback(
    (p: Omit<Company, 'id' | 'createdAt'>) => {
      const c: Company = {
        ...p,
        id: newId(),
        createdAt: new Date().toISOString(),
      }
      setData((d) => ({ ...d, companies: [...d.companies, c] }))
      return c
    },
    [],
  )

  const updateCompany = useCallback(
    (id: string, p: Partial<Omit<Company, 'id' | 'createdAt'>>) => {
      setData((d) => ({
        ...d,
        companies: d.companies.map((c) =>
          c.id === id ? { ...c, ...p } : c,
        ),
      }))
    },
    [],
  )

  const deleteCompany = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      companies: d.companies.filter((c) => c.id !== id),
      contacts: d.contacts.map((c) =>
        c.companyId === id ? { ...c, companyId: null } : c,
      ),
      deals: d.deals.map((x) =>
        x.companyId === id ? { ...x, companyId: null } : x,
      ),
    }))
  }, [])

  const addContact = useCallback((p: Omit<Contact, 'id' | 'createdAt'>) => {
    const c: Contact = {
      ...p,
      id: newId(),
      createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, contacts: [...d.contacts, c] }))
    return c
  }, [])

  const updateContact = useCallback(
    (id: string, p: Partial<Omit<Contact, 'id' | 'createdAt'>>) => {
      setData((d) => ({
        ...d,
        contacts: d.contacts.map((c) =>
          c.id === id ? { ...c, ...p } : c,
        ),
      }))
    },
    [],
  )

  const deleteContact = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      contacts: d.contacts.filter((c) => c.id !== id),
      deals: d.deals.map((x) =>
        x.contactId === id ? { ...x, contactId: null } : x,
      ),
    }))
  }, [])

  const addDeal = useCallback((p: Omit<Deal, 'id' | 'createdAt'>) => {
    const deal: Deal = {
      ...p,
      id: newId(),
      createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, deals: [...d.deals, deal] }))
    return deal
  }, [])

  const updateDeal = useCallback(
    (id: string, p: Partial<Omit<Deal, 'id' | 'createdAt'>>) => {
      setData((d) => ({
        ...d,
        deals: d.deals.map((x) => (x.id === id ? { ...x, ...p } : x)),
      }))
    },
    [],
  )

  const deleteDeal = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      deals: d.deals.filter((x) => x.id !== id),
    }))
  }, [])

  const setDealStage = useCallback((id: string, stage: DealStage) => {
    setData((d) => ({
      ...d,
      deals: d.deals.map((x) => (x.id === id ? { ...x, stage } : x)),
    }))
  }, [])

  const addUrun = useCallback((p: Omit<Urun, 'id'>) => {
    let urun: Urun | undefined
    setData((d) => {
      const out = addUrunData(d, p, newId)
      urun = out.urun
      return out.data
    })
    if (!urun) throw new Error('Urun olusturulamadi')
    return urun
  }, [])

  const updateUrun = useCallback((id: string, p: Partial<Urun>) => {
    setData((d) => updateUrunData(d, id, p))
  }, [])

  const deleteUrun = useCallback((id: string) => {
    setData((d) => deleteUrunData(d, id))
  }, [])

  const urunStokIslem = useCallback(
    (
      urunId: string,
      op: {
        tur: 'giris' | 'cikis'
        miktar: number
        depoKodu?: string
        aciklama?: string
      },
    ) => {
      setData((d) => urunStokIslemData(d, urunId, op, newId, new Date().toISOString()))
    },
    [],
  )

  const topluListeFiyatYuzde = useCallback((yuzde: number, urunIds?: string[]) => {
    setData((d) =>
      topluListeFiyatYuzdeData(d, yuzde, urunIds, newId, new Date().toISOString()),
    )
  }, [])

  const topluTipFiyatYuzde = useCallback((yuzde: number, urunIds?: string[]) => {
    setData((d) => topluTipFiyatYuzdeData(d, yuzde, urunIds))
  }, [])

  const addFiyatTipi = useCallback((p: Omit<FiyatTipi, 'id'>) => {
    let fiyatTipi: FiyatTipi | undefined
    setData((d) => {
      const out = addFiyatTipiData(d, p, newId)
      fiyatTipi = out.fiyatTipi
      return out.data
    })
    if (!fiyatTipi) throw new Error('Fiyat tipi olusturulamadi')
    return fiyatTipi
  }, [])

  const updateFiyatTipi = useCallback((id: string, p: Partial<FiyatTipi>) => {
    setData((d) => updateFiyatTipiData(d, id, p))
  }, [])

  const deleteFiyatTipi = useCallback((id: string) => {
    setData((d) => deleteFiyatTipiData(d, id))
  }, [])

  const addKategoriFiyat = useCallback((p: Omit<KategoriFiyat, 'id'>) => {
    let kategoriFiyat: KategoriFiyat | undefined
    setData((d) => {
      const out = addKategoriFiyatData(d, p, newId)
      kategoriFiyat = out.kategoriFiyat
      return out.data
    })
    if (!kategoriFiyat) throw new Error('Kategori fiyati olusturulamadi')
    return kategoriFiyat
  }, [])

  const updateKategoriFiyat = useCallback(
    (id: string, p: Partial<KategoriFiyat>) => {
      setData((d) => updateKategoriFiyatData(d, id, p))
    },
    [],
  )

  const deleteKategoriFiyat = useCallback((id: string) => {
    setData((d) => deleteKategoriFiyatData(d, id))
  }, [])

  const whatsappOtomasyonGuncelle = useCallback(
    (p: Partial<WhatsappOtomasyonAyar>) => {
      setData((d) => whatsappOtomasyonGuncelleData(d, p))
    },
    [],
  )

  const addWhatsappSablon = useCallback((pa: Omit<WhatsappSablon, 'id'>) => {
    let sablon: WhatsappSablon | undefined
    setData((d) => {
      const out = addWhatsappSablonData(d, pa, newId)
      sablon = out.sablon
      return out.data
    })
    if (!sablon) throw new Error('WhatsApp sablonu olusturulamadi')
    return sablon
  }, [])

  const updateWhatsappSablon = useCallback(
    (id: string, p: Partial<WhatsappSablon>) => {
      setData((d) => updateWhatsappSablonData(d, id, p))
    },
    [],
  )

  const deleteWhatsappSablon = useCallback((id: string) => {
    setData((d) => deleteWhatsappSablonData(d, id))
  }, [])

  const whatsappKuyrugaEkle = useCallback(
    (input: {
      musteriId: string | null
      hedefTelefon: string
      tur: WhatsappKuyrukKaydi['tur']
      metin: string
      kaynak: WhatsappKuyrukKaydi['kaynak']
    }) => {
      const now = new Date().toISOString()
      let kayit: WhatsappKuyrukKaydi | undefined
      setData((d) => {
        const out = whatsappKuyrugaEkleData(d, input, newId, now)
        kayit = out.kayit
        return out.data
      })
      if (!kayit) throw new Error('WhatsApp kuyruk kaydi olusturulamadi')
      return kayit
    },
    [],
  )

  const whatsappKuyrukDurumGuncelle = useCallback(
    (id: string, durum: WhatsappKuyrukKaydi['durum']) => {
      setData((d) => whatsappKuyrukDurumGuncelleData(d, id, durum))
    },
    [],
  )

  const addGorev = useCallback((p: Omit<Gorev, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    let gorev: Gorev | undefined
    setData((d) => {
      const out = addGorevData(d, p, newId, now, vadeGorevleriyleBirlestir)
      gorev = out.gorev
      return out.data
    })
    if (!gorev) throw new Error('Gorev olusturulamadi')
    return gorev
  }, [])

  const updateGorev = useCallback((id: string, p: Partial<Gorev>) => {
    const now = new Date().toISOString()
    setData((d) => {
      const out = updateGorevData(d, id, p, now, vadeGorevleriyleBirlestir)
      if (out.bildirimMetni) {
        const bildirimMetni = out.bildirimMetni
        queueMicrotask(() => bildirGorevDurum('Görev durumu', bildirimMetni))
      }
      return out.data
    })
  }, [])

  const deleteGorev = useCallback((id: string) => {
    setData((d) => deleteGorevData(d, id))
  }, [])

  const gorevNotEkle = useCallback(
    (gorevId: string, not: Omit<GorevNot, 'id' | 'createdAt'>) => {
      setData((d) =>
        gorevNotEkleData(d, gorevId, not, newId, new Date().toISOString()),
      )
    },
    [],
  )

  const gorevAyarGuncelle = useCallback((a: Partial<GorevAyar>) => {
    setData((d) => gorevAyarGuncelleData(d, a))
  }, [])

  const addTipFiyat = useCallback((p: Omit<TipBazliFiyat, 'id'>) => {
    let tipFiyat: TipBazliFiyat | undefined
    setData((d) => {
      const out = addTipFiyatData(d, p, newId)
      tipFiyat = out.tipFiyat
      return out.data
    })
    if (!tipFiyat) throw new Error('Tip fiyati olusturulamadi')
    return tipFiyat
  }, [])

  const updateTipFiyat = useCallback((id: string, p: Partial<TipBazliFiyat>) => {
    setData((d) => updateTipFiyatData(d, id, p))
  }, [])

  const deleteTipFiyat = useCallback((id: string) => {
    setData((d) => deleteTipFiyatData(d, id))
  }, [])

  const addTeklifSablon = useCallback((p: Omit<TeklifSablon, 'id'>) => {
    const s: TeklifSablon = { ...p, id: newId() }
    setData((d) => ({
      ...d,
      teklifSablonlari: [...d.teklifSablonlari, s],
    }))
    return s
  }, [])

  const updateTeklifSablon = useCallback(
    (id: string, p: Partial<TeklifSablon>) => {
      setData((d) => ({
        ...d,
        teklifSablonlari: d.teklifSablonlari.map((s) =>
          s.id === id ? { ...s, ...p } : s,
        ),
      }))
    },
    [],
  )

  const deleteTeklifSablon = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      teklifSablonlari: d.teklifSablonlari.filter((s) => s.id !== id),
    }))
  }, [])

  const yeniTeklif = useCallback(
    (musteriId: string) => {
      let t: Teklif | null = null
      setData((d) => {
        const { belgeNo, ayar } = sonrakiBelgeNo(d.belgeAyar, 'teklif')
        const now = new Date().toISOString()
        t = {
          ...bosTeklifOmurgasi(belgeNo, musteriId),
          id: newId(),
          createdAt: now,
          updatedAt: now,
        }
        return {
          ...d,
          belgeAyar: ayar,
          teklifler: [...d.teklifler, t],
        }
      })
      return t!
    },
    [],
  )

  const updateTeklif = useCallback((id: string, patch: Partial<Teklif>) => {
    const now = new Date().toISOString()
    setData((d) => {
      const eski = d.teklifler.find((t) => t.id === id)
      let ekGorev: Gorev[] = []
      const teklifler = d.teklifler.map((t) => {
        if (t.id !== id) return t
        const {
          kalemler,
          onayAdimlari,
          revizyonlar,
          ...scalar
        } = patch
        const merged = {
          ...t,
          ...scalar,
          updatedAt: now,
          ...(kalemler !== undefined ? { kalemler } : {}),
          ...(onayAdimlari !== undefined ? { onayAdimlari } : {}),
          ...(revizyonlar !== undefined ? { revizyonlar } : {}),
        }
        const yDurum = merged.durum
        if (eski && yDurum) {
          ekGorev = teklifDurumundanTakipGorevleri(d, eski, merged, now)
        }
        return merged
      })
      const d1 = { ...d, teklifler }
      return {
        ...d1,
        gorevler: vadeGorevleriyleBirlestir(d1, ekGorev),
      }
    })
  }, [])

  const deleteTeklif = useCallback((id: string) => {
    setData((d) => {
      const d1 = {
        ...d,
        teklifler: d.teklifler.filter((t) => t.id !== id),
      }
      return {
        ...d1,
        gorevler: vadeGorevleriyleBirlestir(d1, []),
      }
    })
  }, [])

  const teklifRevizyonEkle = useCallback(
    (teklifId: string, aciklama: string) => {
      const now = new Date().toISOString()
      setData((d) => {
        const teklifler = d.teklifler.map((t) => {
          if (t.id !== teklifId) return t
          const ara = teklifAraToplamKdvHaric(t.kalemler, t.genelIskontoYuzde)
          const rev = {
            id: newId(),
            tarih: now,
            aciklama: aciklama.trim(),
            kalemler: structuredClone(t.kalemler),
            genelIskontoYuzde: t.genelIskontoYuzde,
            araToplam: ara,
          }
          return {
            ...t,
            updatedAt: now,
            revizyonlar: [rev, ...t.revizyonlar],
          }
        })
        const d1 = { ...d, teklifler }
        return {
          ...d1,
          gorevler: vadeGorevleriyleBirlestir(d1, []),
        }
      })
    },
    [],
  )

  const teklifOnayBaslat = useCallback(
    (teklifId: string, rolAdlari?: string[]) => {
      const roller =
        rolAdlari && rolAdlari.length > 0
          ? rolAdlari
          : ['Satış müdürü', 'Genel müdür']
      const now = new Date().toISOString()
      const adimlar = roller.map((rolAdi, i) => ({
        id: newId(),
        sira: i + 1,
        rolAdi,
        durum: 'beklemede' as const,
      }))
      setData((d) => {
        let ekGorev: Gorev[] = []
        const teklifler = d.teklifler.map((t) => {
          if (t.id !== teklifId) return t
          const yeni: Teklif = {
            ...t,
            updatedAt: now,
            durum: 'onay_bekliyor',
            onayAdimlari: adimlar,
          }
          ekGorev = teklifDurumundanTakipGorevleri(d, t, yeni, now)
          return yeni
        })
        const d1 = { ...d, teklifler }
        return {
          ...d1,
          gorevler: vadeGorevleriyleBirlestir(d1, ekGorev),
        }
      })
    },
    [],
  )

  const teklifOnayAdimiIsle = useCallback(
    (
      teklifId: string,
      adimId: string,
      durum: Extract<OnayAdimDurum, 'onaylandi' | 'reddedildi'>,
      not: string,
    ) => {
      const now = new Date().toISOString()
      setData((d) => {
        let ekGorev: Gorev[] = []
        const teklifler = d.teklifler.map((t) => {
          if (t.id !== teklifId) return t
          const onayAdimlari = t.onayAdimlari.map((a) =>
            a.id === adimId
              ? { ...a, durum, tarih: now, not: not.trim() }
              : a,
          )
          let durumTeklife = t.durum
          if (durum === 'reddedildi') {
            durumTeklife = 'reddedildi'
          } else {
            const hepsiOnay =
              onayAdimlari.length > 0 &&
              onayAdimlari.every((x) => x.durum === 'onaylandi')
            if (hepsiOnay) durumTeklife = 'onaylandi'
          }
          const merged: Teklif = {
            ...t,
            updatedAt: now,
            onayAdimlari,
            durum: durumTeklife,
          }
          ekGorev = teklifDurumundanTakipGorevleri(d, t, merged, now)
          return merged
        })
        const d1 = { ...d, teklifler }
        return {
          ...d1,
          gorevler: vadeGorevleriyleBirlestir(d1, ekGorev),
        }
      })
    },
    [],
  )

  const tekliftenSatis = useCallback((teklifId: string): Satis | null => {
    let sonuc: Satis | null = null
    setData((d) => {
      const teklif = d.teklifler.find((x) => x.id === teklifId)
      if (!teklif || teklif.durum === 'satisa_donustu') return d
      const ara = teklifAraToplamKdvHaric(
        teklif.kalemler,
        teklif.genelIskontoYuzde,
      )
      const { kdvTutari, genelToplam } = kdvBol(ara, teklif.kdvOrani)
      const { belgeNo, ayar } = sonrakiBelgeNo(d.belgeAyar, 'satis')
      const now = new Date().toISOString()
      const vade = new Date(now)
      vade.setUTCDate(vade.getUTCDate() + 30)
      const satis: Satis = {
        id: newId(),
        satisNo: belgeNo,
        createdAt: now,
        musteriId: teklif.musteriId,
        teklifId: teklif.id,
        saticiAdi: teklif.saticiAdi,
        kalemler: structuredClone(teklif.kalemler),
        genelIskontoYuzde: teklif.genelIskontoYuzde,
        kdvOrani: teklif.kdvOrani,
        araToplam: ara,
        kdvTutari,
        genelToplam,
        notlar: teklif.notlar,
        vadeTarihi: vade.toISOString(),
        faturalandi: false,
        odenenTutar: 0,
        odemeDurumu: 'bekliyor',
      }
      sonuc = satis
      const salesOrderId = newId()
      const salesOrderShadow = salesOrderFromSatis(satis, 'manuel', salesOrderId)
      let ekTeklifTakip: Gorev[] = []
      const teklifler = d.teklifler.map((t) => {
        if (t.id !== teklifId) return t
        const yeni: Teklif = {
          ...t,
          updatedAt: now,
          durum: 'satisa_donustu',
        }
        ekTeklifTakip = teklifDurumundanTakipGorevleri(d, t, yeni, now)
        return yeni
      })
      const yeniSatislar = [...d.satislar, satis]
      const yeniSalesOrders = [...d.salesOrders, salesOrderShadow]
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
      const yeniStockReservations = [
        ...d.stockReservations,
        ...yeniRezervler,
      ]
      const dDepo: CrmData = {
        ...d,
        satislar: yeniSatislar,
        salesOrders: yeniSalesOrders,
        depoIslemleri: d.depoIslemleri ?? [],
        depoAyar: d.depoAyar ?? varsayilanDepoAyar(),
      }
      const { emir, depoAyar: depoAyarNext } = depoIsEmriUret(dDepo, satis, now)
      const depoIslemleri = [...dDepo.depoIslemleri, emir]
      const customers = d.customers.map((m) => {
        if (m.id !== teklif.musteriId) return m
        const bakiye = musteriAcikBakiye(yeniSatislar, d.tahsilatlar, m.id)
        return {
          ...m,
          updatedAt: now,
          ozet: {
            ...m.ozet,
            sonSatisTarihi: now,
            sonTeklifTarihi: m.ozet.sonTeklifTarihi,
            acikBakiye: bakiye,
          },
          hareketler: [
            {
              id: newId(),
              tarih: now,
              tur: 'teslimat' as const,
              baslik: `Depo: ${emir.depoFisNo}`,
              aciklama: `${satis.satisNo} kuyruğa alındı.`,
            },
            {
              id: newId(),
              tarih: now,
              tur: 'siparis' as const,
              baslik: `Satış: ${satis.satisNo}`,
              aciklama: `Teklif ${teklif.teklifNo} dönüşümü.`,
            },
            ...m.hareketler,
          ],
        }
      })
      queueMicrotask(() => bildirDepoYeni(emir.depoFisNo))
      const dOut = {
        ...d,
        belgeAyar: ayar,
        teklifler,
        satislar: yeniSatislar,
        salesOrders: yeniSalesOrders,
        stockReservations: yeniStockReservations,
        customers,
        depoIslemleri,
        depoAyar: depoAyarNext,
      }
      return {
        ...dOut,
        gorevler: vadeGorevleriyleBirlestir(dOut, ekTeklifTakip),
      }
    })
    return sonuc
  }, [])

  const updateSatis = useCallback((id: string, patch: Partial<Satis>) => {
    setData((d) => {
      let musteriId: string | null = null
      const satislar = d.satislar.map((s) => {
        if (s.id !== id) return s
        musteriId = s.musteriId
        const { kalemler, ...scalar } = patch
        const merged: Satis = {
          ...s,
          ...scalar,
          ...(kalemler !== undefined ? { kalemler } : {}),
        }
        return {
          ...merged,
          odemeDurumu: odemeDurumuHesapla(merged),
        }
      })
      const guncelSatis = satislar.find((s) => s.id === id)
      let mergedOrder: SalesOrder | undefined
      const salesOrders =
        guncelSatis &&
        d.salesOrders.some((o) => o.legacySatisId === id)
          ? d.salesOrders.map((o) => {
              if (o.legacySatisId !== id) return o
              mergedOrder = syncSalesOrderShadowFromSatis(o, guncelSatis)
              return mergedOrder
            })
          : d.salesOrders
      const nowIso = new Date().toISOString()
      const stockReservations = mergedOrder
        ? syncStockReservationsForSalesOrder(
            d.stockReservations,
            mergedOrder,
            nowIso,
            newId,
          )
        : d.stockReservations
      const customers = musteriId
        ? musteriFinansOzetGuncelle({ ...d, satislar }, musteriId)
        : d.customers
      const dOut = {
        ...d,
        satislar,
        salesOrders,
        stockReservations,
        customers,
      }
      return {
        ...dOut,
        gorevler: vadeGorevleriyleBirlestir(dOut, []),
      }
    })
  }, [])

  const tahsilatEkle = useCallback(
    (input: {
      musteriId: string
      satisId: string | null
      tutar: number
      kanal: TahsilatKanali
      aciklama: string
      temsilciAdi: string
    }) => {
      let created: TahsilatFisi | null = null
      setData((d) => {
        const tutar = Math.round(input.tutar * 100) / 100
        if (tutar <= 0) return d
        const { fisNo, makbuzNo, ayar: finansAyarNext } = sonrakiTahsilatNo(
          d.finansAyar,
        )
        const now = new Date().toISOString()
        const needFinans = tutar > finansAyarNext.tahsilatOnayEsigi
        const onayDurumu = needFinans
          ? 'finans_onayi_bekliyor'
          : 'onaylandi'
        const tid = newId()
        const origin =
          typeof globalThis.location !== 'undefined'
            ? globalThis.location.origin
            : ''
        const row: TahsilatFisi = {
          id: tid,
          fisNo,
          makbuzNo,
          createdAt: now,
          musteriId: input.musteriId,
          satisId: input.satisId,
          tutar,
          kanal: input.kanal,
          aciklama: input.aciklama.trim(),
          temsilciAdi: input.temsilciAdi.trim(),
          onayDurumu,
          yonlendirmeUrl: `${origin}/odemeler/${tid}`,
          odemeLinkiKullanildi: false,
        }
        let satislar = d.satislar
        if (onayDurumu === 'onaylandi' && input.satisId) {
          satislar = satislar.map((s) =>
            s.id === input.satisId ? tahsilatMahsusUygula(s, tutar) : s,
          )
        }
        const tahsilatlar = [...d.tahsilatlar, row]
        let customers = d.customers
        if (onayDurumu === 'onaylandi') {
          customers = customers.map((m) =>
            m.id !== input.musteriId
              ? m
              : {
                  ...m,
                  updatedAt: now,
                  hareketler: [
                    {
                      id: newId(),
                      tarih: now,
                      tur: 'tahsilat' as const,
                      baslik: `Tahsilat ${fisNo}`,
                      aciklama: `${tutar.toLocaleString('tr-TR')} ₺ · ${TAHSILAT_KANAL_LABEL[input.kanal]}`,
                    },
                    ...m.hareketler,
                  ],
                },
          )
        }
        customers = musteriFinansOzetGuncelle(
          {
            ...d,
            satislar,
            tahsilatlar,
            customers,
            finansAyar: finansAyarNext,
          },
          input.musteriId,
          onayDurumu === 'onaylandi' ? now : undefined,
        )
        created = row
        let paymentAllocations = d.paymentAllocations
        if (input.satisId) {
          const so = d.salesOrders.find((o) => o.legacySatisId === input.satisId)
          if (so) {
            const alloc: PaymentAllocation = {
              id: newId(),
              tahsilatId: row.id,
              salesOrderId: so.id,
              legacySatisId: input.satisId,
              allocatedAmount: tutar,
              createdAt: now,
              note: '',
              source: 'legacy_auto',
            }
            paymentAllocations = [...d.paymentAllocations, alloc]
          }
        }
        const dOut = {
          ...d,
          finansAyar: finansAyarNext,
          satislar,
          tahsilatlar,
          paymentAllocations,
          customers,
        }
        return {
          ...dOut,
          gorevler: vadeGorevleriyleBirlestir(dOut, []),
        }
      })
      return created
    },
    [],
  )

  const finansTahsilatOnayla = useCallback((tahsilatId: string) => {
    setData((d) => {
      const t = d.tahsilatlar.find((x) => x.id === tahsilatId)
      if (!t || t.onayDurumu !== 'finans_onayi_bekliyor') return d
      let satislar = d.satislar
      if (t.satisId) {
        satislar = satislar.map((s) =>
          s.id === t.satisId ? tahsilatMahsusUygula(s, t.tutar) : s,
        )
      }
      const tahsilatlar = d.tahsilatlar.map((x) =>
        x.id === tahsilatId ? { ...x, onayDurumu: 'onaylandi' as const } : x,
      )
      const now = new Date().toISOString()
      let customers = d.customers.map((m) =>
        m.id !== t.musteriId
          ? m
          : {
              ...m,
              updatedAt: now,
              hareketler: [
                {
                  id: newId(),
                  tarih: now,
                  tur: 'tahsilat' as const,
                  baslik: `Tahsilat ${t.fisNo} (onay)`,
                  aciklama: `${t.tutar.toLocaleString('tr-TR')} ₺`,
                },
                ...m.hareketler,
              ],
            },
      )
      customers = musteriFinansOzetGuncelle(
        { ...d, satislar, tahsilatlar, customers },
        t.musteriId,
        now,
      )
      const dOut = { ...d, satislar, tahsilatlar, customers }
      return {
        ...dOut,
        gorevler: vadeGorevleriyleBirlestir(dOut, []),
      }
    })
  }, [])

  const finansTahsilatReddet = useCallback((tahsilatId: string) => {
    setData((d) => ({
      ...d,
      tahsilatlar: d.tahsilatlar.map((x) =>
        x.id === tahsilatId ? { ...x, onayDurumu: 'reddedildi' } : x,
      ),
    }))
  }, [])

  const tahsilatMakbuzYazdir = useCallback((tahsilatId: string) => {
    setData((d) => {
      const t = d.tahsilatlar.find((x) => x.id === tahsilatId)
      const m = t ? d.customers.find((c) => c.id === t.musteriId) : undefined
      if (t && m && t.onayDurumu === 'onaylandi') {
        requestAnimationFrame(() => makbuzYazdirPenceresi(t, m))
      }
      return d
    })
  }, [])

  const odemeLinkiKullanildiIsaretle = useCallback((tahsilatId: string) => {
    setData((d) => ({
      ...d,
      tahsilatlar: d.tahsilatlar.map((x) =>
        x.id === tahsilatId ? { ...x, odemeLinkiKullanildi: true } : x,
      ),
    }))
  }, [])

  const finansGenelAyarGuncelle = useCallback((a: Partial<FinansAyar>) => {
    setData((d) => ({
      ...d,
      finansAyar: { ...d.finansAyar, ...a },
    }))
  }, [])

  const belgeAyarGuncelle = useCallback((a: Partial<BelgeNumaraAyar>) => {
    setData((d) => ({
      ...d,
      belgeAyar: { ...d.belgeAyar, ...a },
    }))
  }, [])

  const satisiDepoyaGonder = useCallback((satisId: string): DepoIsEmri | null => {
    let olusan: DepoIsEmri | null = null
    setData((d) => {
      const satis = d.satislar.find((s) => s.id === satisId)
      if (!satis) return d
      const varMi = d.depoIslemleri.some(
        (x) =>
          x.satisId === satisId &&
          x.durum !== 'iptal' &&
          x.durum !== 'teslim_edildi',
      )
      if (varMi) return d
      const now = new Date().toISOString()
      const dDepo: CrmData = {
        ...d,
        depoIslemleri: d.depoIslemleri ?? [],
        depoAyar: d.depoAyar ?? varsayilanDepoAyar(),
      }
      const { emir, depoAyar } = depoIsEmriUret(dDepo, satis, now)
      olusan = emir
      const customers = d.customers.map((m) => {
        if (m.id !== satis.musteriId) return m
        return {
          ...m,
          updatedAt: now,
          hareketler: [
            {
              id: newId(),
              tarih: now,
              tur: 'teslimat' as const,
              baslik: `Depo: ${emir.depoFisNo}`,
              aciklama: `${satis.satisNo} manuel kuyruğa alındı.`,
            },
            ...m.hareketler,
          ],
        }
      })
      queueMicrotask(() => bildirDepoYeni(emir.depoFisNo))
      return {
        ...d,
        depoIslemleri: [...dDepo.depoIslemleri, emir],
        depoAyar,
        customers,
      }
    })
    return olusan
  }, [])

  const updateDepoIsEmri = useCallback((id: string, patch: Partial<DepoIsEmri>) => {
    setData((d) => {
      const depoAyarBas = d.depoAyar ?? varsayilanDepoAyar()
      let depoAyarOut = depoAyarBas
      const eski = d.depoIslemleri.find((x) => x.id === id)
      let teslimSonrasiEmir: DepoIsEmri | undefined
      const nowIso = new Date().toISOString()
      const depoIslemleri = d.depoIslemleri.map((x) => {
        if (x.id !== id) return x
        const now = nowIso
        const merged = { ...x, ...patch, updatedAt: now }
        if (
          patch.durum === 'teslim_edildi' &&
          eski &&
          eski.durum !== 'teslim_edildi'
        ) {
          let next = { ...merged }
          if (!next.teslimFisNo) {
            const { fisNo, ayar } = sonrakiTeslimFisNo(depoAyarOut)
            next.teslimFisNo = fisNo
            depoAyarOut = ayar
          }
          if (!next.teslimGerceklesmeTarihi) {
            next = { ...next, teslimGerceklesmeTarihi: now }
          }
          if (depoAyarOut.teslimSonrasiOtomatikBelge) {
            const satis = d.satislar.find((s) => s.id === next.satisId)
            const musteri = d.customers.find((c) => c.id === next.musteriId)
            if (satis && musteri) {
              const ub = (i: string | null) =>
                d.urunler.find((u) => u.id === (i ?? ''))
              queueMicrotask(() =>
                teslimBelgeYazdir(next, satis, musteri, ub),
              )
            }
          }
          teslimSonrasiEmir = next
          return next
        }
        return merged
      })
      let ekGorev: Gorev[] = []
      if (teslimSonrasiEmir) {
        const mg = memnuniyetGoreviOlustur(
          { ...d, depoIslemleri },
          teslimSonrasiEmir,
          newId,
          nowIso,
        )
        if (mg) ekGorev = [mg]
      }
      let deliveryNotes = d.deliveryNotes
      const teslimEmr = teslimSonrasiEmir
      if (
        teslimEmr &&
        (teslimEmr.teslimFisNo ?? '').trim() &&
        !deliveryNotes.some((n) => n.depoIsEmriId === teslimEmr.id)
      ) {
        const satisT = d.satislar.find((s) => s.id === teslimEmr.satisId)
        const so = d.salesOrders.find(
          (o) => o.legacySatisId === teslimEmr.satisId,
        )
        const note = buildDeliveryNoteOnTeslimFisi(
          teslimEmr,
          satisT,
          so?.id ?? '',
          nowIso,
          newId,
        )
        if (note) {
          deliveryNotes = [...d.deliveryNotes, note]
        }
      }
      let stockReservations = d.stockReservations
      if (teslimEmr) {
        const ilgiliNotlar = deliveryNotes.filter(
          (n) =>
            n.depoIsEmriId === teslimEmr.id ||
            n.legacySatisId === teslimEmr.satisId,
        )
        if (ilgiliNotlar.length > 0) {
          const hedefSalesOrderIdler = new Set(
            ilgiliNotlar
              .map((n) => (n.salesOrderId ?? '').trim())
              .filter((x) => x.length > 0),
          )
          if (hedefSalesOrderIdler.size === 0) {
            for (const so of d.salesOrders) {
              if (so.legacySatisId === teslimEmr.satisId) {
                hedefSalesOrderIdler.add(so.id)
              }
            }
          }
          if (hedefSalesOrderIdler.size > 0) {
            stockReservations = d.stockReservations.map((r) =>
              r.durum === 'aktif' && hedefSalesOrderIdler.has(r.salesOrderId)
                ? { ...r, durum: 'tuketildi' as const }
                : r,
            )
          }
        }
      }
      let urunler = d.urunler
      if (teslimEmr) {
        const noteForStock = deliveryNotes.find(
          (n) =>
            n.depoIsEmriId === teslimEmr.id ||
            n.legacySatisId === teslimEmr.satisId,
        )
        const satisForStock = d.satislar.find((s) => s.id === teslimEmr.satisId)
        if (noteForStock && satisForStock) {
          const marker = `Teslim fişi stok çıkışı: ${noteForStock.deliveryNo}`
          const miktarByUrun = new Map<string, number>()
          for (const k of satisForStock.kalemler) {
            const miktar = Number(k.miktar)
            if (!k.urunId || !Number.isFinite(miktar) || miktar <= 0) continue
            miktarByUrun.set(k.urunId, (miktarByUrun.get(k.urunId) ?? 0) + miktar)
          }
          let dStok = { ...d, urunler }
          for (const [urunId, miktar] of miktarByUrun.entries()) {
            const u = dStok.urunler.find((x) => x.id === urunId)
            if (!u) continue
            const zatenVar = (u.kartGecmisi ?? []).some(
              (h) => h.tur === 'cikis' && h.aciklama === marker,
            )
            if (zatenVar) continue
            dStok = urunStokIslemData(
              dStok,
              urunId,
              {
                tur: 'cikis',
                miktar,
                depoKodu: teslimEmr.depoFisNo,
                aciklama: marker,
              },
              newId,
              nowIso,
            )
          }
          urunler = dStok.urunler
        }
      }
      const dOut = {
        ...d,
        depoIslemleri,
        depoAyar: depoAyarOut,
        deliveryNotes,
        stockReservations,
        urunler,
      }
      return {
        ...dOut,
        gorevler: vadeGorevleriyleBirlestir(dOut, ekGorev),
      }
    })
  }, [])

  const depoAyarGuncelle = useCallback((a: Partial<DepoAyar>) => {
    setData((d) => ({
      ...d,
      depoAyar: { ...(d.depoAyar ?? varsayilanDepoAyar()), ...a },
    }))
  }, [])

  const depoYeniBildirimleriTemizle = useCallback(() => {
    setData((d) => ({
      ...d,
      depoIslemleri: d.depoIslemleri.map((x) => ({ ...x, yeniBildirim: false })),
    }))
  }, [])

  const addSatisHedefi = useCallback((p: Omit<SatisHedefi, 'id'>) => {
    const h: SatisHedefi = { ...p, id: newId() }
    setData((d) => ({
      ...d,
      satisHedefleri: [...d.satisHedefleri, h],
    }))
    return h
  }, [])

  const updateSatisHedefi = useCallback(
    (id: string, p: Partial<SatisHedefi>) => {
      setData((d) => ({
        ...d,
        satisHedefleri: d.satisHedefleri.map((h) =>
          h.id === id ? { ...h, ...p } : h,
        ),
      }))
    },
    [],
  )

  const deleteSatisHedefi = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      satisHedefleri: d.satisHedefleri.filter((h) => h.id !== id),
    }))
  }, [])

  const value = useMemo<CrmContextValue>(
    () => ({
      data,
      companies: data.companies,
      customers: data.customers,
      contacts: data.contacts,
      deals: data.deals,
      urunler: data.urunler,
      fiyatTipleri: data.fiyatTipleri ?? [],
      kategoriFiyatlari: data.kategoriFiyatlari ?? [],
      tipFiyatlari: data.tipFiyatlari,
      teklifSablonlari: data.teklifSablonlari,
      teklifler: data.teklifler,
      satislar: data.satislar,
      salesOrders: data.salesOrders ?? [],
      stockReservations: data.stockReservations ?? [],
      deliveryNotes: data.deliveryNotes ?? [],
      paymentAllocations: data.paymentAllocations ?? [],
      satisHedefleri: data.satisHedefleri,
      tahsilatlar: data.tahsilatlar,
      finansAyar: data.finansAyar,
      depoIslemleri: data.depoIslemleri ?? [],
      depoAyar: data.depoAyar ?? varsayilanDepoAyar(),
      belgeAyar: data.belgeAyar,
      customerById,
      urunById,
      urunKodaGore,
      urunKodaVeyaBarkodaGore,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      musteriHareketEkle,
      musteriHareketSil,
      musteriOzetGuncelle,
      addCompany,
      updateCompany,
      deleteCompany,
      addContact,
      updateContact,
      deleteContact,
      addDeal,
      updateDeal,
      deleteDeal,
      setDealStage,
      companyById,
      contactById,
      addUrun,
      updateUrun,
      deleteUrun,
      urunStokIslem,
      topluListeFiyatYuzde,
      topluTipFiyatYuzde,
      addFiyatTipi,
      updateFiyatTipi,
      deleteFiyatTipi,
      addKategoriFiyat,
      updateKategoriFiyat,
      deleteKategoriFiyat,
      addTipFiyat,
      updateTipFiyat,
      deleteTipFiyat,
      addTeklifSablon,
      updateTeklifSablon,
      deleteTeklifSablon,
      yeniTeklif,
      updateTeklif,
      deleteTeklif,
      teklifRevizyonEkle,
      teklifOnayBaslat,
      teklifOnayAdimiIsle,
      tekliftenSatis,
      updateSatis,
      tahsilatEkle,
      finansTahsilatOnayla,
      finansTahsilatReddet,
      tahsilatMakbuzYazdir,
      odemeLinkiKullanildiIsaretle,
      belgeAyarGuncelle,
      finansGenelAyarGuncelle,
      satisiDepoyaGonder,
      updateDepoIsEmri,
      depoAyarGuncelle,
      depoYeniBildirimleriTemizle,
      addSatisHedefi,
      updateSatisHedefi,
      deleteSatisHedefi,
      gorevler: data.gorevler ?? [],
      gorevAyar: { ...varsayilanGorevAyar(), ...data.gorevAyar },
      addGorev,
      updateGorev,
      deleteGorev,
      gorevNotEkle,
      gorevAyarGuncelle,
      whatsappSablonlar: data.whatsappSablonlar ?? [],
      whatsappOtomasyon: {
        ...varsayilanWhatsappOtomasyon(),
        ...data.whatsappOtomasyon,
      },
      whatsappKuyruk: data.whatsappKuyruk ?? [],
      whatsappOtomasyonGuncelle,
      addWhatsappSablon,
      updateWhatsappSablon,
      deleteWhatsappSablon,
      whatsappKuyrugaEkle,
      whatsappKuyrukDurumGuncelle,
    }),
    [
      data,
      customerById,
      urunById,
      urunKodaGore,
      urunKodaVeyaBarkodaGore,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      musteriHareketEkle,
      musteriHareketSil,
      musteriOzetGuncelle,
      addCompany,
      updateCompany,
      deleteCompany,
      addContact,
      updateContact,
      deleteContact,
      addDeal,
      updateDeal,
      deleteDeal,
      setDealStage,
      companyById,
      contactById,
      addUrun,
      updateUrun,
      deleteUrun,
      urunStokIslem,
      topluListeFiyatYuzde,
      topluTipFiyatYuzde,
      addFiyatTipi,
      updateFiyatTipi,
      deleteFiyatTipi,
      addKategoriFiyat,
      updateKategoriFiyat,
      deleteKategoriFiyat,
      addTipFiyat,
      updateTipFiyat,
      deleteTipFiyat,
      addTeklifSablon,
      updateTeklifSablon,
      deleteTeklifSablon,
      yeniTeklif,
      updateTeklif,
      deleteTeklif,
      teklifRevizyonEkle,
      teklifOnayBaslat,
      teklifOnayAdimiIsle,
      tekliftenSatis,
      updateSatis,
      tahsilatEkle,
      finansTahsilatOnayla,
      finansTahsilatReddet,
      tahsilatMakbuzYazdir,
      odemeLinkiKullanildiIsaretle,
      belgeAyarGuncelle,
      finansGenelAyarGuncelle,
      satisiDepoyaGonder,
      updateDepoIsEmri,
      depoAyarGuncelle,
      depoYeniBildirimleriTemizle,
      addSatisHedefi,
      updateSatisHedefi,
      deleteSatisHedefi,
      addGorev,
      updateGorev,
      deleteGorev,
      gorevNotEkle,
      gorevAyarGuncelle,
      whatsappOtomasyonGuncelle,
      addWhatsappSablon,
      updateWhatsappSablon,
      deleteWhatsappSablon,
      whatsappKuyrugaEkle,
      whatsappKuyrukDurumGuncelle,
    ],
  )

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext)
  if (!ctx)
    throw new Error('useCrm yalnızca CrmProvider bileşeninin içinde kullanılabilir')
  return ctx
}
