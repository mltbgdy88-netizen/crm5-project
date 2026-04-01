/** Ayarlar rotası → başlık, kısa açıklama, profil görseli (gradient + emoji) */
export type AyarlarModulProfil = {
  baslik: string
  aciklama: string
  /** Gradient uç renkleri (SVG) */
  gradyanFrom: string
  gradyanTo: string
  emoji: string
}

const VARSAYILAN: AyarlarModulProfil = {
  baslik: 'Ayarlar',
  aciklama: 'Bu modül için yapılandırma ve politikalar.',
  gradyanFrom: '#0f766e',
  gradyanTo: '#4f46e5',
  emoji: '⚙️',
}

export const AYARLAR_MODUL_PROFIL: Record<string, AyarlarModulProfil> = {
  kurumsal: {
    baslik: 'Kurumsal yönetim',
    aciklama: 'Şirket, kullanıcı ve rol yapılandırması.',
    gradyanFrom: '#1e3a5f',
    gradyanTo: '#0f766e',
    emoji: '🏢',
  },
  'genel-ayarlar': {
    baslik: 'Genel ayarlar',
    aciklama: 'Tahsilat, belge numaraları ve görev otomasyonu.',
    gradyanFrom: '#0f766e',
    gradyanTo: '#14b8a6',
    emoji: '⚙️',
  },
  'firma-bilgileri': {
    baslik: 'Firma bilgileri',
    aciklama: 'Ünvan, vergi, iletişim ve belge üst bilgisi.',
    gradyanFrom: '#334155',
    gradyanTo: '#475569',
    emoji: '🏷️',
  },
  'kullanici-yetki': {
    baslik: 'Kullanıcı ve yetki',
    aciklama: 'Erişim seviyeleri ve onay akışları.',
    gradyanFrom: '#5b21b6',
    gradyanTo: '#7c3aed',
    emoji: '🔐',
  },
  'satis-ayarlari': {
    baslik: 'Satış ayarları',
    aciklama: 'Teklif, sipariş ve hedef kuralları.',
    gradyanFrom: '#b45309',
    gradyanTo: '#ea580c',
    emoji: '📈',
  },
  'finans-ayarlari': {
    baslik: 'Finans ayarları',
    aciklama: 'Tahsilat, vade ve hesap politikaları.',
    gradyanFrom: '#047857',
    gradyanTo: '#0d9488',
    emoji: '💳',
  },
  'operasyon-ayarlari': {
    baslik: 'Operasyon ayarları',
    aciklama: 'Depo, teslimat ve stok eşikleri.',
    gradyanFrom: '#6d28d9',
    gradyanTo: '#2563eb',
    emoji: '📦',
  },
  'bildirim-whatsapp': {
    baslik: 'Bildirim & WhatsApp',
    aciklama: 'Kuyruk, şablon ve gönderim tercihleri.',
    gradyanFrom: '#15803d',
    gradyanTo: '#22c55e',
    emoji: '💬',
  },
  entegrasyon: {
    baslik: 'Entegrasyon',
    aciklama: 'ERP, API ve dış sistem bağlantıları.',
    gradyanFrom: '#4338ca',
    gradyanTo: '#6366f1',
    emoji: '🔌',
  },
  kvkk: {
    baslik: 'KVKK & güvenlik',
    aciklama: 'Rıza, maskeleme ve denetim kayıtları.',
    gradyanFrom: '#991b1b',
    gradyanTo: '#b91c1c',
    emoji: '🛡️',
  },
  belge: {
    baslik: 'Belge & çıktılar',
    aciklama: 'PDF, numara serileri ve şablonlar.',
    gradyanFrom: '#a16207',
    gradyanTo: '#ca8a04',
    emoji: '📄',
  },
  'saas-kurulum': {
    baslik: 'SaaS & kurulum',
    aciklama: 'Tenant, yedek, plan ve kota.',
    gradyanFrom: '#0e7490',
    gradyanTo: '#0891b2',
    emoji: '☁️',
  },
  'kurulum-sihirbazi': {
    baslik: 'Kurulum sihirbazı',
    aciklama: 'İlk kurulum: firma, kullanıcı, finans ve WhatsApp.',
    gradyanFrom: '#0369a1',
    gradyanTo: '#7c3aed',
    emoji: '🧭',
  },
  'yardim-onboarding': {
    baslik: 'Onboarding',
    aciklama: 'İlk adımlar, roller, zaman çizgisi ve kaynaklar.',
    gradyanFrom: '#0369a1',
    gradyanTo: '#0284c7',
    emoji: '📚',
  },
}

export function ayarlarModulProfilAl(pathSegment: string): AyarlarModulProfil {
  return AYARLAR_MODUL_PROFIL[pathSegment] ?? VARSAYILAN
}
