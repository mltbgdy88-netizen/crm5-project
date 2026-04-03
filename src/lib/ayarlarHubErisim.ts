import type {
  IslemIzinKodu,
  ModulKodu,
  OrgYonetimDurumu,
} from './orgYonetimiTipleri'
import {
  kullaniciIslemErisir,
  kullaniciModulErisir,
} from './orgYonetimiDepolama'

/** Ayarlar hub kartı / alt rota → en az bir modül açıksa erişim */
const AYARLAR_PATH_ICIN_MODULLER: Record<string, ModulKodu[]> = {
  kurumsal: ['kurumsal'],
  'genel-ayarlar': ['kurumsal', 'finans', 'gorev'],
  'firma-bilgileri': ['kurumsal'],
  'kullanici-yetki': ['kurumsal'],
  'satis-ayarlari': ['satis'],
  'finans-ayarlari': ['finans'],
  'operasyon-ayarlari': ['depo'],
  'bildirim-whatsapp': ['whatsapp'],
  entegrasyon: ['entegrasyon'],
  kvkk: ['kurumsal'],
  belge: ['kurumsal'],
  'saas-kurulum': ['kurumsal'],
  'kurulum-sihirbazi': ['ana_sayfa'],
  'yardim-onboarding': ['ana_sayfa'],
}

/** Modül yeterli olsa bile kart gizlenir (işlem izni yoksa) */
const AYARLAR_PATH_ICIN_ISLEM: Partial<Record<string, IslemIzinKodu>> = {
  'finans-ayarlari': 'finans_ayar',
}

export function ayarlarHubPathErisir(
  org: OrgYonetimDurumu,
  path: string,
): boolean {
  const kodlar = AYARLAR_PATH_ICIN_MODULLER[path]
  if (kodlar?.length && !kodlar.some((k) => kullaniciModulErisir(org, k))) {
    return false
  }
  const islem = AYARLAR_PATH_ICIN_ISLEM[path]
  if (islem && !kullaniciIslemErisir(org, islem)) return false
  return true
}
