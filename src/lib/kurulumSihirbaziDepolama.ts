const KEY = 'crm5-kurulum-sihirbazi-v1'

export type KurulumSihirbaziDurumu = {
  tamamlandi: boolean
  tamamlanmaZamani: string | null
}

export function kurulumSihirbaziVarsayilan(): KurulumSihirbaziDurumu {
  return { tamamlandi: false, tamamlanmaZamani: null }
}

export function kurulumSihirbaziOku(): KurulumSihirbaziDurumu {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return kurulumSihirbaziVarsayilan()
    const p = JSON.parse(raw) as Partial<KurulumSihirbaziDurumu>
    return {
      ...kurulumSihirbaziVarsayilan(),
      ...p,
    }
  } catch {
    return kurulumSihirbaziVarsayilan()
  }
}

export function kurulumSihirbaziYaz(d: KurulumSihirbaziDurumu): void {
  localStorage.setItem(KEY, JSON.stringify(d))
}

export const KURULUM_SIHIRBAZI_GUNCELLENDI = 'crm5-kurulum-sihirbazi-guncellendi'
