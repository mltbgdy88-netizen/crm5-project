export type BelgeTipi =
  | 'pdf'
  | 'fis'
  | 'makbuz'
  | 'teslim'
  | 'ekstre'
  | 'fatura_baglanti'

export type BelgeSablon = {
  id: string
  ad: string
  belgeTipi: BelgeTipi
  aktif: boolean
}

export type BelgeKaydi = {
  id: string
  no: string
  belgeTipi: BelgeTipi
  musteri: string
  durum: 'hazirlandi' | 'gonderildi' | 'ulasti' | 'hata'
  kanal: 'eposta' | 'whatsapp' | 'manuel'
  tarih: string
}

export type BelgeDurum = {
  firmaLogoluCikti: boolean
  numaraSerisi: string
  numaraBaslangic: number
  musteriBazliTercihAcik: boolean
  topluCiktiAcik: boolean
  arsivlemeAcik: boolean
  epostaIletimAcik: boolean
  whatsappIletimAcik: boolean
  faturaBaglantiNotu: string
  sablonlar: BelgeSablon[]
}

export const BELGE_TIPI_LABEL: Record<BelgeTipi, string> = {
  pdf: 'PDF belge',
  fis: 'Fiş',
  makbuz: 'Makbuz',
  teslim: 'Teslim belgesi',
  ekstre: 'Ekstre',
  fatura_baglanti: 'Fatura bağlantısı',
}

export const STRATEJI_B16_KAPSAM: { madde: string; urunKonumu: string }[] = [
  { madde: 'PDF belge üretimi', urunKonumu: 'Belge merkezi + şablon tablosu' },
  { madde: 'Fiş çıktıları', urunKonumu: 'Belge tipi: fiş' },
  { madde: 'Makbuz çıktıları', urunKonumu: 'Belge tipi: makbuz' },
  { madde: 'Teslim belgeleri', urunKonumu: 'Belge tipi: teslim belgesi' },
  { madde: 'Ekstre çıktıları', urunKonumu: 'Belge tipi: ekstre' },
  { madde: 'Fatura bağlantıları', urunKonumu: 'Fatura bağlantı notu + ERP bağı' },
  { madde: 'E-posta ile gönderim', urunKonumu: 'İletim kanalı seçimi + durum takibi' },
  { madde: 'WhatsApp ile gönderim', urunKonumu: 'WhatsApp kanal anahtarı + durum' },
  { madde: 'Belge şablonları', urunKonumu: 'Sablon listesi' },
  { madde: 'Firma logolu çıktılar', urunKonumu: 'SaaS logo ayarı ile uyumlu bayrak' },
  { madde: 'Numaralandırma standardı', urunKonumu: 'Seri + başlangıç alanı' },
  { madde: 'Müşteri bazlı çıktı tercihleri', urunKonumu: 'Müşteri tercihi bayrağı' },
  { madde: 'Toplu çıktı alma', urunKonumu: 'Toplu çıktı bayrağı + not' },
  { madde: 'Arşivleme', urunKonumu: 'Arşivleme bayrağı + kayıt geçmişi' },
  { madde: 'Belge durum takibi', urunKonumu: 'Hazırlandı/Gönderildi/Ulaştı/Hata' },
  { madde: 'Çıktının ulaşıp ulaşmadığını takip etme', urunKonumu: 'Teslim durumu satırları' },
]
