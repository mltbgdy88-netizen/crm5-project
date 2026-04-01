import type { Musteri, Satis, SatisOdemeDurumu, TahsilatFisi } from '../types'

export function odemeDurumuHesapla(s: Pick<Satis, 'odenenTutar' | 'genelToplam'>): SatisOdemeDurumu {
  const kalan = s.genelToplam - s.odenenTutar
  if (s.odenenTutar <= 0) return 'bekliyor'
  if (kalan <= 0.01) return 'tamam'
  return 'kismi'
}

export function tahsilatMahsusUygula(s: Satis, tutar: number): Satis {
  const kalan = Math.max(0, s.genelToplam - s.odenenTutar)
  const yatir = Math.min(Math.max(0, tutar), kalan)
  const odenenTutar =
    Math.round((s.odenenTutar + yatir) * 100) / 100
  return {
    ...s,
    odenenTutar,
    odemeDurumu: odemeDurumuHesapla({
      odenenTutar,
      genelToplam: s.genelToplam,
    }),
  }
}

export function musteriToplamSatis(
  satislar: Satis[],
  musteriId: string,
): number {
  return satislar
    .filter((x) => x.musteriId === musteriId)
    .reduce((t, x) => t + x.genelToplam, 0)
}

export function musteriToplamTahsilat(
  tahsilatlar: TahsilatFisi[],
  musteriId: string,
): number {
  return tahsilatlar
    .filter(
      (x) => x.musteriId === musteriId && x.onayDurumu === 'onaylandi',
    )
    .reduce((t, x) => t + x.tutar, 0)
}

export function musteriAcikBakiye(
  satislar: Satis[],
  tahsilatlar: TahsilatFisi[],
  musteriId: string,
): number {
  const borc = musteriToplamSatis(satislar, musteriId)
  const odenen = musteriToplamTahsilat(tahsilatlar, musteriId)
  return Math.max(0, Math.round((borc - odenen) * 100) / 100)
}

export function tarihGunBasi(iso: string): number {
  const d = new Date(iso)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Yerel takvimde gün başı (tahsilat filtreleri için). */
export function gunBasiZamanDamgasi(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Onaylı tahsilatlar — yerel bugün. */
export function onayliTahsilatBugun(
  tahsilatlar: TahsilatFisi[],
  simdi = new Date(),
): TahsilatFisi[] {
  const bugun = gunBasiZamanDamgasi(simdi.getTime())
  return tahsilatlar.filter(
    (t) =>
      t.onayDurumu === 'onaylandi' &&
      gunBasiZamanDamgasi(new Date(t.createdAt).getTime()) === bugun,
  )
}

/** Onaylı tahsilatlar — son 7 gün (bugün dahil). */
export function onayliTahsilatSon7Gun(
  tahsilatlar: TahsilatFisi[],
  simdi = new Date(),
): TahsilatFisi[] {
  const bugun = gunBasiZamanDamgasi(simdi.getTime())
  const haftaBas = bugun - 6 * 86400000
  return tahsilatlar.filter(
    (t) =>
      t.onayDurumu === 'onaylandi' &&
      new Date(t.createdAt).getTime() >= haftaBas,
  )
}

export function vadesiGecmisMi(s: Satis, simdi = new Date()): boolean {
  const vade = new Date(s.vadeTarihi).getTime()
  const odeme = odemeDurumuHesapla(s)
  return vade < simdi.setHours(0, 0, 0, 0) && odeme !== 'tamam'
}

export function vadeYaklasiyorMu(
  s: Satis,
  gun: number,
  simdi = new Date(),
): boolean {
  const vade = new Date(s.vadeTarihi)
  const sinir = new Date(simdi)
  sinir.setDate(sinir.getDate() + gun)
  const odeme = odemeDurumuHesapla(s)
  if (odeme === 'tamam') return false
  return vade <= sinir && vade >= simdi
}

export function cariLimitAsildiMi(m: Musteri, acikBakiye: number): boolean {
  if (m.cariRiskLimiti <= 0) return false
  return acikBakiye > m.cariRiskLimiti
}

export function gunSonuUTC(d: Date): string {
  const x = new Date(d)
  x.setUTCHours(23, 59, 59, 999)
  return x.toISOString()
}
