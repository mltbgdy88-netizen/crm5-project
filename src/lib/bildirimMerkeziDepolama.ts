/**
 * Uygulama içi bildirim merkezi — salt oturum (sessionStorage), CRM veri modeline yazılmaz.
 */

const KEY = 'crm5-bildirim-merkezi-v1'
const MAX_KAYIT = 40

export const BILDIRIM_MERKEZI_GUNCELLENDI = 'crm5-bildirim-merkezi-guncellendi'

export type BildirimKaynak = 'onay' | 'depo' | 'whatsapp' | 'gorev' | 'sistem'

export type BildirimMerkeziSatir = {
  id: string
  at: string
  kaynak: BildirimKaynak
  baslik: string
  detay?: string
  href?: string
}

function yayinla(): void {
  window.dispatchEvent(new Event(BILDIRIM_MERKEZI_GUNCELLENDI))
}

export function bildirimMerkeziOku(): BildirimMerkeziSatir[] {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return []
    const p = JSON.parse(raw) as unknown
    if (!Array.isArray(p)) return []
    return p
      .filter(
        (x): x is BildirimMerkeziSatir =>
          x &&
          typeof x === 'object' &&
          typeof (x as BildirimMerkeziSatir).id === 'string' &&
          typeof (x as BildirimMerkeziSatir).baslik === 'string',
      )
      .slice(0, MAX_KAYIT)
  } catch {
    return []
  }
}

export function bildirimMerkeziEkle(
  satir: Omit<BildirimMerkeziSatir, 'id' | 'at'>,
): void {
  const at = new Date().toISOString()
  const id = `${at}-${crypto.randomUUID().slice(0, 8)}`
  const yeni: BildirimMerkeziSatir = { ...satir, id, at }
  const mevcut = bildirimMerkeziOku()
  const out = [yeni, ...mevcut].slice(0, MAX_KAYIT)
  try {
    sessionStorage.setItem(KEY, JSON.stringify(out))
  } catch {
    /* kotası / gizli mod */
  }
  yayinla()
}

export function bildirimMerkeziTemizle(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* */
  }
  yayinla()
}
