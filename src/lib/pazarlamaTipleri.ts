export type SadakatSegmenti = 'bronze' | 'silver' | 'gold' | 'platinum'

export type KampanyaKaydi = {
  id: string
  ad: string
  kanal: 'whatsapp' | 'eposta' | 'karma'
  hedefSegment: string
  durum: 'taslak' | 'planli' | 'yayinda' | 'tamamlandi'
  not: string
}

export type PazarlamaDurum = {
  topluWhatsappKampanyaAcik: boolean
  otomatikMemnuniyetMesajiAcik: boolean
  caprazSatisOneriAcik: boolean
  ustPaketSatisOneriAcik: boolean
  terkTeklifTakipAcik: boolean
  geriKazanimAkisiAcik: boolean
  referansIstemeAkisiAcik: boolean
  satisSonrasiBakimHatirlatmaAcik: boolean
  sezonlukKampanyaNotu: string
  memnuniyetAnketLinki: string
  kampanyalar: KampanyaKaydi[]
  sadakatSegmentNotu: Record<SadakatSegmenti, string>
}

export const STRATEJI_M18_KAPSAM: { madde: string; urunKonumu: string }[] = [
  { madde: 'Kampanya segmentasyonu', urunKonumu: 'Segment hedefli kampanya kartları' },
  { madde: 'Toplu WhatsApp kampanyası', urunKonumu: 'WhatsApp kanal kampanya akışı' },
  { madde: 'Müşteri gruplarına özel kampanya', urunKonumu: 'Hedef segment alanı' },
  { madde: 'Tekrar satış kampanyaları', urunKonumu: 'Geri kazanım / tekrar satış otomasyonu' },
  { madde: 'Terk edilmiş teklif takibi', urunKonumu: 'Terk teklif metrik kartı' },
  { madde: 'Uzun süredir alışveriş yapmayan müşteriler', urunKonumu: 'Uyuyan müşteri listesi' },
  { madde: 'Otomatik memnuniyet mesajı', urunKonumu: 'Satış sonrası mesaj anahtarı' },
  { madde: 'Çapraz satış önerileri', urunKonumu: 'Öneri motoru bayrağı' },
  { madde: 'Üst paket satış önerileri', urunKonumu: 'Upsell öneri bayrağı' },
  { madde: 'Sadakat segmentleri', urunKonumu: 'Bronze/Silver/Gold/Platinum notları' },
  { madde: 'Sezonluk kampanyalar', urunKonumu: 'Sezonluk kampanya plan notu' },
  { madde: 'Müşteri geri kazanım akışları', urunKonumu: 'Geri kazanım otomasyon anahtarı' },
  { madde: 'Memnuniyet anketleri', urunKonumu: 'Anket bağlantısı' },
  { madde: 'Referans isteme akışı', urunKonumu: 'Referans talep otomasyonu' },
  { madde: 'Satış sonrası bakım/hatırlatma', urunKonumu: 'Bakım-hatırlatma akışı' },
]
