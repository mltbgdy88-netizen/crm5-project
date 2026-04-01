/**
 * Ürün stratejisi: ERP ve dış sistemler connector mimarisi ile bağlanır.
 * Gerçek API çağrıları kurumsal backend veya güvenli köprü serviste çalışır.
 */

export interface Wolvox9Ayar {
  /** Örn. Wolvox API veya köprü URL */
  temelUrl: string
  firmaKodu: string
  kullaniciKodu: string
  /** Parola asla localStorage'da saklanmamalı; üretimde gizli kasa */
  parolaYerTutucu: boolean
  stokSenkron: boolean
  fiyatSenkron: boolean
  cariSenkron: boolean
  siparisAktarim: boolean
  tahsilatAktarim: boolean
  faturaAktarim: boolean
  belgeSenkron: boolean
}

export interface GenelErpAyar {
  sistemAdi: string
  temelUrl: string
  authTipi: 'api_key' | 'oauth2' | 'basic' | 'ozel'
  webhookUrl: string
  notlar: string
}

/** Genişletilebilir connector tanımı (UI ve ileride plugin kaydı için) */
export interface ConnectorTanimi {
  id: string
  kod: string
  ad: string
  kategori:
    | 'erp'
    | 'muhasebe'
    | 'tedarik'
    | 'eticaret'
    | 'pazaryeri'
    | 'kargo'
    | 'odeme'
    | 'efatura'
    | 'eposta'
    | 'sms'
    | 'cagri'
    | 'diger'
  /** Hangi veri akışlarını kapsar */
  akislar: string[]
  aciklama: string
  /** Wolvox, Logo, SAP vb. için aynı arayüz */
  genisletilebilir: boolean
}

export const WOLVOX_CONNECTOR_KOD = 'wolvox9'

export const ON_TANIMLI_CONNECTORLER: ConnectorTanimi[] = [
  {
    id: 'wolvox9',
    kod: WOLVOX_CONNECTOR_KOD,
    ad: 'Wolvox 9',
    kategori: 'erp',
    akislar: [
      'Stok eşitleme',
      'Fiyat eşitleme',
      'Cari eşitleme',
      'Sipariş aktarımı',
      'Tahsilat aktarımı',
      'Fatura / belge senkron',
    ],
    aciklama:
      'Öncelikli ERP hedefi. Stok–fiyat–cari iki yönlü; sipariş ve tahsilat kontrollü aktarım.',
    genisletilebilir: true,
  },
  {
    id: 'genel-erp',
    kod: 'generic_erp',
    ad: 'Genel ERP bağlantı katmanı',
    kategori: 'erp',
    akislar: ['REST/JSON', 'Webhook', 'Zamanlı çekme'],
    aciklama:
      'Logo, Mikro, SAP B1 vb. için ortak connector arayüzü; alan eşlemesi ile genişler.',
    genisletilebilir: true,
  },
  {
    id: 'tedarikci-api',
    kod: 'supplier_api',
    ad: 'Tedarikçi API',
    kategori: 'tedarik',
    akislar: ['Katalog', 'Stok bildirimi', 'Fiyat listesi'],
    aciklama: 'Tedarikçi sisteminden ürün ve fiyat çekimi; sipariş onayı CRM’de kalır.',
    genisletilebilir: true,
  },
  {
    id: 'efatura',
    kod: 'e_fatura',
    ad: 'e-Fatura / e-Arşiv',
    kategori: 'efatura',
    akislar: ['UBL', 'GİB entegratör', 'Durum sorgu'],
    aciklama: 'Fatura çıkışı ve durum geri bildirimi; muhasebe onayı ile.',
    genisletilebilir: true,
  },
  {
    id: 'eticaret',
    kod: 'ecommerce',
    ad: 'E-ticaret',
    kategori: 'eticaret',
    akislar: ['Sipariş çekme', 'Stok itme', 'Fiyat'],
    aciklama: 'Mağaza siparişlerinin CRM/depo ile hizalanması.',
    genisletilebilir: true,
  },
  {
    id: 'pazaryeri',
    kod: 'marketplace',
    ad: 'Pazaryeri',
    kategori: 'pazaryeri',
    akislar: ['Sipariş', 'İade', 'Komisyon özeti'],
    aciklama: 'Trendyol, Hepsiburada vb. kanal bazlı bağlantı (kanal başına connector).',
    genisletilebilir: true,
  },
  {
    id: 'kargo',
    kod: 'cargo',
    ad: 'Kargo firması',
    kategori: 'kargo',
    akislar: ['Gönderi oluşturma', 'Takip no', 'Durum webhook'],
    aciklama: 'Teslimat fişi ile kargo entegrasyonu.',
    genisletilebilir: true,
  },
  {
    id: 'odeme',
    kod: 'payment',
    ad: 'Ödeme sistemi',
    kategori: 'odeme',
    akislar: ['POS', 'Sanal POS', 'Ödeme linki durumu'],
    aciklama: 'Tahsilat onayı CRM akışında; ödeme sağlayıcı yalnızca teknik köprü.',
    genisletilebilir: true,
  },
  {
    id: 'kurumsal-mail',
    kod: 'smtp_graph',
    ad: 'Kurumsal e-posta',
    kategori: 'eposta',
    akislar: ['SMTP', 'Microsoft Graph', 'Gmail API'],
    aciklama: 'Bildirim ve ekstre gönderimi; OAuth önerilir.',
    genisletilebilir: true,
  },
  {
    id: 'sms',
    kod: 'sms',
    ad: 'SMS servisleri',
    kategori: 'sms',
    akislar: ['OTP', 'Toplu bilgilendirme'],
    aciklama: 'Netgsm, İleti Merkezi vb. tek arayüz.',
    genisletilebilir: true,
  },
  {
    id: 'cagri',
    kod: 'call_center',
    ad: 'Çağrı merkezi',
    kategori: 'cagri',
    akislar: ['CTI', 'Kayıt URL', 'Müşteri eşleme'],
    aciklama: 'Gelen arama ile müşteri kartı açılması.',
    genisletilebilir: true,
  },
]

