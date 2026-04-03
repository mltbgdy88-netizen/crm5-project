import { AYARLAR_MODUL_ROTA } from './ayarlarModulRotalar'
import { ayarlarModulProfilAl } from './ayarlarModulProfil'

/** Modül keşif ekranı ve durum rozetleri için merkezi kayıt */
export type ModulDurum =
  | 'aktif'
  | 'gelistirme'
  | 'yonlendirme'
  | 'ornek'
  | 'ic'

export type ModulKayit = {
  id: string
  baslik: string
  aciklama: string
  /** null = yalnızca /kesfet/yakinda/:id üzerinden bilgi */
  path: string | null
  kategoriId: string
  durum: ModulDurum
  emoji: string
  gradyanFrom: string
  gradyanTo: string
}

export type ModulKategoriMeta = {
  id: string
  slug: string
  baslik: string
  aciklama: string
}

export const MODUL_KATEGORILER: ModulKategoriMeta[] = [
  {
    id: 'ozet',
    slug: 'ozet',
    baslik: 'Giriş ve araçlar',
    aciklama: 'Giriş ekranı ve iç ekip araçları.',
  },
  {
    id: 'musteri-satis',
    slug: 'musteri-satis',
    baslik: 'Müşteri ve satış',
    aciklama: 'Cari, fırsat, teklif ve satış arşivi.',
  },
  {
    id: 'urun-operasyon',
    slug: 'urun-operasyon',
    baslik: 'Ürün ve operasyon',
    aciklama: 'Stok, depo, görevler.',
  },
  {
    id: 'finans',
    slug: 'finans',
    baslik: 'Finans ve tahsilat',
    aciklama: 'Ödeme kayıtları ve ekstre.',
  },
  {
    id: 'iletisim-ai',
    slug: 'iletisim-ai',
    baslik: 'İletişim, pazarlama ve yapay zeka',
    aciklama: 'Kampanya, saha, onboarding ve AI katmanı.',
  },
  {
    id: 'kanal-buyume',
    slug: 'kanal-buyume',
    baslik: 'Kanal ve büyüme',
    aciklama: 'Bayi, sektör, mağaza ve e-ticaret merkezleri.',
  },
  {
    id: 'ayarlar',
    slug: 'ayarlar',
    baslik: 'Ayarlar ve uyumluluk',
    aciklama: 'Kurumsal, KVKK, entegrasyon ve SaaS.',
  },
]

/** Ayarlar alt modülleri tam sayfa; keşifte yanıltıcı “geliştirme” rozeti verilmez. */
const GELISTIRME_SEG = new Set<string>()

function ayarlarKayitlari(): ModulKayit[] {
  return AYARLAR_MODUL_ROTA.filter((r) => r.path !== 'yardim-onboarding').map(
    (r) => {
    const p = ayarlarModulProfilAl(r.path)
    const path = `/ayarlar/${r.path}`
    return {
      id: `ayarlar-${r.path}`,
      baslik: r.label,
      aciklama: p.aciklama,
      path,
      kategoriId: 'ayarlar',
      durum: GELISTIRME_SEG.has(r.path) ? 'gelistirme' : 'aktif',
      emoji: p.emoji,
      gradyanFrom: p.gradyanFrom,
      gradyanTo: p.gradyanTo,
    }
  })
}

