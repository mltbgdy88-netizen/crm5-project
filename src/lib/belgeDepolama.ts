import type { BelgeDurum, BelgeKaydi } from './belgeTipleri'

const KEY = 'crm5-belge-v1'
const LOG_KEY = 'crm5-belge-kayit-v1'
const MAX = 120

export const BELGE_GUNCELLENDI = 'belge-guncellendi'

export function belgeVarsayilan(): BelgeDurum {
  return {
    firmaLogoluCikti: true,
    numaraSerisi: 'CRM',
    numaraBaslangic: 1001,
    musteriBazliTercihAcik: true,
    topluCiktiAcik: true,
    arsivlemeAcik: true,
    epostaIletimAcik: true,
    whatsappIletimAcik: true,
    faturaBaglantiNotu:
      'Fatura çıktıları ERP/fatura sağlayıcı bağlantıları ile eşlenir. Demo ortamında bağlantı notu tutulur.',
    sablonlar: [
      { id: 's-1', ad: 'Standart teklif PDF', belgeTipi: 'pdf', aktif: true },
      { id: 's-2', ad: 'Teslim fişi A5', belgeTipi: 'fis', aktif: true },
      { id: 's-3', ad: 'Tahsilat makbuzu', belgeTipi: 'makbuz', aktif: true },
    ],
  }
}

export function belgeOku(): BelgeDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return belgeVarsayilan()
    const p = JSON.parse(raw) as Partial<BelgeDurum>
    const b = belgeVarsayilan()
    return {
      ...b,
      ...p,
      sablonlar: Array.isArray(p.sablonlar) ? p.sablonlar : b.sablonlar,
    }
  } catch {
    return belgeVarsayilan()
  }
}

export function belgeYaz(v: BelgeDurum): void {
  localStorage.setItem(KEY, JSON.stringify(v))
  window.dispatchEvent(new Event(BELGE_GUNCELLENDI))
}

export function belgeKayitlariOku(): BelgeKaydi[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const a = JSON.parse(raw) as unknown
    return Array.isArray(a) ? (a as BelgeKaydi[]) : []
  } catch {
    return []
  }
}

export function belgeKaydiEkle(k: Omit<BelgeKaydi, 'id' | 'tarih'>): BelgeKaydi {
  const kayit: BelgeKaydi = {
    ...k,
    id: `b-${crypto.randomUUID().slice(0, 8)}`,
    tarih: new Date().toISOString(),
  }
  const birlesik = [kayit, ...belgeKayitlariOku()].slice(0, MAX)
  localStorage.setItem(LOG_KEY, JSON.stringify(birlesik))
  window.dispatchEvent(new Event(BELGE_GUNCELLENDI))
  return kayit
}

export function belgeKayitTemizle(): void {
  localStorage.removeItem(LOG_KEY)
  window.dispatchEvent(new Event(BELGE_GUNCELLENDI))
}
