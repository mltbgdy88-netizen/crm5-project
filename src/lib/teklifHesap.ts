import type { TeklifKalem } from '../types'

export function kalemSatirNet(k: TeklifKalem): number {
  const brut = k.miktar * k.birimFiyat
  return round2(brut * (1 - k.iskontoYuzde / 100))
}

export function teklifAraToplamKdvHaric(
  kalemler: TeklifKalem[],
  genelIskontoYuzde: number,
): number {
  const satirlar = kalemler.reduce((s, k) => s + kalemSatirNet(k), 0)
  return round2(satirlar * (1 - genelIskontoYuzde / 100))
}

export function kdvBol(araKdvHaric: number, kdvOrani: number) {
  const kdvTutari = round2(araKdvHaric * (kdvOrani / 100))
  const genelToplam = round2(araKdvHaric + kdvTutari)
  return { araToplam: araKdvHaric, kdvTutari, genelToplam }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}