const CEKIRDEK: ModulKayit[] = [
  {
    id: 'ana-sayfa',
    baslik: 'Ana Sayfa',
    aciklama: 'Uygulama giriş ekranı.',
    path: '/',
    kategoriId: 'ozet',
    durum: 'aktif',
    emoji: '📊',
    gradyanFrom: '#0f766e',
    gradyanTo: '#14b8a6',
  },
  {
    id: 'project-meter',
    baslik: 'Proje ölçer',
    aciklama: 'İç ekip iş akışı ve ilerleme.',
    path: '/project-meter',
    kategoriId: 'ozet',
    durum: 'ic',
    emoji: '📐',
    gradyanFrom: '#475569',
    gradyanTo: '#64748b',
  },
  {
    id: 'musteriler',
    baslik: 'Müşteriler',
    aciklama: 'Cari kartlar ve detay.',
    path: '/musteriler',
    kategoriId: 'musteri-satis',
    durum: 'aktif',
    emoji: '👥',
    gradyanFrom: '#0369a1',
    gradyanTo: '#0284c7',
  },
  {
    id: 'contacts',
    baslik: 'Kişiler',
    aciklama: 'Müşteriye bağlı kişi kayıtları.',
    path: '/contacts',
    kategoriId: 'musteri-satis',
    durum: 'ornek',
    emoji: '📇',
    gradyanFrom: '#64748b',
    gradyanTo: '#94a3b8',
  },
  {
    id: 'companies',
    baslik: 'Firmalar',
    aciklama: 'Kurumsal cari ve şirket özeti.',
    path: '/companies',
    kategoriId: 'musteri-satis',
    durum: 'ornek',
    emoji: '🏢',
    gradyanFrom: '#57534e',
    gradyanTo: '#78716c',
  },
  {
    id: 'deals',
    baslik: 'Fırsatlar',
    aciklama: 'Satış aşamaları ve fırsat takibi.',
    path: '/deals',
    kategoriId: 'musteri-satis',
    durum: 'ornek',
    emoji: '🎯',
    gradyanFrom: '#7c3aed',
    gradyanTo: '#a78bfa',
  },
  {
    id: 'teklifler',
    baslik: 'Teklifler',
    aciklama: 'Teklif oluşturma ve düzenleme.',
    path: '/teklifler',
    kategoriId: 'musteri-satis',
    durum: 'aktif',
    emoji: '📝',
    gradyanFrom: '#b45309',
    gradyanTo: '#ea580c',
  },
  {
    id: 'satis-arsivi',
    baslik: 'Satış arşivi',
    aciklama: 'Sipariş ve satış kayıtları.',
    path: '/satis-arsivi',
    kategoriId: 'musteri-satis',
    durum: 'aktif',
    emoji: '📦',
    gradyanFrom: '#c2410c',
    gradyanTo: '#ea580c',
  },
  {
    id: 'satis-hedefleri',
    baslik: 'Satış hedefleri',
    aciklama: 'Hedef ve gerçekleşen takibi.',
    path: '/satis-hedefleri',
    kategoriId: 'musteri-satis',
    durum: 'aktif',
    emoji: '🎖️',
    gradyanFrom: '#a16207',
    gradyanTo: '#ca8a04',
  },
  {
    id: 'urunler',
    baslik: 'Stok ve ürün',
    aciklama: 'Ürün kartları ve stok hareketleri.',
    path: '/urunler',
    kategoriId: 'urun-operasyon',
    durum: 'aktif',
    emoji: '📦',
    gradyanFrom: '#15803d',
    gradyanTo: '#22c55e',
  },
  {
    id: 'gorevler',
    baslik: 'Görevler',
    aciklama: 'İş takibi ve hatırlatmalar.',
    path: '/gorevler',
    kategoriId: 'urun-operasyon',
    durum: 'aktif',
    emoji: '✅',
    gradyanFrom: '#4338ca',
    gradyanTo: '#6366f1',
  },
  {
    id: 'depo',
    baslik: 'Depo / teslimat',
    aciklama: 'İş emirleri ve sevkiyat.',
    path: '/depo',
    kategoriId: 'urun-operasyon',
    durum: 'aktif',
    emoji: '🚚',
    gradyanFrom: '#6d28d9',
    gradyanTo: '#2563eb',
  },
  {
    id: 'depo-arsivi',
    baslik: 'Depo arşivi',
    aciklama: 'Geçmiş depo kayıtları.',
    path: '/depo-arsivi',
    kategoriId: 'urun-operasyon',
    durum: 'aktif',
    emoji: '📂',
    gradyanFrom: '#5b21b6',
    gradyanTo: '#7c3aed',
  },
  {
    id: 'finans',
    baslik: 'Tahsilat ve finans',
    aciklama: 'Ödeme kayıtları; müşteri ekstresi teklif/satış akışından açılır.',
    path: '/finans',
    kategoriId: 'finans',
    durum: 'aktif',
    emoji: '💳',
    gradyanFrom: '#047857',
    gradyanTo: '#0d9488',
  },
  {
    id: 'odeme-yonlendirme',
    baslik: 'Ödeme yönlendirme',
    aciklama: 'Harici ödeme sayfası; finans ekranından açılır.',
    path: null,
    kategoriId: 'finans',
    durum: 'ic',
    emoji: '🔗',
    gradyanFrom: '#0e7490',
    gradyanTo: '#0891b2',
  },
  {
    id: 'yapay-zeka',
    baslik: 'Yapay zeka',
    aciklama: 'Öneriler ve şablonlar.',
    path: '/yapay-zeka',
    kategoriId: 'iletisim-ai',
    durum: 'aktif',
    emoji: '🤖',
    gradyanFrom: '#5c67f2',
    gradyanTo: '#818cf8',
  },
  {
    id: 'onboarding',
    baslik: 'Onboarding',
    aciklama: 'Başlangıç checklist ve roller.',
    path: '/onboarding',
    kategoriId: 'iletisim-ai',
    durum: 'aktif',
    emoji: '📚',
    gradyanFrom: '#0369a1',
    gradyanTo: '#0284c7',
  },
  {
    id: 'pazarlama',
    baslik: 'Pazarlama ve bağlılık',
    aciklama: 'Kampanya ve segmentasyon.',
    path: '/pazarlama',
    kategoriId: 'iletisim-ai',
    durum: 'aktif',
    emoji: '📣',
    gradyanFrom: '#d97706',
    gradyanTo: '#f59e0b',
  },
  {
    id: 'saha',
    baslik: 'Saha satış',
    aciklama: 'Ziyaret ve rota odaklı süreç.',
    path: '/saha',
    kategoriId: 'iletisim-ai',
    durum: 'aktif',
    emoji: '📍',
    gradyanFrom: '#15803d',
    gradyanTo: '#22c55e',
  },
  {
    id: 'bayi',
    baslik: 'Bayi ve analiz',
    aciklama: 'Bayi performansı ve kota.',
    path: '/bayi',
    kategoriId: 'kanal-buyume',
    durum: 'aktif',
    emoji: '🏪',
    gradyanFrom: '#0369a1',
    gradyanTo: '#0ea5e9',
  },
  {
    id: 'sektor',
    baslik: 'Dikey sektörler',
    aciklama: 'Sektör paketleri ve anlatı.',
    path: '/sektor',
    kategoriId: 'kanal-buyume',
    durum: 'aktif',
    emoji: '🏗️',
    gradyanFrom: '#4f46e5',
    gradyanTo: '#6366f1',
  },
  {
    id: 'perakende',
    baslik: 'Mağaza ve perakende',
    aciklama: 'Showroom ve mağaza deneyimi.',
    path: '/perakende',
    kategoriId: 'kanal-buyume',
    durum: 'aktif',
    emoji: '🛍️',
    gradyanFrom: '#0d9488',
    gradyanTo: '#14b8a6',
  },
  {
    id: 'eticaret',
    baslik: 'E-ticaret',
    aciklama: 'Web sipariş ve kanal birliği.',
    path: '/eticaret',
    kategoriId: 'kanal-buyume',
    durum: 'aktif',
    emoji: '🛒',
    gradyanFrom: '#7c3aed',
    gradyanTo: '#a855f7',
  },
  {
    id: 'planlanan-musteri-portal',
    baslik: 'Müşteri self-servis portalı',
    aciklama: 'Planlanıyor; müşteri süreçleri şimdilik web ve mevcut modüllerden yürütülür.',
    path: null,
    kategoriId: 'musteri-satis',
    durum: 'gelistirme',
    emoji: '🌐',
    gradyanFrom: '#0c4a6e',
    gradyanTo: '#0369a1',
  },
  {
    id: 'planlanan-mobil-saha',
    baslik: 'Mobil saha uygulaması',
    aciklama: 'Yol haritasında; şimdilik web saha ekranı kullanılır.',
    path: null,
    kategoriId: 'iletisim-ai',
    durum: 'gelistirme',
    emoji: '📱',
    gradyanFrom: '#1d4ed8',
    gradyanTo: '#3b82f6',
  },
  {
    id: 'ayarlar-hub',
    baslik: 'Tüm Ayarlar (merkez)',
    aciklama: 'Modül kartları ve arama.',
    path: '/ayarlar',
    kategoriId: 'ayarlar',
    durum: 'aktif',
    emoji: '⚙️',
    gradyanFrom: '#0f766e',
    gradyanTo: '#4f46e5',
  },
]

