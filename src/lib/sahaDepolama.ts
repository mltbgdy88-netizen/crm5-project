import type { SahaSatisDurum } from './sahaTipleri'

const KEY = 'crm5-saha-pazarlama-v1'

export const SAHA_GUNCELLENDI = 'saha-pazarlama-guncellendi'

export function sahaSatisVarsayilan(): SahaSatisDurum {
  return {
    ziyaretPlani: true,
    rotaOptimizasyonu: true,
    gunIciZiyaretListesi: true,
    checkInCheckOut: true,
    konumDogrulama: true,
    musteriZiyaretNotu: true,
    fotografYukleme: true,
    rafTeshirFotografi: true,
    rakipFiyatKaydi: true,
    numuneBirakildiKaydi: true,
    siparisToplama: true,
    tahsilatKaydi: true,
    ziyaretSonrasiGorev: true,
    yeniBayiAdayi: true,
    sicakPotansiyel: true,
    mobilImza: true,
    sesliNot: true,
    cevrimdisiTaslak: true,
    agGelinceSenkron: true,
    performansPaneli: true,
    googleMapsPlatformNotu:
      'Google Maps Platform: Directions/Routes, Route Optimization API (çok duraklı rota), Places (arama ve detay), Geocoding ve gerçek zamanlı rota senaryoları saha planlamasına bağlanır. Üretimde API anahtarı ve kota yönetimi Entegrasyon merkezinden yapılandırılır.',
  }
}

export function sahaSatisOku(): SahaSatisDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return sahaSatisVarsayilan()
    return { ...sahaSatisVarsayilan(), ...JSON.parse(raw) }
  } catch {
    return sahaSatisVarsayilan()
  }
}

export function sahaSatisYaz(d: SahaSatisDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(SAHA_GUNCELLENDI))
}
