import type { Teklif } from '../types'

export function bosTeklifOmurgasi(
  teklifNo: string,
  musteriId: string,
): Omit<Teklif, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    teklifNo,
    musteriId,
    saticiAdi: '',
    durum: 'taslak',
    kalemler: [],
    genelIskontoYuzde: 0,
    kdvOrani: 20,
    notlar: '',
    sablonId: null,
    onayAdimlari: [],
    revizyonlar: [],
    sicakFirsat: false,
    kapanisOlasiligiYuzde: 45,
  }
}