export const MODUL_KAYITLARI: ModulKayit[] = [
  ...CEKIRDEK,
  ...ayarlarKayitlari(),
]

export function modulKategoriyeGore(kategoriId: string): ModulKayit[] {
  return MODUL_KAYITLARI.filter((m) => m.kategoriId === kategoriId).sort((a, b) =>
    a.baslik.localeCompare(b.baslik, 'tr'),
  )
}

export function modulTumListe(): ModulKayit[] {
  const byPath = new Map<string, ModulKayit>()
  const pathSiz: ModulKayit[] = []
  for (const m of MODUL_KAYITLARI) {
    if (m.path == null) pathSiz.push(m)
    else if (!byPath.has(m.path)) byPath.set(m.path, m)
  }
  return [...byPath.values(), ...pathSiz].sort((a, b) =>
    a.baslik.localeCompare(b.baslik, 'tr'),
  )
}

export function modulKategoriSlugIle(slug: string): ModulKategoriMeta | undefined {
  return MODUL_KATEGORILER.find((k) => k.slug === slug)
}

export function modulIdIle(id: string): ModulKayit | undefined {
  return MODUL_KAYITLARI.find((m) => m.id === id)
}

export function durumEtiket(d: ModulDurum): string {
  switch (d) {
    case 'aktif':
      return 'Aktif'
    case 'gelistirme':
      return 'Yakında'
    case 'yonlendirme':
      return 'Kısayol'
    case 'ornek':
      return 'Önizleme'
    case 'ic':
      return 'İç araç'
    default:
      return d
  }
}
