/**
 * Pazarlamacı saha süreci — satış verisinin doğduğu katman.
 * Harita: Google Maps Platform (Routes, Route Optimization API, Places, Geocoding).
 */

export type SahaSatisDurum = {
  ziyaretPlani: boolean
  rotaOptimizasyonu: boolean
  gunIciZiyaretListesi: boolean
  checkInCheckOut: boolean
  konumDogrulama: boolean
  musteriZiyaretNotu: boolean
  fotografYukleme: boolean
  rafTeshirFotografi: boolean
  rakipFiyatKaydi: boolean
  numuneBirakildiKaydi: boolean
  siparisToplama: boolean
  tahsilatKaydi: boolean
  ziyaretSonrasiGorev: boolean
  yeniBayiAdayi: boolean
  sicakPotansiyel: boolean
  mobilImza: boolean
  sesliNot: boolean
  cevrimdisiTaslak: boolean
  agGelinceSenkron: boolean
  performansPaneli: boolean
  googleMapsPlatformNotu: string
}

export const STRATEJI_SAHA_PAZARLAMA: { madde: string; urunKonumu: string }[] = [
  { madde: 'Ziyaret planı', urunKonumu: 'Takvim + günlük ziyaret seti' },
  { madde: 'Rota optimizasyonu', urunKonumu: 'Çok duraklı rota; Route Optimization API' },
  { madde: 'Gün içi ziyaret listesi', urunKonumu: 'Mobil liste + sıralama' },
  { madde: 'Check-in / check-out', urunKonumu: 'Ziyaret zaman damgası' },
  { madde: 'Konum doğrulama', urunKonumu: 'Geocoding / GPS doğrulama' },
  { madde: 'Müşteri ziyareti notu', urunKonumu: 'CRM aktivite + müşteri kartı' },
  { madde: 'Fotoğraf yükleme', urunKonumu: 'Etkinlik ekleri' },
  { madde: 'Raf / teşhir fotoğrafı', urunKonumu: 'Mağaza teşhir kanıtı' },
  { madde: 'Rakip fiyat kaydı', urunKonumu: 'Alanında rakip ürün / fiyat' },
  { madde: 'Numune bırakıldı kaydı', urunKonumu: 'Numune akışı ile bağlantı' },
  { madde: 'Sipariş toplama', urunKonumu: 'Hızlı satış / sipariş satırı' },
  { madde: 'Tahsilat kaydı', urunKonumu: 'Finans onay akışı' },
  { madde: 'Ziyaret sonrası görev oluşturma', urunKonumu: 'Görevler modülü' },
  { madde: 'Yeni bayi adayı kaydı', urunKonumu: 'Fırsat / müşteri adayı' },
  { madde: 'Sıcak potansiyel işaretleme', urunKonumu: 'Segment + etiket' },
  { madde: 'Mobil imza', urunKonumu: 'Teslim / iade / sözleşme (üretim)' },
  { madde: 'Sesli not', urunKonumu: 'Ses kaydı → metin (opsiyonel)' },
  { madde: 'Çevrimdışı taslak', urunKonumu: 'Yerel kuyruk + IndexedDB' },
  { madde: 'İnternet gelince senkronizasyon', urunKonumu: 'Çakışma çözümü + sıra' },
  { madde: 'Performans paneli', urunKonumu: 'Saha KPI raporu' },
]
