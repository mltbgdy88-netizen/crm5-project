export type Company = {
  id: string
  name: string
  industry: string
  website: string
  createdAt: string
}

export type YetkiliBilgi = {
  ad: string
  soyad: string
  email: string
  telefon: string
  unvan: string
}

export type MusteriAdres = {
  id: string
  baslik: string
  tip: 'fatura' | 'teslimat' | 'genel'
  konumEtiketi: string
  ulke: string
  il: string
  ilce: string
  adresSatiri: string
  postaKodu: string
}

export type MagazaSube = {
  id: string
  ad: string
  kod: string
  not: string
}

export type MusteriHareketTur =
  | 'not'
  | 'gorusme'
  | 'teklif'
  | 'siparis'
  | 'tahsilat'
  | 'whatsapp'
  | 'teslimat'
  | 'diger'

export type MusteriHareket = {
  id: string
  tarih: string
  tur: MusteriHareketTur
  baslik: string
  aciklama: string
}

export type MusteriOzet = {
  sonSatisTarihi: string
  sonTahsilatTarihi: string
  acikSiparisSayisi: number
  acikBakiye: number
  kullanilanFiyatTipi: string
  sonGorusmeTarihi: string
  sonTeklifTarihi: string
  sonWhatsappTarihi: string
}

export type MusteriTipi = 'bireysel' | 'kurumsal' | 'bayi' | 'toptan' | 'diger'

export type MusteriSinif = 'bayi' | 'usta' | 'mimar' | 'magaza' | 'diger'

export type MusteriSicaklik = 'sicak' | 'soguk' | 'notr'

export type YasamAsamasi = 'aday' | 'aktif' | 'pasif' | 'kayip'

export type MusteriTeslimatTercihi = {
  /** Örn. “Hafta içi 14–17”, “Önce aransın” */
  tercihMetni: string
  teslimatAdresId: string | null
}

export type Musteri = {
  id: string
  createdAt: string
  updatedAt: string
  unvan: string
  musteriTipi: MusteriTipi
  segment: string
  siniflandirma: MusteriSinif
  sicaklik: MusteriSicaklik
  riskSkoru: number
  etiketler: string[]
  ozelAlanlar: Record<string, string>
  /** Harici sistem alanı → yerel alan kodu */
  alanEslestirme: Record<string, string>
  vergiNo: string
  vergiDairesi: string
  tcKimlik: string
  anaYetkili: YetkiliBilgi | null
  muhasebeYetkilisi: YetkiliBilgi | null
  satinAlmaYetkilisi: YetkiliBilgi | null
  subeler: MagazaSube[]
  adresler: MusteriAdres[]
  webSitesi: string
  notlar: string
  yasamAsamasi: YasamAsamasi
  ozet: MusteriOzet
  hareketler: MusteriHareket[]
  /** 0 = limit yok. Açık bakiye bu tutarı aşınca uyarı. */
  cariRiskLimiti: number
  teslimatTercihleri: MusteriTeslimatTercihi
}

export const MUSTERI_TIPI_LABEL: Record<MusteriTipi, string> = {
  bireysel: 'Bireysel',
  kurumsal: 'Kurumsal',
  bayi: 'Bayi',
  toptan: 'Toptan',
  diger: 'Diğer',
}

export const MUSTERI_SINIF_LABEL: Record<MusteriSinif, string> = {
  bayi: 'Bayi',
  usta: 'Usta',
  mimar: 'Mimar',
  magaza: 'Mağaza',
  diger: 'Diğer',
}

export const MUSTERI_SICAKLIK_LABEL: Record<MusteriSicaklik, string> = {
  sicak: 'Sıcak',
  soguk: 'Soğuk',
  notr: 'Nötr',
}

export const YASAM_ASAMASI_LABEL: Record<YasamAsamasi, string> = {
  aday: 'Aday',
  aktif: 'Aktif',
  pasif: 'Pasif',
  kayip: 'Kayıp',
}

export const HAREKET_TUR_LABEL: Record<MusteriHareketTur, string> = {
  not: 'Not',
  gorusme: 'Görüşme',
  teklif: 'Teklif',
  siparis: 'Sipariş',
  tahsilat: 'Tahsilat',
  whatsapp: 'WhatsApp',
  teslimat: 'Teslimat',
  diger: 'Diğer',
}

