import { urunKartGecmisiKisalt } from '../../lib/urunYardim'
import type {
  CrmData,
  FiyatTipi,
  KategoriFiyat,
  TipBazliFiyat,
  Urun,
  UrunHareket,
} from '../../types'

export function addUrunData(
  d: CrmData,
  p: Omit<Urun, 'id'>,
  createId: () => string,
): { data: CrmData; urun: Urun } {
  const urun: Urun = { ...p, id: createId() }
  return { data: { ...d, urunler: [...d.urunler, urun] }, urun }
}

export function updateUrunData(
  d: CrmData,
  id: string,
  p: Partial<Urun>,
): CrmData {
  return {
    ...d,
    urunler: d.urunler.map((u) => (u.id === id ? { ...u, ...p } : u)),
  }
}

export function deleteUrunData(d: CrmData, id: string): CrmData {
  const silinecek = new Set<string>([id])
  for (const u of d.urunler) {
    if (u.anaUrunId === id) silinecek.add(u.id)
  }
  return {
    ...d,
    urunler: d.urunler.filter((u) => !silinecek.has(u.id)),
    tipFiyatlari: d.tipFiyatlari.filter((t) => !silinecek.has(t.urunId)),
  }
}

export function urunStokIslemData(
  d: CrmData,
  urunId: string,
  op: {
    tur: 'giris' | 'cikis'
    miktar: number
    depoKodu?: string
    aciklama?: string
  },
  createId: () => string,
  nowIso: string,
): CrmData {
  const mik = Math.abs(op.miktar)
  if (!mik) return d
  const u = d.urunler.find((x) => x.id === urunId)
  if (!u) return d
  const delta = op.tur === 'cikis' ? -mik : mik
  const yeniStok = Math.max(0, (u.stokMiktar || 0) + delta)
  const h: UrunHareket = {
    id: createId(),
    at: nowIso,
    tur: op.tur,
    miktar: mik,
    depoKodu: op.depoKodu ?? '',
    aciklama: op.aciklama ?? '',
  }
  return {
    ...d,
    urunler: d.urunler.map((x) =>
      x.id === urunId
        ? {
            ...x,
            stokMiktar: yeniStok,
            kartGecmisi: urunKartGecmisiKisalt(x.kartGecmisi ?? [], h),
          }
        : x,
    ),
  }
}

export function topluListeFiyatYuzdeData(
  d: CrmData,
  yuzde: number,
  urunIds: string[] | undefined,
  createId: () => string,
  nowIso: string,
): CrmData {
  const c = 1 + yuzde / 100
  const idSet = urunIds?.length ? new Set(urunIds) : null
  return {
    ...d,
    urunler: d.urunler.map((u) => {
      if (idSet && !idSet.has(u.id)) return u
      const eski = u.listeFiyati
      const yeni = Math.round(eski * c * 100) / 100
      if (yeni === eski) return u
      const h: UrunHareket = {
        id: createId(),
        at: nowIso,
        tur: 'fiyat',
        miktar: 0,
        depoKodu: '',
        aciklama: `Liste fiyatı toplu %${yuzde}`,
        oncekiListeFiyat: eski,
        yeniListeFiyat: yeni,
      }
      return {
        ...u,
        listeFiyati: yeni,
        kartGecmisi: urunKartGecmisiKisalt(u.kartGecmisi ?? [], h),
      }
    }),
  }
}

export function topluTipFiyatYuzdeData(
  d: CrmData,
  yuzde: number,
  urunIds?: string[],
): CrmData {
  const c = 1 + yuzde / 100
  const idSet = urunIds?.length ? new Set(urunIds) : null
  return {
    ...d,
    tipFiyatlari: d.tipFiyatlari.map((t) => {
      if (idSet && !idSet.has(t.urunId)) return t
      return {
        ...t,
        birimFiyat: Math.round(t.birimFiyat * c * 100) / 100,
      }
    }),
  }
}

export function addFiyatTipiData(
  d: CrmData,
  p: Omit<FiyatTipi, 'id'>,
  createId: () => string,
): { data: CrmData; fiyatTipi: FiyatTipi } {
  const fiyatTipi: FiyatTipi = { ...p, id: createId() }
  return {
    data: {
      ...d,
      fiyatTipleri: [...d.fiyatTipleri, fiyatTipi].sort((a, b) => a.sira - b.sira),
    },
    fiyatTipi,
  }
}

export function updateFiyatTipiData(
  d: CrmData,
  id: string,
  p: Partial<FiyatTipi>,
): CrmData {
  return {
    ...d,
    fiyatTipleri: d.fiyatTipleri
      .map((x) => (x.id === id ? { ...x, ...p } : x))
      .sort((a, b) => a.sira - b.sira),
  }
}

export function deleteFiyatTipiData(d: CrmData, id: string): CrmData {
  return {
    ...d,
    fiyatTipleri: d.fiyatTipleri.filter((x) => x.id !== id),
    tipFiyatlari: d.tipFiyatlari.map((t) =>
      t.fiyatTipiId === id ? { ...t, fiyatTipiId: null } : t,
    ),
    kategoriFiyatlari: d.kategoriFiyatlari.map((k) =>
      k.fiyatTipiId === id ? { ...k, fiyatTipiId: null } : k,
    ),
  }
}

export function addKategoriFiyatData(
  d: CrmData,
  p: Omit<KategoriFiyat, 'id'>,
  createId: () => string,
): { data: CrmData; kategoriFiyat: KategoriFiyat } {
  const kategoriFiyat: KategoriFiyat = { ...p, id: createId() }
  return {
    data: { ...d, kategoriFiyatlari: [...d.kategoriFiyatlari, kategoriFiyat] },
    kategoriFiyat,
  }
}

export function updateKategoriFiyatData(
  d: CrmData,
  id: string,
  p: Partial<KategoriFiyat>,
): CrmData {
  return {
    ...d,
    kategoriFiyatlari: d.kategoriFiyatlari.map((k) =>
      k.id === id ? { ...k, ...p } : k,
    ),
  }
}

export function deleteKategoriFiyatData(d: CrmData, id: string): CrmData {
  return {
    ...d,
    kategoriFiyatlari: d.kategoriFiyatlari.filter((k) => k.id !== id),
  }
}

export function addTipFiyatData(
  d: CrmData,
  p: Omit<TipBazliFiyat, 'id'>,
  createId: () => string,
): { data: CrmData; tipFiyat: TipBazliFiyat } {
  const tipFiyat: TipBazliFiyat = {
    ...p,
    fiyatTipiId: p.fiyatTipiId ?? null,
    id: createId(),
  }
  return { data: { ...d, tipFiyatlari: [...d.tipFiyatlari, tipFiyat] }, tipFiyat }
}

export function updateTipFiyatData(
  d: CrmData,
  id: string,
  p: Partial<TipBazliFiyat>,
): CrmData {
  return {
    ...d,
    tipFiyatlari: d.tipFiyatlari.map((t) => (t.id === id ? { ...t, ...p } : t)),
  }
}

export function deleteTipFiyatData(d: CrmData, id: string): CrmData {
  return {
    ...d,
    tipFiyatlari: d.tipFiyatlari.filter((t) => t.id !== id),
  }
}
