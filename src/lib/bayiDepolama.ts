import type { BayiYonetimDurum } from './bayiTipleri'

const KEY = 'crm5-bayi-yonetim-v1'

export const BAYI_GUNCELLENDI = 'bayi-yonetim-guncellendi'

export function bayiYonetimVarsayilan(): BayiYonetimDurum {
  return {
    bayiKartiSegment: true,
    bolgeSubeAtama: true,
    siparisKotasiKredi: true,
    stokVeIadeOrani: true,
    ekstreVadeTakip: true,
    hedefVePrim: true,
    kampanyaVeFiyatListesi: true,
    yeniBayiOnboarding: true,
    karsilastirmaliPerformans: true,
    urunKarmasiPenetrasyon: true,
    teslimatSla: true,
    tahsilatPerformans: true,
    bayiMemnuniyetAnketi: true,
    rakipBolgeNotu:
      'Bölge bazlı rakip yoğunluğu ve fiyat baskısı; saha rakip fiyat kayıtları ile beslenir.',
  }
}

export function bayiYonetimOku(): BayiYonetimDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return bayiYonetimVarsayilan()
    return { ...bayiYonetimVarsayilan(), ...JSON.parse(raw) }
  } catch {
    return bayiYonetimVarsayilan()
  }
}

export function bayiYonetimYaz(d: BayiYonetimDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(BAYI_GUNCELLENDI))
}