export type DepoSiparisDurum =
  | 'bekliyor'
  | 'hazirlaniyor'
  | 'hazir'
  | 'yolda'
  | 'teslim_edildi'
  | 'iptal'

export type SevkOnceligi = 'dusuk' | 'normal' | 'yuksek' | 'acil'

export const DEPO_DURUM_LABEL: Record<DepoSiparisDurum, string> = {
  bekliyor: 'Bekliyor',
  hazirlaniyor: 'Hazırlanıyor',
  hazir: 'Hazır',
  yolda: 'Yolda',
  teslim_edildi: 'Teslim edildi',
  iptal: 'İptal',
}

export const SEVK_ONCELIK_LABEL: Record<SevkOnceligi, string> = {
  dusuk: 'Düşük',
  normal: 'Normal',
  yuksek: 'Yüksek',
  acil: 'Acil',
}

/** Satış → depo kuyruğu (ürün teslim / depo fişi iş emri) */
export type DepoIsEmri = {
  id: string
  satisId: string
  musteriId: string
  createdAt: string
  updatedAt: string
  depoFisNo: string
  /** Teslim anında veya öncesinde atanır */
  teslimFisNo: string
  durum: DepoSiparisDurum
  hazirlamaSirasi: number
  sevkOnceligi: SevkOnceligi
  planlananTeslimat: string
  teslimPersoneli: string
  sevkiyatNotlari: string
  depoIcNot: string
  /** Depocu listesini açana kadar vurgula */
  yeniBildirim: boolean
  eksikHazirlama: boolean
  teslimKanitiNot: string
  teslimFotografDataUrl: string
  teslimImzaDataUrl: string
  teslimGerceklesmeTarihi: string
}

export type DepoAyar = {
  depoOnek: string
  teslimOnek: string
  sonDepoSira: number
  sonTeslimSira: number
  yil: number
  /** Bekliyor / hazır için saat aşımı uyarısı */
  unutulanEsikSaat: number
  teslimSonrasiOtomatikBelge: boolean
}

export const ADRES_TIP_LABEL: Record<MusteriAdres['tip'], string> = {
  fatura: 'Fatura adresi',
  teslimat: 'Teslimat adresi',
  genel: 'Genel adres',
}

export type Contact = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  companyId: string | null
  /** Omurga müşteri kartı */
  customerId: string | null
  notes: string
  createdAt: string
}

export type DealStage = 'lead' | 'qualified' | 'proposal' | 'won' | 'lost'

export type Deal = {
  id: string
  title: string
  value: number
  stage: DealStage
  contactId: string | null
  companyId: string | null
  customerId: string | null
  createdAt: string
}

/** ——— Ürün & fiyat ——— */
export type UrunHareketTur =
  | 'giris'
  | 'cikis'
  | 'duzeltme'
  | 'transfer'
  | 'fiyat'
  | 'not'

/** Ürün kartı / stok geçmişi (son hareketler) */
export type UrunHareket = {
  id: string
  at: string
  tur: UrunHareketTur
  miktar: number
  depoKodu: string
  aciklama: string
  oncekiListeFiyat?: number
  yeniListeFiyat?: number
}

export type UrunVaryant = {
  id: string
  ad: string
  /** Ana koda ek (örn. "-KRM-M") */
  kodEk: string
  barkod: string
  stokMiktar: number
  /** Ana liste fiyatına ek (±) */
  listeFiyatiFark: number
}

export type DepoStokSatir = {
  depoKodu: string
  miktar: number
}

export type Urun = {
  id: string
  kod: string
  ad: string
  birim: string
  listeFiyati: number
  kdvOrani: number
  sikKullanilan: boolean
  aktif: boolean
  barkod: string
  rafKodu: string
  /** Ürün grubu (kategori); kategori fiyatı eşlemesi için */
  urunGrubu: string
  stokMiktar: number
  kritikStok: number
  tedarikSuresiGun: number
  /** Ayrı kart ise üst ürün; stok ağacı */
  anaUrunId: string | null
  varyantlar: UrunVaryant[]
  stokDepolar: DepoStokSatir[]
  kartGecmisi: UrunHareket[]
}

/** Fiyat listesi / kanal adı (bayi listesi, kampanya vb.) */
export type FiyatTipi = {
  id: string
  ad: string
  sira: number
}

