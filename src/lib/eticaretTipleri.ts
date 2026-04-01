/**
 * E-ticaret omurgası — CRM sipariş sonrası veri merkezine dönüşür (sunum dili).
 */

export type EticaretOmurgaDurum = {
  webSiparisCrmDusur: boolean
  webMusteriOtomatikKart: boolean
  magazaWebStokSenkron: boolean
  clickCollect: boolean
  magazadanTeslimAl: boolean
  sepetTerkAkisi: boolean
  tekrarSatinAlmaHatirlatma: boolean
  katalogdanSepet: boolean
  kampanyaSegmentasyonu: boolean
  urunBazliDonusumAnalizi: boolean
  sehireGoreSatisAnalizi: boolean
  iadeNedeniAnalizi: boolean
  kargoEntegrasyonu: boolean
  odemeSaglayiciEntegrasyonu: boolean
  musteriYasamDongusuTakip: boolean
  ilkIkinciTekrarSiparisTakip: boolean
  vipMusteriKurgusu: boolean
  urunTavsiyeMotoru: boolean
  benzerDesenOnerileri: boolean
  magazaStogundanGonderim: boolean
  vizyonNotu: string
}

export const STRATEJI_ETICARET: { madde: string; urunKonumu: string }[] = [
  { madde: 'Web siparişlerini CRM’e düşürme', urunKonumu: 'Webhook / connector → satış kaydı + müşteri eşlemesi' },
  { madde: 'Web müşteri kayıtlarını otomatik açma', urunKonumu: 'İlk siparişte müşteri kartı oluşturma / birleştirme' },
  { madde: 'Mağaza + web stok senkronu', urunKonumu: 'Tek stok gerçekliği; entegrasyon + depo' },
  { madde: 'Click & collect', urunKonumu: 'Sipariş kanalı + mağaza teslim iş emri' },
  { madde: 'Mağazadan teslim al', urunKonumu: 'BOPIS akışı; depo/pickup durumu' },
  { madde: 'E-ticaret sepet terk akışları', urunKonumu: 'Pazarlama + WhatsApp tetikleyici' },
  { madde: 'Tekrar satın alma hatırlatmaları', urunKonumu: 'Kampanya merkezi + segment' },
  { madde: 'Katalogdan sepete geçiş', urunKonumu: 'Ürün / katalog bağlantısı + teklif' },
  { madde: 'Kampanya segmentasyonu', urunKonumu: 'Pazarlama merkezi' },
  { madde: 'Ürün bazlı dönüşüm analizi', urunKonumu: 'Raporlama metrikleri' },
  { madde: 'Şehre göre satış analizi', urunKonumu: 'Müşteri adresi + satış kırılımı' },
  { madde: 'İadelerin nedeni analizi', urunKonumu: 'İade kodu + rapor' },
  { madde: 'Kargo entegrasyonu', urunKonumu: 'Entegrasyon merkezi + gönderi numarası' },
  { madde: 'Ödeme sağlayıcı entegrasyonu', urunKonumu: 'Ödeme webhook + tahsilat eşleme' },
  { madde: 'Müşteri yaşam döngüsü takibi', urunKonumu: 'CRM etkinlik zaman çizelgesi' },
  { madde: 'İlk / ikinci / tekrar sipariş takibi', urunKonumu: 'Müşteri sipariş sayacı + segment' },
  { madde: 'VIP müşteri kurgusu', urunKonumu: 'Segment + kampanya + öncelik kuyruğu' },
  { madde: 'Ürün tavsiye motoru', urunKonumu: 'Yapay zeka / kural tabanlı öneri' },
  { madde: 'Benzer desen önerileri', urunKonumu: 'Ürün ilişkilendirme (duvar kağıdı vb.)' },
  { madde: 'Mağaza stoğundan gönderim', urunKonumu: 'Şube stoğu + sevkiyat kuralı' },
]
