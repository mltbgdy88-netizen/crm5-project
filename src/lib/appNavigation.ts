import { aktifOrgKullanicisi, kullaniciModulErisir } from './orgYonetimiDepolama'
import type { ModulKodu, OrgYonetimDurumu, SistemRolu } from './orgYonetimiTipleri'

export type AppNavItem = {
  to: string
  label: string
  modul?: ModulKodu
  /** En az biri açıksa göster */
  modulAny?: ModulKodu[]
  roller?: SistemRolu[]
  end?: boolean
}

export type AppNavGroup = {
  id: string
  label: string
  items: AppNavItem[]
}

/** Sol menü — kısa, gruplu; rol + modül matrisi ile filtrelenir */
export const APP_NAV_GROUPS: AppNavGroup[] = [
  {
    id: 'bugun',
    label: 'Bugün',
    items: [
      { to: '/', label: 'Ana Sayfa', modul: 'ana_sayfa', end: true },
      { to: '/tasarim-ornek', label: 'Tasarım panosu', modul: 'ana_sayfa' },
    ],
  },
  {
    id: 'satis',
    label: 'Satış ve müşteri',
    items: [
      { to: '/teklifler', label: 'Teklif ve satış', modul: 'teklif' },
      { to: '/hizli-satis', label: 'Hızlı satış', modul: 'teklif' },
      { to: '/musteriler', label: 'Müşteriler', modul: 'musteri' },
      { to: '/satis-arsivi', label: 'Siparişler', modul: 'satis' },
      { to: '/satis-performans', label: 'Satış performansı', modul: 'satis' },
      { to: '/satis-hedefleri', label: 'Hedefler', modul: 'satis' },
    ],
  },
  {
    id: 'operasyon',
    label: 'Stok ve depo',
    items: [
      { to: '/urunler', label: 'Ürün ve stok', modul: 'depo' },
      { to: '/depo', label: 'Depo hazırlık', modul: 'depo' },
      { to: '/depo-arsivi', label: 'Depo arşivi', modul: 'depo' },
      { to: '/tedarik', label: 'Tedarik', modul: 'depo' },
    ],
  },
  {
    id: 'finans',
    label: 'Tahsilat',
    items: [{ to: '/finans', label: 'Finans', modul: 'finans' }],
  },
  {
    id: 'iletisim',
    label: 'İletişim ve işler',
    items: [
      {
        to: '/ayarlar/bildirim-whatsapp',
        label: 'WhatsApp',
        modul: 'whatsapp',
      },
      {
        to: '/whatsapp-siparisler',
        label: 'WhatsApp siparişleri',
        modul: 'whatsapp',
      },
      { to: '/gorevler', label: 'Görevler', modul: 'gorev' },
      { to: '/yapay-zeka', label: 'Yardımcılar', modul: 'yapay_zeka' },
      { to: '/sesli-asistan', label: 'Sesli asistan', modul: 'yapay_zeka' },
      { to: '/kesfet', label: 'Tüm modüller', modul: 'ana_sayfa', end: true },
      {
        to: '/project-meter',
        label: 'İş akış metrajı',
        roller: ['yonetici', 'mudur'],
      },
    ],
  },
  {
    id: 'sistem',
    label: 'Şirket',
    items: [
      {
        to: '/ayarlar',
        label: 'Ayarlar',
        modulAny: ['kurumsal', 'entegrasyon', 'whatsapp', 'finans'],
        end: true,
      },
    ],
  },
]

function ogeGorunur(org: OrgYonetimDurumu, item: AppNavItem): boolean {
  const u = aktifOrgKullanicisi(org)
  if (item.roller?.length) {
    if (!u || !item.roller.includes(u.rol)) return false
  }
  if (item.modulAny?.length) {
    return item.modulAny.some((k) => kullaniciModulErisir(org, k))
  }
  if (item.modul) {
    return kullaniciModulErisir(org, item.modul)
  }
  return true
}

export function appNavGroupsFiltreli(org: OrgYonetimDurumu): AppNavGroup[] {
  return APP_NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => ogeGorunur(org, i)),
  })).filter((g) => g.items.length > 0)
}