/** Grup + müşteri tipi ile sabit birim fiyat */
export type KategoriFiyat = {
  id: string
  urunGrubu: string
  musteriTipi: MusteriTipi
  birimFiyat: number
  fiyatTipiId: string | null
}

/** Müşteri tipine göre satır fiyatı (özel liste) */
export type TipBazliFiyat = {
  id: string
  urunId: string
  musteriTipi: MusteriTipi
  birimFiyat: number
  ozelListe: boolean
  /** İstenirse belirli fiyat tipi satırına bağlanır */
  fiyatTipiId: string | null
}

/** ——— Teklif & satış ——— */
export type TeklifDurum =
  | 'taslak'
  | 'gonderildi'
  | 'onay_bekliyor'
  | 'onaylandi'
  | 'reddedildi'
  | 'iptal'
  | 'satisa_donustu'

export type OnayAdimDurum = 'beklemede' | 'onaylandi' | 'reddedildi'

export type TeklifOnayAdimi = {
  id: string
  sira: number
  rolAdi: string
  durum: OnayAdimDurum
  tarih?: string
  not?: string
}

export type TeklifKalem = {
  id: string
  urunId: string
  miktar: number
  birimFiyat: number
  iskontoYuzde: number
  manuelFiyat: boolean
  satirNotu: string
}

export type TeklifRevizyon = {
  id: string
  tarih: string
  aciklama: string
  kalemler: TeklifKalem[]
  genelIskontoYuzde: number
  araToplam: number
}

export type Teklif = {
  id: string
  teklifNo: string
  createdAt: string
  updatedAt: string
  musteriId: string
  saticiAdi: string
  durum: TeklifDurum
  kalemler: TeklifKalem[]
  genelIskontoYuzde: number
  kdvOrani: number
  notlar: string
  sablonId: string | null
  onayAdimlari: TeklifOnayAdimi[]
  revizyonlar: TeklifRevizyon[]
  /** Satış akışı: temsilcinin işaretlediği sıcak fırsat (müşteri sıcaklığından bağımsız). */
  sicakFirsat: boolean
  /** Tahmini kapanış olasılığı %0–100. */
  kapanisOlasiligiYuzde: number
}

export type TeklifSablon = {
  id: string
  ad: string
  varsayilanNot: string
  varsayilanKalemler: { urunId: string; miktar: number }[]
  varsayilanOnayRolleri: string[]
}

export type SatisOdemeDurumu = 'bekliyor' | 'kismi' | 'tamam'

export type Satis = {
  id: string
  satisNo: string
  createdAt: string
  musteriId: string
  teklifId: string | null
  saticiAdi: string
  kalemler: TeklifKalem[]
  genelIskontoYuzde: number
  kdvOrani: number
  araToplam: number
  kdvTutari: number
  genelToplam: number
  notlar: string
  vadeTarihi: string
  faturalandi: boolean
  odenenTutar: number
  odemeDurumu: SatisOdemeDurumu
}

/** Satış siparişi kaynağı (shadow SalesOrder ile eşleşir). */
export type SalesOrderSource = 'manuel' | 'hizli_satis' | 'whatsapp'

/** Sipariş satırı; TeklifKalem ile aynı alan seti (gölge senkron). */
export type SalesOrderLine = {
  id: string
  urunId: string
  miktar: number
  birimFiyat: number
  iskontoYuzde: number
  manuelFiyat: boolean
  satirNotu: string
}

/**
 * Birinci sınıf sipariş omurgası (gölge yazım).
 * `legacySatisId` mevcut Satis.id ile bire bir eşlenir.
 */
export type SalesOrder = {
  id: string
  legacySatisId: string
  source: SalesOrderSource
  createdAt: string
  musteriId: string
  teklifId: string | null
  satisNo: string
  kalemler: SalesOrderLine[]
  genelIskontoYuzde: number
  kdvOrani: number
  araToplam: number
  kdvTutari: number
  genelToplam: number
}

/** Sipariş satırı stok rezervi (taahhüt; fiili stok hareketi değil). */
export type StockReservationDurum = 'aktif' | 'tuketildi' | 'serbest'

export type StockReservation = {
  id: string
  salesOrderId: string
  salesOrderLineId: string
  urunId: string
  miktar: number
  durum: StockReservationDurum
  createdAt: string
}

