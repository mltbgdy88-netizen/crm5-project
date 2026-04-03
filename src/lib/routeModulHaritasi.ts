/**
 * Uygulama rotaları ↔ `RequireModul` / modül matrisi özeti.
 * `App.tsx` ile senkron tutulmalı; tek kaynaklı referans için burayı güncelleyin.
 */
import type { ModulKodu } from './orgYonetimiTipleri'

export type RouteModulSatir = {
  path: string
  /**
   * Ana modül kodu; birden fazlaysa `modulAny` (OR) anlamında sıralı dizi.
   * `null`: Layout dışı veya bu path’te `RequireModul` yok (yönlendirme vb.).
   */
  modul: ModulKodu | readonly ModulKodu[] | null
  aciklama: string
}

/** Tüm anlamlı path kalıpları (yönlendirmeler ve joker ayrı). */
export const ROUTE_MODUL_HARITASI: RouteModulSatir[] = [
  {
    path: '/odemeler/:id',
    modul: null,
    aciklama: 'Ödeme yönlendirme sayfası (tam ekran).',
  },
  { path: '/', modul: 'ana_sayfa', aciklama: 'Ana Sayfa' },
  { path: '/tasarim-ornek', modul: 'ana_sayfa', aciklama: 'Tasarım panosu' },
  { path: '/musteriler', modul: 'musteri', aciklama: 'Müşteri listesi' },
  { path: '/musteriler/:id', modul: 'musteri', aciklama: 'Müşteri detay' },
  { path: '/contacts', modul: 'musteri', aciklama: 'Kişiler' },
  { path: '/companies', modul: 'musteri', aciklama: 'Firmalar' },
  { path: '/deals', modul: 'teklif', aciklama: 'Fırsatlar' },
  { path: '/urunler', modul: 'depo', aciklama: 'Ürün ve stok' },
  { path: '/teklifler', modul: 'teklif', aciklama: 'Teklif listesi' },
  { path: '/teklifler/:id', modul: 'teklif', aciklama: 'Teklif düzenleme' },
  { path: '/hizli-satis', modul: 'teklif', aciklama: 'Hızlı satış' },
  { path: '/satis-arsivi', modul: 'satis', aciklama: 'Sipariş arşivi' },
  { path: '/satis-hedefleri', modul: 'satis', aciklama: 'Satış hedefleri' },
  { path: '/satis-performans', modul: 'satis', aciklama: 'Satış performansı' },
  {
    path: '/whatsapp-siparisler/:id',
    modul: 'whatsapp',
    aciklama: 'WhatsApp sipariş detayı',
  },
  {
    path: '/whatsapp-siparisler',
    modul: 'whatsapp',
    aciklama: 'WhatsApp sipariş listesi',
  },
  { path: '/gorevler', modul: 'gorev', aciklama: 'Görevler' },
  { path: '/yapay-zeka', modul: 'yapay_zeka', aciklama: 'Yapay zeka paneli' },
  { path: '/sesli-asistan', modul: 'yapay_zeka', aciklama: 'Sesli asistan' },
  {
    path: '/entegrasyon',
    modul: null,
    aciklama: 'Navigate → /ayarlar/entegrasyon',
  },
  {
    path: '/kurumsal',
    modul: null,
    aciklama: 'Navigate → /ayarlar/kurumsal',
  },
  { path: '/kvkk', modul: null, aciklama: 'Navigate → /ayarlar/kvkk' },
  { path: '/belge', modul: null, aciklama: 'Navigate → /ayarlar/belge' },
  { path: '/onboarding', modul: 'ana_sayfa', aciklama: 'Onboarding merkezi' },
  {
    path: '/kurulum',
    modul: 'ana_sayfa',
    aciklama: 'Kurulum sihirbazı (/kurulum)',
  },
  { path: '/pazarlama', modul: 'ana_sayfa', aciklama: 'Pazarlama merkezi' },
  { path: '/saha', modul: 'ana_sayfa', aciklama: 'Saha pazarlamacı merkezi' },
  { path: '/bayi', modul: 'ana_sayfa', aciklama: 'Bayi yönetim merkezi' },
  { path: '/sektor', modul: 'ana_sayfa', aciklama: 'Sektör dikey merkezi' },
  {
    path: '/perakende',
    modul: 'ana_sayfa',
    aciklama: 'Perakende mağaza merkezi',
  },
  { path: '/eticaret', modul: 'ana_sayfa', aciklama: 'E-ticaret merkezi' },
  {
    path: '/saas',
    modul: null,
    aciklama: 'Navigate → /ayarlar/saas-kurulum',
  },
  {
    path: '/ayarlar',
    modul: ['kurumsal', 'entegrasyon', 'whatsapp', 'finans'],
    aciklama: 'Ayarlar hub (modulAny)',
  },
  {
    path: '/ayarlar/kurumsal',
    modul: 'kurumsal',
    aciklama: 'Kurumsal yönetim',
  },
  {
    path: '/ayarlar/genel-ayarlar',
    modul: ['kurumsal', 'finans', 'gorev'],
    aciklama: 'Genel ayarlar (modulAny)',
  },
  {
    path: '/ayarlar/firma-bilgileri',
    modul: 'kurumsal',
    aciklama: 'Firma bilgileri',
  },
  {
    path: '/ayarlar/kullanici-yetki',
    modul: 'kurumsal',
    aciklama: 'Kullanıcı ve yetki (daraltılmış kurumsal)',
  },
  {
    path: '/ayarlar/satis-ayarlari',
    modul: 'satis',
    aciklama: 'Satış ayarları',
  },
  {
    path: '/ayarlar/finans-ayarlari',
    modul: 'finans',
    aciklama: 'Finans ayarları; ek: RequireIslem finans_ayar',
  },
  {
    path: '/ayarlar/operasyon-ayarlari',
    modul: 'depo',
    aciklama: 'Operasyon / depo ayarları',
  },
  {
    path: '/ayarlar/bildirim-whatsapp',
    modul: 'whatsapp',
    aciklama: 'WhatsApp merkezi',
  },
  {
    path: '/ayarlar/entegrasyon',
    modul: 'entegrasyon',
    aciklama: 'Entegrasyon merkezi',
  },
  { path: '/ayarlar/kvkk', modul: 'kurumsal', aciklama: 'KVKK ve güven' },
  {
    path: '/ayarlar/belge',
    modul: 'kurumsal',
    aciklama: 'Belge çıktı merkezi',
  },
  {
    path: '/ayarlar/saas-kurulum',
    modul: 'kurumsal',
    aciklama: 'SaaS / kurulum merkezi',
  },
  {
    path: '/ayarlar/kurulum-sihirbazi',
    modul: 'ana_sayfa',
    aciklama: 'Kurulum sihirbazı (ayarlar alt rotası)',
  },
  {
    path: '/ayarlar/yardim-onboarding',
    modul: null,
    aciklama: 'Navigate → /onboarding',
  },
  {
    path: '/whatsapp',
    modul: null,
    aciklama: 'Navigate → /ayarlar/bildirim-whatsapp',
  },
  { path: '/finans', modul: 'finans', aciklama: 'Tahsilat ve finans' },
  {
    path: '/finans/ekstre/:musteriId',
    modul: 'finans',
    aciklama: 'Müşteri ekstresi',
  },
  { path: '/depo', modul: 'depo', aciklama: 'Depo hazırlık listesi' },
  {
    path: '/depo/:id',
    modul: 'depo',
    aciklama: 'Depo iş emri detay / teslim',
  },
  { path: '/depo-arsivi', modul: 'depo', aciklama: 'Depo arşivi' },
  {
    path: '/tedarik',
    modul: 'depo',
    aciklama: 'Tedarik özeti (yerel tedarikçi listesi)',
  },
  {
    path: '/project-meter',
    modul: 'ana_sayfa',
    aciklama: 'İş akış metrajı (Layout’ta ek rol süzgeci olabilir)',
  },
  { path: '/kesfet', modul: 'ana_sayfa', aciklama: 'Modül keşfet' },
  {
    path: '/kesfet/kategori/:slug',
    modul: 'ana_sayfa',
    aciklama: 'Keşfet kategori',
  },
  {
    path: '/kesfet/yakinda/:modulId',
    modul: 'ana_sayfa',
    aciklama: 'Yakında modül sayfası',
  },
  {
    path: '/*',
    modul: null,
    aciklama: 'Layout içi bilinmeyen path → ana sayfaya Navigate',
  },
]
