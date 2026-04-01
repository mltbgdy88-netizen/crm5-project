import type { AcikRizaKaydi, KvkkDurum } from './kvkkTipleri'

const KEY = 'crm5-kvkk-v1'
const LOG_KEY = 'crm5-kvkk-mini-log-v1'
const MAX_LOG = 80

export const KVKK_GUNCELLENDI = 'kvkk-guncellendi'

export type KvkkMiniLog = {
  t: string
  olay: string
  detay: string
}

export function kvkkVarsayilan(): KvkkDurum {
  return {
    veriSaklamaOzeti:
      'Kişisel veriler iş amaçlı süre boyunca saklanır; amaç sona erince silinir veya anonimleştirilir.',
    saklamaSuresiYil: 10,
    veriSilmePolitikasi:
      'Talep halinde veya saklama süresi dolunca kayıtlar silinir; yasal zorunlu arşivler hariç. Silinen kayıtlar denetim günlüğünde tutulur (üretim).',
    veriAktarimYonetimi:
      'Üçüncü taraflara aktarım yalnızca sözleşme ve açık rıza kapsamında; alt işleyen listesi güncel tutulur.',
    yurtDisiAktarimPlani:
      'AB dışı aktarımda KVKK m.9 uygunluğu; standart sözleşme maddeleri veya yeterlilik kararı. Demo: politika metni burada saklanır.',
    aktarimIcinAcikRizaZorunlu: true,
    rizaKayitlari: [
      {
        id: 'r-demo-1',
        konu: 'Pazarlama iletişimi',
        tarih: new Date().toISOString().slice(0, 10),
        kanal: 'Web formu',
        durum: 'aktif',
      },
    ],
    maskelemeEtkin: true,
    hassasAlanKontrolu: true,
    disaAktarDenetimKaydi: true,
    softDeleteIzlenebilir: true,
    yetkiBazliErisimNotu:
      'Veri görünürlüğü rol ve şube kapsamına göre filtrelenir; Kurumsal yönetimdeki matris ile uyumludur.',
    tenantVeriAyrimiNotu:
      'Kiracı bazında mantıksal ayrım; üst planda ayrı şema veya veritabanı (SaaS modeli).',
    apiGuvenlikOzeti:
      'HTTPS zorunlu; API anahtarları güvenli kasada; OAuth2 / kısa ömürlü token; hız sınırı ve IP allow list (üretim).',
    yedekGorunurlukNotu:
      'Yedekleme sıklığı ve saklama süresi operasyon politikasına göre; detay için SaaS & kurulum sayfası.',
  }
}

export function kvkkOku(): KvkkDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return kvkkVarsayilan()
    const p = JSON.parse(raw) as Partial<KvkkDurum>
    const b = kvkkVarsayilan()
    return {
      ...b,
      ...p,
      rizaKayitlari: Array.isArray(p.rizaKayitlari)
        ? p.rizaKayitlari
        : b.rizaKayitlari,
      saklamaSuresiYil:
        typeof p.saklamaSuresiYil === 'number' && p.saklamaSuresiYil >= 0
          ? p.saklamaSuresiYil
          : b.saklamaSuresiYil,
    }
  } catch {
    return kvkkVarsayilan()
  }
}

export function kvkkYaz(d: KvkkDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(KVKK_GUNCELLENDI))
}

export function kvkkMiniLogOku(): KvkkMiniLog[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const a = JSON.parse(raw) as unknown
    return Array.isArray(a) ? (a as KvkkMiniLog[]) : []
  } catch {
    return []
  }
}

export function kvkkMiniLogEkle(olay: string, detay: string): void {
  const onceki = kvkkMiniLogOku()
  const satir: KvkkMiniLog = {
    t: new Date().toISOString(),
    olay,
    detay,
  }
  const birlesik = [satir, ...onceki].slice(0, MAX_LOG)
  localStorage.setItem(LOG_KEY, JSON.stringify(birlesik))
  window.dispatchEvent(new Event(KVKK_GUNCELLENDI))
}

export function kvkkMiniLogTemizle(): void {
  localStorage.removeItem(LOG_KEY)
  window.dispatchEvent(new Event(KVKK_GUNCELLENDI))
}

export function kvkkOrnekRizaEkle(): AcikRizaKaydi {
  return {
    id: `r-${crypto.randomUUID().slice(0, 8)}`,
    konu: 'Yeni rıza kaydı (örnek)',
    tarih: new Date().toISOString().slice(0, 10),
    kanal: 'Manuel',
    durum: 'aktif',
  }
}