/** Teslim / sevk belgesi yaşam durumu */
export type DeliveryNoteStatus =
  | 'taslak'
  | 'hazir'
  | 'yolda'
  | 'teslim_edildi'
  | 'iptal'

export type DeliveryNoteLine = {
  id: string
  salesOrderLineId: string
  urunId: string
  miktar: number
  aciklama: string
}

/** Siparişe bağlı teslim fişi omurgası (gölge; Aşama A sadece model). */
export type DeliveryNote = {
  id: string
  deliveryNo: string
  salesOrderId: string
  legacySatisId: string
  /** İlgili depo iş emri; henüz bağlanmadan null kalabilir. */
  depoIsEmriId: string | null
  status: DeliveryNoteStatus
  createdAt: string
  plannedAt: string
  deliveredAt: string
  deliveredBy: string
  recipientName: string
  proofNote: string
  proofPhotoDataUrl: string
  proofSignDataUrl: string
  lines: DeliveryNoteLine[]
}

export type TahsilatKanali =
  | 'nakit'
  | 'havale'
  | 'kredi_karti'
  | 'pos'
  | 'cari'
  | 'diger'

export type TahsilatOnayDurumu =
  | 'onaylandi'
  | 'finans_onayi_bekliyor'
  | 'reddedildi'

export type TahsilatFisi = {
  id: string
  fisNo: string
  makbuzNo: string
  createdAt: string
  musteriId: string
  /** Satışa mahsup; boşsa genel cari ödeme */
  satisId: string | null
  tutar: number
  kanal: TahsilatKanali
  aciklama: string
  temsilciAdi: string
  onayDurumu: TahsilatOnayDurumu
  yonlendirmeUrl: string
  odemeLinkiKullanildi: boolean
}

/** Tahsilatın siparişlere dağıtılmış satırı (çoklu mahsup omurgası). */
export type PaymentAllocation = {
  id: string
  tahsilatId: string
  salesOrderId: string
  /** Geçiş köprüsü: mevcut Satis.id ile ilişki. */
  legacySatisId: string | null
  allocatedAmount: number
  createdAt: string
  note: string
  source: 'legacy_auto' | 'manual' | 'rule'
}

export const TAHSILAT_KANAL_LABEL: Record<TahsilatKanali, string> = {
  nakit: 'Nakit',
  havale: 'Havale / EFT',
  kredi_karti: 'Kredi kartı',
  pos: 'POS / sanal POS',
  cari: 'Cari mahsup',
  diger: 'Diğer',
}

/** Tahsilat fiş / makbuz no + onay eşiği */
export type FinansAyar = {
  tahsilatOnayEsigi: number
  otomatikMakbuz: boolean
  vadeUyariGun: number
  tahsilatOnek: string
  makbuzOnek: string
  sonTahsilatFisSira: number
  sonMakbuzSira: number
  yil: number
}

export type SatisHedefi = {
  id: string
  saticiAdi: string
  yil: number
  ay: number
  hedefTutar: number
}

/** {ONEK}-{YIL}-{SIRA} */
export type BelgeNumaraAyar = {
  teklifOnek: string
  satisOnek: string
  sonTeklifSira: number
  sonSatisSira: number
  yil: number
}

export const TEKLIF_DURUM_LABEL: Record<TeklifDurum, string> = {
  taslak: 'Taslak',
  gonderildi: 'Gönderildi',
  onay_bekliyor: 'Onay bekliyor',
  onaylandi: 'Onaylandı',
  reddedildi: 'Reddedildi',
  iptal: 'İptal',
  satisa_donustu: 'Satışa dönüştü',
}

/** WhatsApp mesaj şablonu (CRM; köprü servisi kuyruğu ile eşleşir) */
export type WhatsappSablonTur =
  | 'satis_fis'
  | 'tahsilat_makbuz'
  | 'teslim_belge'
  | 'ekstre'
  | 'stok_fiyat'
  | 'bakiye'
  | 'siparis'
  | 'odeme_linki'
  | 'hatirlatma'
  | 'kampanya'
  | 'durum'
  | 'operasyon'
  | 'genel'

export type WhatsappSablon = {
  id: string
  ad: string
  tur: WhatsappSablonTur
  /** Örn. {{musteri}} {{tutar}} {{belge}} {{temsilci}} {{link}} */
  govde: string
  sira: number
  aktif: boolean
}

