import type {
  KategoriFiyat,
  MusteriTipi,
  TipBazliFiyat,
  Urun,
} from '../types'

export type BirimFiyatKaynak = 'tip_listesi' | 'kategori' | 'liste'

export function urunBirimFiyat(
  urun: Urun,
  musteriTipi: MusteriTipi,
  tipFiyatlari: TipBazliFiyat[],
  kategoriFiyatlari?: KategoriFiyat[],
): { fiyat: number; kaynak: BirimFiyatKaynak } {
  const uygun = tipFiyatlari.filter(
    (t) => t.urunId === urun.id && t.musteriTipi === musteriTipi,
  )
  const kural =
    uygun.find((t) => t.fiyatTipiId == null || t.fiyatTipiId === '') ??
    uygun[0]
  if (kural) {
    return { fiyat: kural.birimFiyat, kaynak: 'tip_listesi' }
  }
  const grup = (urun.urunGrubu ?? '').trim()
  if (grup && kategoriFiyatlari?.length) {
    const kat = kategoriFiyatlari.find(
      (k) =>
        k.urunGrubu.trim() === grup &&
        k.musteriTipi === musteriTipi &&
        (k.fiyatTipiId == null || k.fiyatTipiId === ''),
    )
    if (kat) return { fiyat: kat.birimFiyat, kaynak: 'kategori' }
  }
  return { fiyat: urun.listeFiyati, kaynak: 'liste' }
}
