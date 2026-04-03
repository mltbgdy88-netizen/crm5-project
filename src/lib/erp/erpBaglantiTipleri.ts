import type { EntegrasyonDepo } from '../entegrasyonDepolama'

/** Mock / yapılandırma özet kontrolleri; canlı ERP ping değildir. */
export type ErpHealthKaynak = 'mock' | 'yapilandirma'

export type ErpHealthSonuc = {
  ok: boolean
  mesaj: string
  kaynak: ErpHealthKaynak
  zamanDamgasi: string
}

export interface ErpBaglantiProvider {
  checkHealth(depo: EntegrasyonDepo): Promise<ErpHealthSonuc>
}
