/** Ayarlar alt rotaları — menü, hub kartları ve profil eşlemesi için tek kaynak */
export const AYARLAR_MODUL_ROTA: { path: string; label: string }[] = [
  { path: 'kurumsal', label: 'Kurumsal' },
  { path: 'genel-ayarlar', label: 'Genel Ayarlar' },
  { path: 'firma-bilgileri', label: 'Firma Bilgileri' },
  { path: 'kullanici-yetki', label: 'Kullanıcı ve Yetki' },
  { path: 'satis-ayarlari', label: 'Satış Ayarları' },
  { path: 'finans-ayarlari', label: 'Finans Ayarları' },
  { path: 'operasyon-ayarlari', label: 'Operasyon Ayarları' },
  { path: 'bildirim-whatsapp', label: 'Bildirim & WhatsApp' },
  { path: 'entegrasyon', label: 'Entegrasyon Ayarları' },
  { path: 'kvkk', label: 'KVKK & Güvenlik' },
  { path: 'belge', label: 'Belge & Çıktılar' },
  { path: 'saas-kurulum', label: 'SaaS & Kurulum' },
  { path: 'kurulum-sihirbazi', label: 'Kurulum Sihirbazı' },
  { path: 'yardim-onboarding', label: 'Onboarding' },
]

export const AYARLAR_MODUL_PATHLERI = AYARLAR_MODUL_ROTA.map((r) => r.path)
