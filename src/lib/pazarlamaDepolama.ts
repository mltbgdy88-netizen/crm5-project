import type { KampanyaKaydi, PazarlamaDurum } from './pazarlamaTipleri'

const KEY = 'crm5-pazarlama-v1'
const LOG_KEY = 'crm5-pazarlama-log-v1'

export const PAZARLAMA_GUNCELLENDI = 'pazarlama-guncellendi'

export type PazarlamaLog = {
  t: string
  olay: string
  detay: string
}

export function pazarlamaVarsayilan(): PazarlamaDurum {
  return {
    topluWhatsappKampanyaAcik: true,
    otomatikMemnuniyetMesajiAcik: true,
    caprazSatisOneriAcik: true,
    ustPaketSatisOneriAcik: true,
    terkTeklifTakipAcik: true,
    geriKazanimAkisiAcik: true,
    referansIstemeAkisiAcik: true,
    satisSonrasiBakimHatirlatmaAcik: true,
    sezonlukKampanyaNotu:
      'Q2: yaz kampanyası, Q4: yıl sonu tekrar satış odaklı teklif zinciri.',
    memnuniyetAnketLinki: 'https://docs.example.com/crm5/anket/memnuniyet',
    kampanyalar: [
      {
        id: 'k-1',
        ad: 'Uyuyan müşteri geri dönüş',
        kanal: 'whatsapp',
        hedefSegment: '90+ gün inaktif',
        durum: 'planli',
        not: 'Kısa teklif + dönüş kuponu',
      },
      {
        id: 'k-2',
        ad: 'Çapraz satış mini paket',
        kanal: 'karma',
        hedefSegment: 'Son 60 gün satın alanlar',
        durum: 'taslak',
        not: 'Ürün eşleşme önerisi',
      },
    ],
    sadakatSegmentNotu: {
      bronze: 'Yeni müşteri, onboarding ve ilk satın alma teşviki',
      silver: 'Düzenli müşteri, çapraz satış odaklı kampanya',
      gold: 'Yüksek değer müşteri, sadakat avantajları',
      platinum: 'Stratejik hesap, premium teklif ve referans akışı',
    },
  }
}

export function pazarlamaOku(): PazarlamaDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return pazarlamaVarsayilan()
    const p = JSON.parse(raw) as Partial<PazarlamaDurum>
    const b = pazarlamaVarsayilan()
    return {
      ...b,
      ...p,
      kampanyalar: Array.isArray(p.kampanyalar) ? p.kampanyalar : b.kampanyalar,
      sadakatSegmentNotu: { ...b.sadakatSegmentNotu, ...p.sadakatSegmentNotu },
    }
  } catch {
    return pazarlamaVarsayilan()
  }
}

export function pazarlamaYaz(v: PazarlamaDurum): void {
  localStorage.setItem(KEY, JSON.stringify(v))
  window.dispatchEvent(new Event(PAZARLAMA_GUNCELLENDI))
}

export function pazarlamaLogOku(): PazarlamaLog[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const a = JSON.parse(raw) as unknown
    return Array.isArray(a) ? (a as PazarlamaLog[]) : []
  } catch {
    return []
  }
}

export function pazarlamaLogEkle(olay: string, detay: string): void {
  const satir: PazarlamaLog = { t: new Date().toISOString(), olay, detay }
  localStorage.setItem(LOG_KEY, JSON.stringify([satir, ...pazarlamaLogOku()].slice(0, 100)))
  window.dispatchEvent(new Event(PAZARLAMA_GUNCELLENDI))
}

export function kampanyaEkle(k: Omit<KampanyaKaydi, 'id'>): KampanyaKaydi {
  return {
    ...k,
    id: `k-${crypto.randomUUID().slice(0, 8)}`,
  }
}
