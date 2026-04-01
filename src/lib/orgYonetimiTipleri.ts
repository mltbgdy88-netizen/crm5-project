/**
 * §13 Kullanıcı, yetki ve şirket — kurumsal ölçeklenebilirlik modeli.
 * Yerel demo: tarayıcıda saklanır; üretimde SSO / sunucu oturumu ile değiştirilir.
 */

export type SistemRolu = 'yonetici' | 'mudur' | 'muhasebeci' | 'personel'

export const SISTEM_ROL_LABEL: Record<SistemRolu, string> = {
  yonetici: 'Yönetici',
  mudur: 'Müdür',
  muhasebeci: 'Muhasebeci',
  personel: 'Personel',
}

/** Sol menü / üst modül kodları — görünürlük matrisi için */
export type ModulKodu =
  | 'ana_sayfa'
  | 'musteri'
  | 'satis'
  | 'finans'
  | 'depo'
  | 'teklif'
  | 'whatsapp'
  | 'gorev'
  | 'yapay_zeka'
  | 'entegrasyon'
  | 'kurumsal'

export const MODUL_LISTESI: { kod: ModulKodu; label: string }[] = [
  { kod: 'ana_sayfa', label: 'Ana Sayfa' },
  { kod: 'musteri', label: 'Müşteriler' },
  { kod: 'satis', label: 'Satış (arşiv, hedef)' },
  { kod: 'finans', label: 'Tahsilat & finans' },
  { kod: 'depo', label: 'Depo / teslimat' },
  { kod: 'teklif', label: 'Teklifler' },
  { kod: 'whatsapp', label: 'WhatsApp' },
  { kod: 'gorev', label: 'Görevler' },
  { kod: 'yapay_zeka', label: 'Yapay zeka' },
  { kod: 'entegrasyon', label: 'Entegrasyon' },
  { kod: 'kurumsal', label: 'Kurumsal yönetim' },
]

/** İşlem bazlı izin anahtarları */
export type IslemIzinKodu =
  | 'tahsilat_kayit'
  | 'tahsilat_onay'
  | 'teklif_onay'
  | 'fiyat_degistir'
  | 'stok_duzenle'
  | 'musteri_sil'
  | 'finans_ayar'

export const ISLEM_IZIN_LISTESI: { kod: IslemIzinKodu; label: string }[] = [
  { kod: 'tahsilat_kayit', label: 'Tahsilat kaydı oluşturma' },
  { kod: 'tahsilat_onay', label: 'Yüksek tutarlı tahsilat onayı' },
  { kod: 'teklif_onay', label: 'Teklif onay adımları (yönetim)' },
  { kod: 'fiyat_degistir', label: 'Toplu / liste fiyat değişimi' },
  { kod: 'stok_duzenle', label: 'Stok giriş-çıkış / düzeltme' },
  { kod: 'musteri_sil', label: 'Müşteri silme' },
  { kod: 'finans_ayar', label: 'Finans genel ayarları' },
]

export type SubeKaydi = {
  id: string
  kod: string
  ad: string
}

export type OrgKullanici = {
  id: string
  ad: string
  email: string
  rol: SistemRolu
  /** Boş = tüm şubeler (yonetici) veya merkez */
  subeId: string | null
  aktif: boolean
  olusturma: string
}

export type AktiviteKaydi = {
  id: string
  zaman: string
  kullaniciId: string
  eylem: string
  detay: string
}

/** Sunum — §13 madde karşılığı */
export const STRATEJI_KURUMSAL_KAPSAM: { madde: string; urunKonumu: string }[] =
  [
    {
      madde: 'Kullanıcı yönetimi',
      urunKonumu: 'Kullanıcı listesi, ekleme, rol ve şube ataması',
    },
    {
      madde: 'Rol bazlı yetki',
      urunKonumu: 'Rol → modül ve işlem matrisi (yerel şablon)',
    },
    {
      madde: 'Yönetici / müdür / muhasebeci / personel',
      urunKonumu: 'SistemRolu + varsayılan izin setleri',
    },
    {
      madde: 'İşlem bazlı izin',
      urunKonumu: 'Tahsilat onay, fiyat, stok, müşteri sil vb.',
    },
    {
      madde: 'Modül bazlı görünürlük',
      urunKonumu: 'Global modül anahtarları + rol kesişimi',
    },
    {
      madde: 'Şirket bilgileri',
      urunKonumu: 'Ticari ünvan, vergi, iletişim (bu ekran)',
    },
    {
      madde: 'Genel / satış / tahsilat / stok-depo / bildirim-WhatsApp / belge',
      urunKonumu: 'İlgili modül sayfaları + CRM veri ayarları',
    },
    {
      madde: 'Şube bazlı yetki',
      urunKonumu: 'Şube kartı + kullanıcıya subeId',
    },
    {
      madde: 'Aktivite geçmişi',
      urunKonumu: 'Yerel aktivite günlüğü (demo)',
    },
    {
      madde: 'Oturum ve cihaz',
      urunKonumu: 'Demo göstergesi; üretimde SSO / cihaz kaydı',
    },
    {
      madde: 'Onay mekanizmaları',
      urunKonumu: 'Finans eşiği + teklif onay akışı (mevcut modüller)',
    },
    {
      madde: 'Çok kullanıcılı ekip',
      urunKonumu: 'Rol ve şube modeli; sunucu senkronu ile ölçeklenir',
    },
  ]

export type OrgSirketBilgisi = {
  ticariUnvan: string
  vergiNo: string
  vergiDairesi: string
  telefon: string
  eposta: string
  adres: string
  /** Fiş / teklif üst metin alanı (yerel) */
  belgeUstBaslik: string
  /** Küçük logo; üretimde CDN */
  logoDataUrl: string
}

export type OrgYonetimDurumu = {
  sirket: OrgSirketBilgisi
  subeler: SubeKaydi[]
  kullanicilar: OrgKullanici[]
  /** Modül bazlı görünürlük (global şablon; roller ile kesişir) */
  modulGorunur: Record<ModulKodu, boolean>
  /** Rol → modül okuma */
  rolModul: Record<SistemRolu, Record<ModulKodu, boolean>>
  /** Rol → işlem izinleri */
  rolIslem: Record<SistemRolu, Partial<Record<IslemIzinKodu, boolean>>>
  aktivite: AktiviteKaydi[]
  /** Demo oturum — üretimde sunucu oturumu */
  oturum: {
    aktifKullaniciId: string | null
    cihazEtiketi: string
  }
}
