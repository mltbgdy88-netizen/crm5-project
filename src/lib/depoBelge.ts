import type { DepoAyar } from '../types'

export function varsayilanDepoAyar(): DepoAyar {
  const yil = new Date().getFullYear()
  return {
    depoOnek: 'DEP',
    teslimOnek: 'TLS',
    sonDepoSira: 0,
    sonTeslimSira: 0,
    yil,
    unutulanEsikSaat: 24,
    teslimSonrasiOtomatikBelge: true,
  }
}

export function sonrakiDepoFisNo(
  ayar: DepoAyar,
): { fisNo: string; ayar: DepoAyar } {
  const buYil = new Date().getFullYear()
  let next = { ...ayar }
  if (next.yil !== buYil) {
    next = { ...next, yil: buYil, sonDepoSira: 0, sonTeslimSira: 0 }
  }
  const s = next.sonDepoSira + 1
  const fisNo = `${next.depoOnek}-${next.yil}-${String(s).padStart(5, '0')}`
  return { fisNo, ayar: { ...next, sonDepoSira: s } }
}

export function sonrakiTeslimFisNo(
  ayar: DepoAyar,
): { fisNo: string; ayar: DepoAyar } {
  const buYil = new Date().getFullYear()
  let next = { ...ayar }
  if (next.yil !== buYil) {
    next = { ...next, yil: buYil, sonDepoSira: 0, sonTeslimSira: 0 }
  }
  const s = next.sonTeslimSira + 1
  const fisNo = `${next.teslimOnek}-${next.yil}-${String(s).padStart(5, '0')}`
  return { fisNo, ayar: { ...next, sonTeslimSira: s } }
}
