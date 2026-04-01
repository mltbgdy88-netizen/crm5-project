/**
 * Mağaza perakende — deneyim ve operasyon omurgası (sunum / ürün dili).
 * Demo: bayraklar ve notlar; üretimde POS tablet, stok birliği ve lojistik entegrasyonu.
 */

export type MagazaDeneyimDurum = {
  hizliPosEkrani: boolean
  tabletSatisModu: boolean
  hazirSepet: boolean
  begenilenUrunKaydi: boolean
  magazaIciTeklif: boolean
  qrUrunBilgisi: boolean
  magazaKampanyaTetik: boolean
  urunKarsilastirma: boolean
  showroomFavoriListe: boolean
  musteriOlcuNotlari: boolean
  fotografliSatisNotu: boolean
  sonBaktigiUrunlerKarti: boolean
  satinAlmadanCikanaTakipMesaji: boolean
  magazaBazliHedef: boolean
  magazaDonusumOrani: boolean
  yogunSaatAnalizi: boolean
  personelBazliKapanis: boolean
  magazaIadeNedeniAnalizi: boolean
  siparisTeslimBekleyenPanosu: boolean
  shopifyPosDersiNotu: string
}

export const STRATEJI_PERAKENDE_MAGAZA: { madde: string; urunKonumu: string }[] = [
  { madde: 'Hızlı POS ekranı', urunKonumu: 'Mağaza satış / POS modülü (basitleştirilmiş sepet)' },
  { madde: 'Tablet satış modu', urunKonumu: 'Tablet dokunmatik arayüz + hızlı ürün arama' },
  { madde: 'Müşteri gelmeden hazır sepet', urunKonumu: 'Müşteri kartı + taslak teklif / sepet' },
  { madde: 'Beğenilen ürünleri kaydet', urunKonumu: 'Favori / beğeni listesi (CRM etkinliği)' },
  { madde: 'Mağaza içi teklif oluştur', urunKonumu: 'Teklif modülü + mağaza şube bağlamı' },
  { madde: 'QR ile ürün bilgisi göster', urunKonumu: 'Ürün deep link / mobil ürün kartı' },
  { madde: 'Mağaza içi kampanya tetikleme', urunKonumu: 'Pazarlama merkezi + mağaza segmenti' },
  { madde: 'Ürün karşılaştırma ekranı', urunKonumu: 'Karşılaştırma paneli (2–4 ürün)' },
  { madde: 'Showroom favori ürün listesi', urunKonumu: 'Showroom listesi + paylaşım' },
  { madde: 'Müşteri ölçü notları', urunKonumu: 'Müşteri / teklif not alanı' },
  { madde: 'Fotoğraflı satış notu', urunKonumu: 'Etkinlik ekleri (üretimde medya)' },
  { madde: '“Son baktığı ürünler” kartı', urunKonumu: 'Mağaza oturumu + ürün görüntüleme geçmişi' },
  { madde: 'Satın almadan çıkan müşteriye takip mesajı', urunKonumu: 'WhatsApp / kampanya tetikleyici' },
  { madde: 'Mağaza bazlı satış hedefleri', urunKonumu: 'Satış hedefleri + şube kırılımı' },
  { madde: 'Mağaza dönüşüm oranı', urunKonumu: 'Ziyaret veya teklif → satış oranı (metrik)' },
  { madde: 'Yoğun saat analizi', urunKonumu: 'Saatlik satış / trafik raporu' },
  { madde: 'Hangi personel hangi satışı kapattı', urunKonumu: 'Kurumsal kullanıcı + satış kaydı ilişkisi' },
  { madde: 'Mağaza içi iadelerin nedeni', urunKonumu: 'İade nedeni kod listesi + rapor' },
  { madde: 'Sipariş verildi / teslim bekliyor panosu', urunKonumu: 'Depo + satış arşivi durum panosu' },
]
