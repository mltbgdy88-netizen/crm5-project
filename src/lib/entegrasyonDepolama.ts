import type { GenelErpAyar, Wolvox9Ayar } from './entegrasyonTipleri'

const KEY = 'crm5-entegrasyon-taslak-v1'

export type EntegrasyonAktifKaynak = 'yok' | 'wolvox' | 'genel'

export type EntegrasyonDepo = {
  /** Hangi blok hedef ERP taslağı olarak kullanılacak (programatik hazırlık katmanı). */
  aktifKaynak: EntegrasyonAktifKaynak
  wolvox: Wolvox9Ayar
  genelErp: GenelErpAyar
  /** Connector id -> son kullanıcı notu */
  notlar: Record<string, string>
}

function normalizeAktifKaynak(v: unknown): EntegrasyonAktifKaynak {
  if (v === 'wolvox' || v === 'genel' || v === 'yok') return v
  return 'yok'
}

export function varsayilanAktifKaynak(): EntegrasyonAktifKaynak {
  return 'yok'
}

export function varsayilanWolvox(): Wolvox9Ayar {
  return {
    temelUrl: '',
    firmaKodu: '',
    kullaniciKodu: '',
    parolaYerTutucu: false,
    stokSenkron: true,
    fiyatSenkron: true,
    cariSenkron: true,
    siparisAktarim: true,
    tahsilatAktarim: true,
    faturaAktarim: true,
    belgeSenkron: true,
  }
}

export function varsayilanGenelErp(): GenelErpAyar {
  return {
    sistemAdi: '',
    temelUrl: '',
    authTipi: 'api_key',
    webhookUrl: '',
    notlar: '',
  }
}

export function entegrasyonOku(): EntegrasyonDepo {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      return {
        aktifKaynak: varsayilanAktifKaynak(),
        wolvox: varsayilanWolvox(),
        genelErp: varsayilanGenelErp(),
        notlar: {},
      }
    }
    const p = JSON.parse(raw) as Partial<EntegrasyonDepo>
    return {
      aktifKaynak: normalizeAktifKaynak(p.aktifKaynak),
      wolvox: { ...varsayilanWolvox(), ...p.wolvox },
      genelErp: { ...varsayilanGenelErp(), ...p.genelErp },
      notlar: p.notlar && typeof p.notlar === 'object' ? p.notlar : {},
    }
  } catch {
    return {
      aktifKaynak: varsayilanAktifKaynak(),
      wolvox: varsayilanWolvox(),
      genelErp: varsayilanGenelErp(),
      notlar: {},
    }
  }
}

export function entegrasyonYaz(d: EntegrasyonDepo): void {
  localStorage.setItem(KEY, JSON.stringify(d))
}
