/**
 * §19 Sektörleşebilir dikey modüller — kuluçka / strateji dili.
 * Yerel demo: sektör seçimi ve omurga eşlemesi; üretimde modül paketleri.
 */

export type DikeySektor = {
  id: string
  kisaKod: string
  ad: string
  vurgu: string
  /** Üründe hangi alanlar baskın */
  baskinAlanlar: string[]
}

export const DİKEY_SEKTOURLER: DikeySektor[] = [
  {
    id: 'yapi-malzeme',
    kisaKod: 'YMB',
    ad: 'Yapı malzemesi / bayi ağı',
    vurgu: 'Çok katmanlı bayi fiyatı, bölge kota ve depo transferi.',
    baskinAlanlar: ['Stok & şube', 'Bayi ekstre', 'Toplu sipariş'],
  },
  {
    id: 'mobilya-proje',
    kisaKod: 'MPP',
    ad: 'Mobilya / proje satışı',
    vurgu: 'Proje bazlı teklif, revizyon, montaj ve teslim aşamaları.',
    baskinAlanlar: ['Proje kartı', 'Teklif versiyonu', 'Teslimat takvimi'],
  },
  {
    id: 'elektrik-stok',
    kisaKod: 'EMS',
    ad: 'Elektrik malzemesi / stok yoğun satış',
    vurgu: 'Hızlı satır, seri lot, kritik stok ve hızlı tekrar sipariş.',
    baskinAlanlar: ['Barkod / lot', 'Kritik stok uyarısı', 'Depo iş emri'],
  },
  {
    id: 'tarim-saha',
    kisaKod: 'TSA',
    ad: 'Tarım ekipmanları / saha ağı',
    vurgu: 'Saha temsilcisi, bölge ve sezon kampanyası.',
    baskinAlanlar: ['Saha görevi', 'Bölge müşteri', 'Kampanya segmenti'],
  },
  {
    id: 'yedek-parca',
    kisaKod: 'YPD',
    ad: 'Yedek parça / barkod ve depo akışı',
    vurgu: 'OEM kod, çapraz referans ve depo kırılımı.',
    baskinAlanlar: ['Barkod tarama', 'Çapraz satış', 'Depo arşivi'],
  },
  {
    id: 'medikal-belge',
    kisaKod: 'MDB',
    ad: 'Medikal dağıtım / belge yoğun operasyon',
    vurgu: 'Seri takip, soğuk zincir notu, belge ve ekstre yoğunluğu.',
    baskinAlanlar: ['Belge merkezi', 'Ekstre', 'KVKK & izlenebilirlik'],
  },
  {
    id: 'mimar-santiye',
    kisaKod: 'MSK',
    ad: 'Mimar / şantiye / bayi ilişkisi',
    vurgu: 'Çok paydaşlı proje; mimar, şantiye ve bayi rolleri.',
    baskinAlanlar: ['Kurumsal roller', 'Proje satış', 'Teslim zinciri'],
  },
]

export type SektorOmurgaDurum = {
  /** Öne çıkan dikey id veya özel "karma" */
  oneCikanDikeyId: string | 'karma'
  tedarikciBayiMusteriNotu: string
  emanetKatalogNotu: string
  projeBazliSatisNotu: string
  siparisTeslimTahsilatNotu: string
}

export const STRATEJI_M19_KAPSAM: { madde: string; urunKonumu: string }[] = [
  { madde: 'Yapı malzemesi / bayi ağı', urunKonumu: 'Dikey paket: YMB (şube, bayi, stok)' },
  { madde: 'Mobilya / proje satışı', urunKonumu: 'Dikey paket: MPP (proje, teklif, montaj)' },
  { madde: 'Elektrik malzemesi / stok yoğun satış', urunKonumu: 'Dikey paket: EMS (barkod, depo, kritik stok)' },
  { madde: 'Tarım ekipmanları / saha ağı', urunKonumu: 'Dikey paket: TSA (saha, bölge, kampanya)' },
  { madde: 'Yedek parça / barkod ve depo akışı', urunKonumu: 'Dikey paket: YPD (referans, depo, çapraz satış)' },
  { madde: 'Medikal dağıtım / belge yoğun operasyon', urunKonumu: 'Dikey paket: MDB (belge, ekstre, izlenebilirlik)' },
  { madde: 'Mimar / şantiye / bayi ilişkisi', urunKonumu: 'Dikey paket: MSK (çok paydaş, rol)' },
  { madde: 'Tedarikçi-bayi-müşteri üçgeni', urunKonumu: 'Omurga notu + ERP köprüsü (entegrasyon)' },
  { madde: 'Emanet katalog takibi', urunKonumu: 'Emanet / konsinye katalog alanı (demo not)' },
  { madde: 'Proje bazlı satış', urunKonumu: 'Proje satış notu + teklif/sipariş bağlama' },
  { madde: 'Sipariş + teslim + tahsilat zinciri', urunKonumu: 'Satış arşivi → depo → finans zinciri özeti' },
]