/** Sunum / yol haritası §11 ile birebir hizalı kapsam özeti */
export const STRATEJI_KAPSAM_OZETI: {
  madde: string
  urunKonumu: string
}[] = [
  { madde: 'Wolvox 9 entegrasyonu', urunKonumu: 'Wolvox formu + Wolvox connector' },
  {
    madde: 'Genel ERP bağlantı katmanı',
    urunKonumu: 'Genel ERP formu; Logo, Mikro, SAP vb. aynı connector sözleşmesi',
  },
  {
    madde: 'Muhasebe (fiş / hesap planı)',
    urunKonumu: 'ERP köprüsü; kritik kayıtlar onay ve politika ile',
  },
  {
    madde: 'Tedarikçi API bağlantısı',
    urunKonumu: 'Tedarikçi API connector + alan eşlemesi notu',
  },
  { madde: 'Stok eşitleme', urunKonumu: 'Wolvox anahtarı + stok senkron akışı' },
  { madde: 'Fiyat eşitleme', urunKonumu: 'Wolvox anahtarı + fiyat senkron akışı' },
  { madde: 'Cari eşitleme', urunKonumu: 'Wolvox anahtarı + cari senkron akışı' },
  { madde: 'Sipariş aktarımı', urunKonumu: 'Wolvox sipariş aktarımı (kontrollü)' },
  { madde: 'Tahsilat aktarımı', urunKonumu: 'Wolvox tahsilat; CRM onay akışı korunur' },
  { madde: 'Fatura aktarımı', urunKonumu: 'Wolvox fatura + e-belge connector' },
  {
    madde: 'Belge senkronizasyonu',
    urunKonumu: 'Wolvox belge + genel belge / e-arşiv hatları',
  },
  {
    madde: 'Connector mimarisi',
    urunKonumu: 'Üst şema + tüm connector kartları (kimlik, eşleme, kuyruk)',
  },
  {
    madde: 'Farklı ERP’lere genişleyebilme',
    urunKonumu: 'Genel ERP + plugin/connector kaydı; Wolvox öncelikli',
  },
  { madde: 'e-Fatura / e-Arşiv', urunKonumu: 'e-Fatura connector kartı' },
  { madde: 'E-ticaret bağlantısı', urunKonumu: 'E-ticaret connector' },
  { madde: 'Pazaryeri bağlantısı', urunKonumu: 'Pazaryeri connector (kanal bazlı)' },
  { madde: 'Kargo firması bağlantısı', urunKonumu: 'Kargo connector' },
  { madde: 'Ödeme sistemi bağlantısı', urunKonumu: 'Ödeme connector; tahsilat CRM’de onaylı' },
  { madde: 'Kurumsal e-posta bağlantısı', urunKonumu: 'Kurumsal e-posta connector' },
  { madde: 'SMS servisleri', urunKonumu: 'SMS connector' },
  { madde: 'Çağrı merkezi entegrasyonu', urunKonumu: 'Çağrı merkezi connector' },
]

export const KATEGORI_ETIKET: Record<ConnectorTanimi['kategori'], string> = {
  erp: 'ERP / muhasebe',
  muhasebe: 'Muhasebe',
  tedarik: 'Tedarik',
  eticaret: 'E-ticaret',
  pazaryeri: 'Pazaryeri',
  kargo: 'Kargo',
  odeme: 'Ödeme',
  efatura: 'e-Belge',
  eposta: 'E-posta',
  sms: 'SMS',
  cagri: 'Çağrı merkezi',
  diger: 'Diğer',
}
