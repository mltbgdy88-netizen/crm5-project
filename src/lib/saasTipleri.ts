/**
 * §14 SaaS, kurulum ve ölçeklenebilirlik — yatırımcı / ürün dili.
 * Yerel demo: tarayıcı; üretimde çok kiracılı altyapı.
 */

export type SaasPlan = 'ucretsiz' | 'profesyonel' | 'kurumsal'

export const SAAS_PLAN_LABEL: Record<SaasPlan, string> = {
  ucretsiz: 'Ücretsiz temel',
  profesyonel: 'Profesyonel',
  kurumsal: 'Kurumsal',
}

export type SaasTema = 'mint' | 'notr' | 'koyu'

export const SAAS_TEMA_LABEL: Record<SaasTema, string> = {
  mint: 'Teal (varsayılan)',
  notr: 'Nötr açık',
  koyu: 'Koyu',
}

/** Paket modülleri — premium ücretli paketlerde açılır */
export type SaasPaketModulu =
  | 'erp_entegrasyon'
  | 'yapay_zeka'
  | 'gelismis_rapor'
  | 'api_webhook'
  | 'coklu_sube'
  | 'ozel_domain'

export const PAKET_MODUL_LISTESI: {
  id: SaasPaketModulu
  label: string
  premium: boolean
}[] = [
  { id: 'erp_entegrasyon', label: 'ERP / Wolvox entegrasyonu', premium: true },
  { id: 'yapay_zeka', label: 'Yapay zeka operatör', premium: true },
  { id: 'gelismis_rapor', label: 'Gelişmiş raporlama', premium: true },
  { id: 'api_webhook', label: 'API & webhook', premium: true },
  { id: 'coklu_sube', label: 'Çok şube + şube kotası', premium: true },
  { id: 'ozel_domain', label: 'Özel domain / marka', premium: true },
]

export type SaaSDurum = {
  tenantId: string
  tenantAd: string
  altDomain: string
  plan: SaasPlan
  /** ISO deneme bitişi; null = süresiz veya demo */
  denemeBitis: string | null
  dedicatedVeritabani: boolean
  tenantIzolasyonu: 'paylasimli' | 'semDedicated' | 'dedicated'
  tema: SaasTema
  /** Küçük logo; data URL — üretimde CDN */
  logoDataUrl: string | null
  kotlar: {
    maxKullanici: number
    maxKayitBin: number
    maxDepolamaMb: number
  }
  /** Paket modülü açık mı */
  modulAcik: Record<SaasPaketModulu, boolean>
  abonelikNotu: string
  sihirbazAdim: number
  sihirbazTamam: boolean
}

export const STRATEJI_SAAS_KAPSAM: { madde: string; urunKonumu: string }[] = [
  {
    madde: 'Çok kiracılı SaaS mimarisi',
    urunKonumu: 'Tenant kimliği + izolasyon modeli (demo yerel)',
  },
  {
    madde: 'Dedicated veritabanı opsiyonu',
    urunKonumu: 'Kurumsal planda semDedicated / dedicated seçenekleri',
  },
  { madde: 'Tenant izolasyonu', urunKonumu: 'Veri ve log ayrımı (üretimde şema veya DB)' },
  { madde: 'Veri yedekleme durumu', urunKonumu: 'Dışa aktarma + yedek politikası metni' },
  { madde: 'İlk kurulum sihirbazı', urunKonumu: 'Adım adım kurulum sekmesi' },
  { madde: 'Tema seçimi', urunKonumu: 'Mint / nötr / koyu — üst seviye tema sınıfı' },
  { madde: 'Logo yükleme', urunKonumu: 'Data URL önizleme (CDN’e taşınır)' },
  { madde: 'Belge format ayarları', urunKonumu: 'Belge numaraları ve finans modülü' },
  { madde: 'Fiyat tipi kurulumu', urunKonumu: 'Ürün & fiyat modülü' },
  { madde: 'WhatsApp kurulum akışı', urunKonumu: 'WhatsApp merkezi' },
  { madde: 'Paket bazlı modül aç/kapa', urunKonumu: 'Plan + modül anahtarları' },
  { madde: 'Ücretsiz + premium yapı', urunKonumu: 'Plan seçimi ve kota farkları' },
  { madde: 'Abonelik yönetimi', urunKonumu: 'Plan, not alanı; ödeme entegratörü üretimde' },
  { madde: 'Deneme sürümü', urunKonumu: 'Deneme bitiş tarihi alanı' },
  { madde: 'Kullanım kotaları', urunKonumu: 'Kullanıcı / kayıt / depolama limitleri' },
  { madde: 'Tenant loglama', urunKonumu: 'Örnek log satırları (demo)' },
  { madde: 'Tenant performans izleme', urunKonumu: 'Örnek metrikler (demo)' },
  { madde: 'Veri dışa / içe aktarma', urunKonumu: 'Tam CRM JSON yedek' },
  { madde: 'Tenant domain / marka', urunKonumu: 'Alt domain + logo + tema' },
]
