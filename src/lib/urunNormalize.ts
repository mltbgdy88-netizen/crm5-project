import type {
  DepoStokSatir,
  FiyatTipi,
  KategoriFiyat,
  MusteriTipi,
  TipBazliFiyat,
  Urun,
  UrunHareket,
  UrunHareketTur,
  UrunVaryant,
} from '../types'

const MUSTERI_TIPLERI: MusteriTipi[] = [
  'bireysel',
  'kurumsal',
  'bayi',
  'toptan',
  'diger',
]

function isMusteriTipi(x: unknown): x is MusteriTipi {
  return typeof x === 'string' && MUSTERI_TIPLERI.includes(x as MusteriTipi)
}

const HAREKET_TURLER: UrunHareketTur[] = [
  'giris',
  'cikis',
  'duzeltme',
  'transfer',
  'fiyat',
  'not',
]

function safeTur(x: unknown): UrunHareketTur {
  return typeof x === 'string' && HAREKET_TURLER.includes(x as UrunHareketTur)
    ? (x as UrunHareketTur)
    : 'not'
}

export function varsayilanFiyatTipleri(): FiyatTipi[] {
  return [{ id: 'ft-genel', ad: 'Genel', sira: 0 }]
}

export function normalizeFiyatTipi(x: unknown, i: number): FiyatTipi | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o) return null
  const id =
    typeof o.id === 'string' && o.id
      ? o.id
      : `ft-${i}-${String(o.ad ?? 'x')}`
  return {
    id,
    ad: String(o.ad ?? 'Liste'),
    sira: Number(o.sira) || 0,
  }
}

export function normalizeKategoriFiyat(
  x: unknown,
  i: number,
): KategoriFiyat | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o) return null
  const musteriTipi = o.musteriTipi
  if (!isMusteriTipi(musteriTipi)) return null
  const id =
    typeof o.id === 'string' && o.id
      ? o.id
      : `kf-${i}-${String(o.urunGrubu ?? '')}`
  return {
    id,
    urunGrubu: String(o.urunGrubu ?? '').trim(),
    musteriTipi,
    birimFiyat: Number(o.birimFiyat) || 0,
    fiyatTipiId:
      typeof o.fiyatTipiId === 'string' && o.fiyatTipiId
        ? o.fiyatTipiId
        : null,
  }
}

export function normalizeTipBazliFiyat(x: unknown): TipBazliFiyat | null {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!o || typeof o.id !== 'string' || !o.id) return null
  const musteriTipi = o.musteriTipi
  if (!isMusteriTipi(musteriTipi)) return null
  if (typeof o.urunId !== 'string' || !o.urunId) return null
  return {
    id: o.id,
    urunId: o.urunId,
    musteriTipi,
    birimFiyat: Number(o.birimFiyat) || 0,
    ozelListe: Boolean(o.ozelListe),
    fiyatTipiId:
      typeof o.fiyatTipiId === 'string' && o.fiyatTipiId
        ? o.fiyatTipiId
        : null,
  }
}

export function normalizeUrun(x: unknown): Urun | null {
  const r = x && typeof x === 'object' ? (x as Record<string, unknown>) : null
  if (!r || typeof r.id !== 'string' || !r.id) return null
  const id = r.id
  const varyHam = Array.isArray(r.varyantlar) ? r.varyantlar : []
  const varyantlar: UrunVaryant[] = varyHam.map((v, i) => {
    const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {}
    const vid =
      typeof o.id === 'string' && o.id ? o.id : `${id}-varyant-${i}`
    return {
      id: vid,
      ad: String(o.ad ?? ''),
      kodEk: String(o.kodEk ?? ''),
      barkod: String(o.barkod ?? ''),
      stokMiktar: Number(o.stokMiktar) || 0,
      listeFiyatiFark: Number(o.listeFiyatiFark) || 0,
    }
  })

  const depoHam = Array.isArray(r.stokDepolar) ? r.stokDepolar : []
  const stokDepolar: DepoStokSatir[] = depoHam.map((d) => {
    const o = d && typeof d === 'object' ? (d as Record<string, unknown>) : {}
    return {
      depoKodu: String(o.depoKodu ?? ''),
      miktar: Number(o.miktar) || 0,
    }
  })

  const gecmisHam = Array.isArray(r.kartGecmisi) ? r.kartGecmisi : []
  const kartGecmisi: UrunHareket[] = []
  for (const h of gecmisHam) {
    const o = h && typeof h === 'object' ? (h as Record<string, unknown>) : null
    if (!o || typeof o.id !== 'string' || !o.id) continue
    const satir: UrunHareket = {
      depoKodu: String(o.depoKodu ?? ''),
      aciklama: String(o.aciklama ?? ''),
      id: o.id,
      at: typeof o.at === 'string' ? o.at : new Date().toISOString(),
      tur: safeTur(o.tur),
      miktar: Number(o.miktar) || 0,
    }
    if (typeof o.oncekiListeFiyat === 'number') {
      satir.oncekiListeFiyat = o.oncekiListeFiyat
    }
    if (typeof o.yeniListeFiyat === 'number') {
      satir.yeniListeFiyat = o.yeniListeFiyat
    }
    kartGecmisi.push(satir)
  }
  const kartTrimmed = kartGecmisi.slice(0, 100)

  const anaRaw = r.anaUrunId
  const anaUrunId =
    anaRaw === null || anaRaw === ''
      ? null
      : typeof anaRaw === 'string'
        ? anaRaw
        : null

  return {
    id,
    kod: String(r.kod ?? ''),
    ad: String(r.ad ?? ''),
    birim: String(r.birim ?? 'Adet'),
    listeFiyati: Number(r.listeFiyati) || 0,
    kdvOrani: Number(r.kdvOrani) || 0,
    sikKullanilan: Boolean(r.sikKullanilan),
    aktif: r.aktif === undefined ? true : Boolean(r.aktif),
    barkod: typeof r.barkod === 'string' ? r.barkod : '',
    rafKodu: typeof r.rafKodu === 'string' ? r.rafKodu : '',
    urunGrubu: typeof r.urunGrubu === 'string' ? r.urunGrubu : '',
    stokMiktar: Number(r.stokMiktar) || 0,
    kritikStok: Number(r.kritikStok) || 0,
    tedarikSuresiGun: Number(r.tedarikSuresiGun) || 0,
    anaUrunId,
    varyantlar,
    stokDepolar,
    kartGecmisi: kartTrimmed,
  }
}
