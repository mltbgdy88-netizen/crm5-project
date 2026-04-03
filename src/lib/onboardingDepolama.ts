import type { EgitimIcerik, OnboardingDurum } from './onboardingTipleri'

const KEY = 'crm5-onboarding-v1'
const LOG_KEY = 'crm5-onboarding-log-v1'

export const ONBOARDING_GUNCELLENDI = 'onboarding-guncellendi'

export type OnboardingLogSatiri = {
  t: string
  olay: string
  detay: string
}

export function onboardingVarsayilan(): OnboardingDurum {
  return {
    aktifRol: 'yonetici',
    hizliBaslangicSihirbaziAcik: true,
    ilkBesAdim: [
      {
        id: 'o-1',
        baslik: 'Firma kimliği ve logo',
        aciklama: 'SaaS kurulum merkezinde tema/logo ayarlarını tamamlayın.',
        tamam: false,
      },
      {
        id: 'o-2',
        baslik: 'Müşteri ve ürün örnek seti',
        aciklama: 'Ayarlar → Veri kartından örnek paket yükleyerek listeleri doldurun.',
        tamam: false,
      },
      {
        id: 'o-3',
        baslik: 'İlk teklif akışı',
        aciklama: 'Teklif oluşturup belge çıktısı ve iletim kanalını test edin.',
        tamam: false,
      },
      {
        id: 'o-4',
        baslik: 'Tahsilat ve finans kontrolü',
        aciklama: 'Finans panelinde günlük özet ve ödeme akışını doğrulayın.',
        tamam: false,
      },
      {
        id: 'o-5',
        baslik: 'Rol bazlı erişim',
        aciklama: 'Kurumsal yönetimde kullanıcı rol matrisi atamalarını yapın.',
        tamam: false,
      },
    ],
    urunIciYonlendirmeAcik: true,
    tooltipAcik: true,
    ornekVeriSetiHazir: false,
    demoSenaryolari: [
      'Sıfırdan müşteri kartı → teklif → sipariş → tahsilat',
      'Kritik stok uyarısı → satın alma kararı',
      'Geciken tahsilat → müşteri risk değerlendirmesi',
    ],
    musteriOnboardingAkisi:
      'Kickoff → veri toplama → kurulum → eğitim → canlıya geçiş → 30 gün takip',
    kurulumKilavuzuLinki: 'https://docs.example.com/crm5/kurulum',
    yardimMerkeziLinki: 'https://docs.example.com/crm5/yardim',
    egitimVideolariLinki: 'https://docs.example.com/crm5/egitim-videolari',
    rolBazliOnboardingAcik: true,
    rolEgitimleri: varsayilanRolEgitimleri(),
  }
}

function varsayilanRolEgitimleri(): EgitimIcerik[] {
  return [
    {
      id: 'e-yon-1',
      rol: 'yonetici',
      baslik: 'Yönetici: ana sayfa ve KPI okuma',
      tip: 'video',
      link: 'https://docs.example.com/crm5/video/yonetici-kpi',
    },
    {
      id: 'e-tem-1',
      rol: 'temsilci',
      baslik: 'Temsilci: müşteri, teklif ve takip rutini',
      tip: 'kilavuz',
      link: 'https://docs.example.com/crm5/kilavuz/temsilci-rutin',
    },
    {
      id: 'e-dep-1',
      rol: 'depocu',
      baslik: 'Depocu: iş emri, sevk ve teslim',
      tip: 'video',
      link: 'https://docs.example.com/crm5/video/depo-akis',
    },
    {
      id: 'e-muh-1',
      rol: 'muhasebe',
      baslik: 'Muhasebe: tahsilat, ekstre ve mutabakat',
      tip: 'senaryo',
      link: 'https://docs.example.com/crm5/senaryo/muhasebe-mutabakat',
    },
  ]
}

export function onboardingOku(): OnboardingDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return onboardingVarsayilan()
    const p = JSON.parse(raw) as Partial<OnboardingDurum>
    const b = onboardingVarsayilan()
    return {
      ...b,
      ...p,
      ilkBesAdim: Array.isArray(p.ilkBesAdim) ? p.ilkBesAdim : b.ilkBesAdim,
      demoSenaryolari: Array.isArray(p.demoSenaryolari)
        ? p.demoSenaryolari
        : b.demoSenaryolari,
      rolEgitimleri: Array.isArray(p.rolEgitimleri) ? p.rolEgitimleri : b.rolEgitimleri,
    }
  } catch {
    return onboardingVarsayilan()
  }
}

export function onboardingYaz(v: OnboardingDurum): void {
  localStorage.setItem(KEY, JSON.stringify(v))
  window.dispatchEvent(new Event(ONBOARDING_GUNCELLENDI))
}

export function onboardingLogOku(): OnboardingLogSatiri[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const a = JSON.parse(raw) as unknown
    return Array.isArray(a) ? (a as OnboardingLogSatiri[]) : []
  } catch {
    return []
  }
}

export function onboardingLogEkle(olay: string, detay: string): void {
  const satir: OnboardingLogSatiri = {
    t: new Date().toISOString(),
    olay,
    detay,
  }
  localStorage.setItem(LOG_KEY, JSON.stringify([satir, ...onboardingLogOku()].slice(0, 100)))
  window.dispatchEvent(new Event(ONBOARDING_GUNCELLENDI))
}
