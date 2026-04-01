import type { BelgeNumaraAyar } from '../types'

export function varsayilanBelgeAyar(): BelgeNumaraAyar {
  const yil = new Date().getFullYear()
  return {
    teklifOnek: 'TKL',
    satisOnek: 'SAT',
    sonTeklifSira: 0,
    sonSatisSira: 0,
    yil,
  }
}

export function sonrakiBelgeNo(
  ayar: BelgeNumaraAyar,
  tur: 'teklif' | 'satis',
): { belgeNo: string; ayar: BelgeNumaraAyar } {
  const buYil = new Date().getFullYear()
  let next: BelgeNumaraAyar = { ...ayar }
  if (next.yil !== buYil) {
    next = {
      ...next,
      yil: buYil,
      sonTeklifSira: 0,
      sonSatisSira: 0,
    }
  }
  if (tur === 'teklif') {
    const sira = next.sonTeklifSira + 1
    const belgeNo = `${next.teklifOnek}-${next.yil}-${String(sira).padStart(5, '0')}`
    return {
      belgeNo,
      ayar: { ...next, sonTeklifSira: sira },
    }
  }
  const sira = next.sonSatisSira + 1
  const belgeNo = `${next.satisOnek}-${next.yil}-${String(sira).padStart(5, '0')}`
  return {
    belgeNo,
    ayar: { ...next, sonSatisSira: sira },
  }
}
