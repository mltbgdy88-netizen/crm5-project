import type { Gorev, GorevDurum } from '../types'

/** Görevler sayfası `location.state` — atanan filtresi ön dolumu */
export const GOREV_FILTRE_ATANAN_STATE_KEY = 'gorevFiltreAtanan' as const

const ONCELIK_SIRA: Record<Gorev['oncelik'], number> = {
  acil: 0,
  yuksek: 1,
  normal: 2,
  dusuk: 3,
}

export function gunBaslangicUtc(isoVeyaGun: string | Date): number {
  const d =
    typeof isoVeyaGun === 'string'
      ? new Date(isoVeyaGun.includes('T') ? isoVeyaGun : `${isoVeyaGun}T12:00:00`)
      : new Date(isoVeyaGun)
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
}

export function bugunUtc(): number {
  return gunBaslangicUtc(new Date())
}

export function isoSadeceGun(iso: string): string {
  if (!iso) return ''
  const s = iso.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : new Date(iso).toISOString().slice(0, 10)
}

export function gorevAcik(g: Gorev): boolean {
  return g.durum !== 'tamamlandi' && g.durum !== 'iptal'
}

/** Bugün son tarih veya hatırlatması olan açık görevler */
export function bugunYapilacaklar(gorevler: Gorev[]): Gorev[] {
  const b = bugunUtc()
  return gorevler
    .filter((g) => {
      if (!gorevAcik(g)) return false
      const st = gunBaslangicUtc(g.sonTarih || g.createdAt)
      const ht = g.hatirlatmaTarihi
        ? gunBaslangicUtc(g.hatirlatmaTarihi)
        : null
      if (st === b) return true
      if (ht !== null && ht === b) return true
      return st < b
    })
    .sort((a, b) => {
      const o = ONCELIK_SIRA[a.oncelik] - ONCELIK_SIRA[b.oncelik]
      if (o !== 0) return o
      return a.sonTarih.localeCompare(b.sonTarih)
    })
}

export function gorevTamamlanmaOrani(gorevler: Gorev[]): number {
  if (gorevler.length === 0) return 1
  const b =
    gorevler.filter((g) => g.durum === 'tamamlandi').length / gorevler.length
  return Math.round(b * 100) / 100
}

/** `atananKisi` ile org’daki aktif kullanıcı adı (Türkçe büyük/küçük duyarsız) */
export function gorevAtananAktifKullaniciylaEslesir(
  g: Gorev,
  aktifKullaniciAdi: string | null | undefined,
): boolean {
  const a = aktifKullaniciAdi?.trim()
  if (!a) return false
  const t = g.atananKisi.trim()
  if (!t) return false
  return t.toLocaleLowerCase('tr') === a.toLocaleLowerCase('tr')
}

export function kullaniciBekleyenSayisi(
  gorevler: Gorev[],
  atananKisi: string,
): number {
  const a = atananKisi.trim()
  if (!a) return gorevler.filter(gorevAcik).length
  return gorevler.filter((g) => gorevAcik(g) && g.atananKisi.trim() === a)
    .length
}

export function gorevDurumSirasi(d: GorevDurum): number {
  switch (d) {
    case 'bekliyor':
      return 0
    case 'devam':
      return 1
    case 'tamamlandi':
      return 2
    case 'iptal':
      return 3
    default:
      return 0
  }
}