/** Otomasyon bayrakları — köprü (whatsapp-web.js) aktifken kuyruğa düşer */
export type WhatsappOtomasyonAyar = {
  /** Şirket hattı — ülke kodu ile rakamlar (örn. 905551112233) */
  sirketWaTelefon: string
  satisSonrasiFisKuyruga: boolean
  tahsilatSonrasiMakbuzKuyruga: boolean
  teslimSonrasiBelgeKuyruga: boolean
  islemSonrasiEkstreKuyruga: boolean
  depoOperasyonBildirim: boolean
  musteriDurumGuncelleme: boolean
}

export type WhatsappKuyrukKaydi = {
  id: string
  createdAt: string
  musteriId: string | null
  hedefTelefon: string
  tur: WhatsappSablonTur | 'otomatik'
  metin: string
  durum: 'bekliyor' | 'gonderildi' | 'iptal'
  kaynak: 'crm_el' | 'otomasyon'
}

/** Köprü / manuel girişle oluşan WhatsApp sipariş talebi (onay öncesi). */
export type WhatsappSiparisDurumu =
  | 'bekliyor'
  | 'onaylandi'
  | 'reddedildi'
  | 'iptal'

export type WhatsappSiparisTalebi = {
  id: string
  createdAt: string
  /** Şimdilik yalnızca WhatsApp kanalı */
  kaynak: 'whatsapp'
  hedefTelefon: string
  musteriId: string | null
  hamMetin: string
  kalemler: TeklifKalem[]
  durum: WhatsappSiparisDurumu
  not: string
  /**
   * İç kullanıcı “Ödeme iste” işaretlediğinde doldurulur (ISO).
   * Gerçek ödeme linki / mesaj gönderimi bu sürümde yok.
   */
  odemeIstendiAt: string | null
}

export const WHATSAPP_SIPARIS_DURUM_LABEL: Record<WhatsappSiparisDurumu, string> =
  {
    bekliyor: 'Bekliyor',
    onaylandi: 'Onaylandı',
    reddedildi: 'Reddedildi',
    iptal: 'İptal',
  }

export const WHATSAPP_SABLON_TUR_LABEL: Record<WhatsappSablonTur, string> = {
  satis_fis: 'Satış / fiş',
  tahsilat_makbuz: 'Tahsilat / makbuz',
  teslim_belge: 'Teslim belgesi',
  ekstre: 'Ekstre / özet',
  stok_fiyat: 'Stok & fiyat',
  bakiye: 'Bakiye',
  siparis: 'Sipariş',
  odeme_linki: 'Ödeme linki',
  hatirlatma: 'Hatırlatma',
  kampanya: 'Kampanya',
  durum: 'Durum güncellemesi',
  operasyon: 'Depo / operasyon',
  genel: 'Genel',
}

/** ——— Görev & iş takibi ——— */
export type GorevOnceligi = 'dusuk' | 'normal' | 'yuksek' | 'acil'

export type GorevDurum = 'bekliyor' | 'devam' | 'tamamlandi' | 'iptal'

export type GorevTur =
  | 'genel'
  | 'musteri'
  | 'satis'
  | 'tahsilat'
  | 'teslim'
  | 'teklif_takip'
  | 'memnuniyet'
  | 'otomatik_vade'

export type GorevNot = {
  id: string
  yazar: string
  metin: string
  createdAt: string
}

export type Gorev = {
  id: string
  baslik: string
  aciklama: string
  /** Atanan (ekip üyesi adı — yerel CRM) */
  atananKisi: string
  olusturanKisi: string
  oncelik: GorevOnceligi
  durum: GorevDurum
  /** Son teslim tarihi (YYYY-MM-DD veya ISO) */
  sonTarih: string
  /** Hatırlatma günü (YYYY-MM-DD) */
  hatirlatmaTarihi: string
  tur: GorevTur
  musteriId: string | null
  satisId: string | null
  teklifId: string | null
  depoIsEmriId: string | null
  tahsilatId: string | null
  /** İş akışı: adım etiketi (örn. Onay) */
  checkpointEtiket: string
  /** Geçerli adım (1 tabanlı) */
  checkpointSira: number
  /** Toplam adım; 0 = checkpoint yok */
  checkpointToplam: number
  tamamlanmaTarihi: string | null
  createdAt: string
  updatedAt: string
  ekipNotlari: GorevNot[]
}

