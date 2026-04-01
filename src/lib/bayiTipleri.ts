/**
 * Bayi yönetimi ve analiz — dağıtım ağı performansı.
 */

export type BayiYonetimDurum = {
  bayiKartiSegment: boolean
  bolgeSubeAtama: boolean
  siparisKotasiKredi: boolean
  stokVeIadeOrani: boolean
  ekstreVadeTakip: boolean
  hedefVePrim: boolean
  kampanyaVeFiyatListesi: boolean
  yeniBayiOnboarding: boolean
  karsilastirmaliPerformans: boolean
  urunKarmasiPenetrasyon: boolean
  teslimatSla: boolean
  tahsilatPerformans: boolean
  bayiMemnuniyetAnketi: boolean
  rakipBolgeNotu: string
}

export const STRATEJI_BAYI_YONETIM: { madde: string; urunKonumu: string }[] = [
  { madde: 'Bayi kartı ve segmentasyon', urunKonumu: 'Müşteri türü / bayi etiketi + CRM kartı' },
  { madde: 'Bölge ve şube ataması', urunKonumu: 'Kurumsal şube + temsilci alanı' },
  { madde: 'Sipariş kotası ve kredi limiti', urunKonumu: 'Finans ayarı + sipariş onayı' },
  { madde: 'Stok ve iade oranı', urunKonumu: 'Depo + iade nedeni analizi' },
  { madde: 'Ekstre ve vade takibi', urunKonumu: 'Müşteri ekstre + tahsilat' },
  { madde: 'Hedef ve prim', urunKonumu: 'Satış hedefleri + bayi kırılımı' },
  { madde: 'Kampanya ve bayi fiyat listesi', urunKonumu: 'Pazarlama + fiyat tipi' },
  { madde: 'Yeni bayi onboarding', urunKonumu: 'Onboarding + ilk sipariş akışı' },
  { madde: 'Karşılaştırmalı performans', urunKonumu: 'Rapor — bayi sıralaması' },
  { madde: 'Ürün karması ve penetrasyon', urunKonumu: 'Satış arşivi + ürün dağılımı' },
  { madde: 'Teslimat SLA', urunKonumu: 'Depo iş emri süreleri' },
  { madde: 'Tahsilat performansı', urunKonumu: 'Finans + geciken liste' },
  { madde: 'Bayi memnuniyet anketi', urunKonumu: 'Pazarlama anket linki' },
]
