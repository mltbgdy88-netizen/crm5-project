import type { AyarlarModulProfil } from './ayarlarModulProfil'

export type AyarlarKategori = {
  id: string
  label: string
  /** null = tüm modüller */
  pathFiltre: string[] | null
}

export const AYARLAR_KATEGORILER: AyarlarKategori[] = [
  { id: 'tumu', label: 'Tümü', pathFiltre: null },
  {
    id: 'kurumsal-guvenlik',
    label: 'Kurumsal & güvenlik',
    pathFiltre: [
      'kurumsal',
      'genel-ayarlar',
      'firma-bilgileri',
      'kullanici-yetki',
      'kvkk',
    ],
  },
  {
    id: 'satis-finans',
    label: 'Satış & finans',
    pathFiltre: ['satis-ayarlari', 'finans-ayarlari'],
  },
  {
    id: 'operasyon-iletisim',
    label: 'Operasyon & iletişim',
    pathFiltre: ['operasyon-ayarlari', 'bildirim-whatsapp', 'entegrasyon'],
  },
  {
    id: 'belge-sistem',
    label: 'Belge & sistem',
    pathFiltre: [
      'belge',
      'saas-kurulum',
      'kurulum-sihirbazi',
      'yardim-onboarding',
    ],
  },
]

export function ayarlarKategoriModulleri(
  kategoriId: string,
  tumPathler: { path: string }[],
): string[] {
  const kat = AYARLAR_KATEGORILER.find((k) => k.id === kategoriId)
  const paths = tumPathler.map((x) => x.path)
  if (!kat?.pathFiltre) return paths
  return paths.filter((p) => kat.pathFiltre!.includes(p))
}

export function ayarlarAramaEslesir(
  q: string,
  path: string,
  profil: AyarlarModulProfil,
): boolean {
  const s = q.trim().toLocaleLowerCase('tr')
  if (!s) return true
  const haystack = `${profil.baslik} ${profil.aciklama} ${path}`.toLocaleLowerCase('tr')
  return haystack.includes(s)
}
