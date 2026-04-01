import type { SaaSDurum, SaasPaketModulu, SaasPlan } from './saasTipleri'
import { PAKET_MODUL_LISTESI } from './saasTipleri'

const KEY = 'crm5-saas-v1'

export const SAAS_GUNCELLENDI = 'saas-guncellendi'

function varsayilanModul(): Record<SaasPaketModulu, boolean> {
  const o = {} as Record<SaasPaketModulu, boolean>
  for (const m of PAKET_MODUL_LISTESI) o[m.id] = false
  return o
}

export function saasVarsayilan(): SaaSDurum {
  const id = `tenant-${crypto.randomUUID().slice(0, 8)}`
  const deneme = new Date()
  deneme.setDate(deneme.getDate() + 14)
  return {
    tenantId: id,
    tenantAd: 'Demo şirket',
    altDomain: 'demo',
    plan: 'ucretsiz',
    denemeBitis: deneme.toISOString(),
    dedicatedVeritabani: false,
    tenantIzolasyonu: 'paylasimli',
    tema: 'mint',
    logoDataUrl: null,
    kotlar: {
      maxKullanici: 5,
      maxKayitBin: 10,
      maxDepolamaMb: 100,
    },
    modulAcik: varsayilanModul(),
    abonelikNotu: '',
    sihirbazAdim: 0,
    sihirbazTamam: false,
  }
}

export function saasOku(): SaaSDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return saasVarsayilan()
    const p = JSON.parse(raw) as Partial<SaaSDurum>
    const b = saasVarsayilan()
    const modulAcik = { ...b.modulAcik, ...p.modulAcik }
    return {
      ...b,
      ...p,
      kotlar: { ...b.kotlar, ...p.kotlar },
      modulAcik,
    }
  } catch {
    return saasVarsayilan()
  }
}

export function saasYaz(d: SaaSDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(SAAS_GUNCELLENDI))
}

export function planaGoreKota(plan: SaasPlan): SaaSDurum['kotlar'] {
  switch (plan) {
    case 'ucretsiz':
      return { maxKullanici: 5, maxKayitBin: 10, maxDepolamaMb: 100 }
    case 'profesyonel':
      return { maxKullanici: 50, maxKayitBin: 500, maxDepolamaMb: 5000 }
    case 'kurumsal':
      return { maxKullanici: 9999, maxKayitBin: 9999, maxDepolamaMb: 100000 }
    default:
      return { maxKullanici: 5, maxKayitBin: 10, maxDepolamaMb: 100 }
  }
}

export function planaGoreModuller(plan: SaasPlan): Record<SaasPaketModulu, boolean> {
  const o = varsayilanModul()
  if (plan === 'profesyonel') {
    o.yapay_zeka = true
    o.gelismis_rapor = true
  }
  if (plan === 'kurumsal') {
    for (const m of PAKET_MODUL_LISTESI) o[m.id] = true
  }
  return o
}
