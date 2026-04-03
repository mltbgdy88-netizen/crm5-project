import type { EntegrasyonDepo } from '../entegrasyonDepolama'
import type { ErpBaglantiProvider, ErpHealthSonuc } from './erpBaglantiTipleri'

/** Ağ çağrısı yok; yalnızca taslak depo + aktifKaynak üzerinden deterministik metin. */
export const mockErpBaglantiProvider: ErpBaglantiProvider = {
  async checkHealth(depo: EntegrasyonDepo): Promise<ErpHealthSonuc> {
    const zamanDamgasi = new Date().toISOString()
    const kaynak = 'mock' as const

    const ak = depo.aktifKaynak

    if (ak === 'yok') {
      return {
        ok: false,
        mesaj:
          'Aktif ERP kaynağı seçilmedi. Aşağıdan Wolvox veya Genel ERP hedefini seçin (yalnızca taslak; canlı bağlantı yok).',
        kaynak,
        zamanDamgasi,
      }
    }

    if (ak === 'wolvox') {
      const url = depo.wolvox.temelUrl.trim()
      if (!url) {
        return {
          ok: false,
          mesaj:
            'Wolvox hedefi seçili; köprü / API temel URL boş. Formu doldurun (canlı çağrı yapılmaz).',
          kaynak,
          zamanDamgasi,
        }
      }
      return {
        ok: true,
        mesaj: `Wolvox hedefi seçili; taslakta temel URL kayıtlı. Canlı ERP doğrulaması bu sürümde yapılmaz.`,
        kaynak,
        zamanDamgasi,
      }
    }

    const url = depo.genelErp.temelUrl.trim()
    if (!url) {
      return {
        ok: false,
        mesaj:
          'Genel ERP hedefi seçili; temel URL boş. Formu doldurun (canlı çağrı yapılmaz).',
        kaynak,
        zamanDamgasi,
      }
    }
    return {
      ok: true,
      mesaj: `Genel ERP hedefi seçili; taslakta temel URL kayıtlı. Canlı doğrulama bu sürümde yapılmaz.`,
      kaynak,
      zamanDamgasi,
    }
  },
}