export type GorevAyar = {
  /** Vadesi geçen satışlar için tahsilat görevi */
  vadeGecikmeOtomatik: boolean
  /**
   * Teklif gönderildi/onaylandı sonrası arama görevi.
   * -1 = kapalı; ≥0 = son tarih bugün + N gün
   */
  teklifSonrasiAramaGun: number
  /**
   * Teslim sonrası memnuniyet araması.
   * -1 = kapalı; ≥0 = son tarih bugün + N gün
   */
  teslimSonrasiMemnuniyetGun: number
  /** Görev durumu değişince tarayıcı bildirimi */
  durumBildirimi: boolean
}

export const GOREV_ONCELIK_LABEL: Record<GorevOnceligi, string> = {
  dusuk: 'Düşük',
  normal: 'Normal',
  yuksek: 'Yüksek',
  acil: 'Acil',
}

export const GOREV_DURUM_LABEL: Record<GorevDurum, string> = {
  bekliyor: 'Bekliyor',
  devam: 'Devam ediyor',
  tamamlandi: 'Tamamlandı',
  iptal: 'İptal',
}

export const GOREV_TUR_LABEL: Record<GorevTur, string> = {
  genel: 'Genel',
  musteri: 'Müşteri',
  satis: 'Satış',
  tahsilat: 'Tahsilat',
  teslim: 'Teslim',
  teklif_takip: 'Teklif takip',
  memnuniyet: 'Memnuniyet',
  otomatik_vade: 'Vade / tahsilat',
}

/** Kök veri meta bilgisi (şema sürümü, kiracı, şube). */
/** Yerel tedarikçi kartı (ERP yok; ilk sürüm). */
export type Tedarikci = {
  id: string
  ad: string
  not: string
}

export type CrmDataMeta = {
  /** Persistence şema sürümü; migrasyon zinciri bunu artırır. */
  schemaVersion: number
  /** Yerel tek kiracı için sabit varsayılan; ileride auth ile değişebilir. */
  tenantId: string
  /** Opsiyonel şube; çok şubeli senaryoda kullanılır. */
  branchId: string | null
}

export type CrmData = {
  meta: CrmDataMeta
  companies: Company[]
  customers: Musteri[]
  contacts: Contact[]
  deals: Deal[]
  urunler: Urun[]
  fiyatTipleri: FiyatTipi[]
  kategoriFiyatlari: KategoriFiyat[]
  tipFiyatlari: TipBazliFiyat[]
  teklifSablonlari: TeklifSablon[]
  teklifler: Teklif[]
  satislar: Satis[]
  /** Tekliften / ileride hızlı satış vb. ile oluşan gölge siparişler */
  salesOrders: SalesOrder[]
  /** Satır bazlı stok ayırma (gölge; stokMiktar / hareket dokunulmaz) */
  stockReservations: StockReservation[]
  /** Teslim / sevk belgeleri */
  deliveryNotes: DeliveryNote[]
  /** Tahsilatların siparişlere dağıtımı (çoklu mahsup omurgası) */
  paymentAllocations: PaymentAllocation[]
  satisHedefleri: SatisHedefi[]
  belgeAyar: BelgeNumaraAyar
  tahsilatlar: TahsilatFisi[]
  finansAyar: FinansAyar
  depoIslemleri: DepoIsEmri[]
  depoAyar: DepoAyar
  whatsappSablonlar: WhatsappSablon[]
  whatsappOtomasyon: WhatsappOtomasyonAyar
  whatsappKuyruk: WhatsappKuyrukKaydi[]
  /** WhatsApp üzerinden gelen sipariş talepleri (iç onay öncesi). */
  whatsappSiparisTalepleri: WhatsappSiparisTalebi[]
  gorevler: Gorev[]
  gorevAyar: GorevAyar
  tedarikciler: Tedarikci[]
}

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  lead: 'Potansiyel',
  qualified: 'Nitelikli',
  proposal: 'Teklif',
  won: 'Kazanıldı',
  lost: 'Kaybedildi',
}

export function bosYetkili(): YetkiliBilgi {
  return { ad: '', soyad: '', email: '', telefon: '', unvan: '' }
}
