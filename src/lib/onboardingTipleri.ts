export type OnboardingRol = 'yonetici' | 'temsilci' | 'depocu' | 'muhasebe'

export type OnboardingAdim = {
  id: string
  baslik: string
  aciklama: string
  tamam: boolean
}

export type EgitimIcerik = {
  id: string
  rol: OnboardingRol
  baslik: string
  tip: 'video' | 'kilavuz' | 'senaryo'
  link: string
}

export type OnboardingDurum = {
  aktifRol: OnboardingRol
  hizliBaslangicSihirbaziAcik: boolean
  ilkBesAdim: OnboardingAdim[]
  urunIciYonlendirmeAcik: boolean
  tooltipAcik: boolean
  ornekVeriSetiHazir: boolean
  demoSenaryolari: string[]
  musteriOnboardingAkisi: string
  kurulumKilavuzuLinki: string
  yardimMerkeziLinki: string
  egitimVideolariLinki: string
  rolBazliOnboardingAcik: boolean
  rolEgitimleri: EgitimIcerik[]
}

export const ONBOARDING_ROL_LABEL: Record<OnboardingRol, string> = {
  yonetici: 'Yönetici',
  temsilci: 'Temsilci',
  depocu: 'Depocu',
  muhasebe: 'Muhasebe',
}

export const STRATEJI_O17_KAPSAM: { madde: string; urunKonumu: string }[] = [
  { madde: 'İlk 5 adım rehberi', urunKonumu: 'Kontrol listesi + tamamlanma takibi' },
  { madde: 'Yardım asistanı', urunKonumu: 'Yardım paneli + onboarding merkezi bağları' },
  { madde: 'Ürün içi yönlendirme', urunKonumu: 'Akış anahtarı (tooltip + yönlendirme)' },
  { madde: 'Tooltip’ler', urunKonumu: 'Modül bazlı tooltip kontrolü' },
  { madde: 'Örnek veri seti', urunKonumu: 'Demo veri seti hazır bayrağı + senaryolar' },
  { madde: 'Demo senaryoları', urunKonumu: 'Senaryo listesi' },
  { madde: 'Müşteri onboarding akışı', urunKonumu: 'Adım metni / süreç dokümantasyonu' },
  { madde: 'Kurulum kılavuzu', urunKonumu: 'Kılavuz bağlantısı' },
  { madde: 'Yardım merkezi', urunKonumu: 'Merkez bağlantısı + ürün içi panel' },
  { madde: 'Eğitim videoları', urunKonumu: 'Video listesi / bağlantısı' },
  { madde: 'Rol bazlı onboarding', urunKonumu: 'Rol anahtarı ve içerik eşleme' },
  { madde: 'Temsilci eğitim akışı', urunKonumu: 'Rol: temsilci eğitim kartları' },
  { madde: 'Depocu eğitim akışı', urunKonumu: 'Rol: depocu eğitim kartları' },
  { madde: 'Muhasebe eğitim akışı', urunKonumu: 'Rol: muhasebe eğitim kartları' },
  { madde: 'Hızlı başlangıç sihirbazı', urunKonumu: 'Sihirbaz anahtarı + adım listesi' },
]
