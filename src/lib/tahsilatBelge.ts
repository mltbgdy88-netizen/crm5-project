import type { FinansAyar } from '../types'

export function varsayilanFinansAyar(): FinansAyar {
  const yil = new Date().getFullYear()
  return {
    tahsilatOnayEsigi: 50000,
    otomatikMakbuz: true,
    vadeUyariGun: 7,
    sonTahsilatFisSira: 0,
    tahsilatOnek: 'THS',
    makbuzOnek: 'MKB',
    sonMakbuzSira: 0,
    yil,
  }
}

export function sonrakiTahsilatNo(
  ayar: FinansAyar,
): { fisNo: string; makbuzNo: string; ayar: FinansAyar } {
  const buYil = new Date().getFullYear()
  let next = { ...ayar }
  if (next.yil !== buYil) {
    next = {
      ...next,
      yil: buYil,
      sonTahsilatFisSira: 0,
      sonMakbuzSira: 0,
    }
  }
  const fs = next.sonTahsilatFisSira + 1
  const mb = next.sonMakbuzSira + 1
  const fisNo = `${next.tahsilatOnek}-${next.yil}-${String(fs).padStart(5, '0')}`
  const makbuzNo = `${next.makbuzOnek}-${next.yil}-${String(mb).padStart(5, '0')}`
  return {
    fisNo,
    makbuzNo,
    ayar: {
      ...next,
      sonTahsilatFisSira: fs,
      sonMakbuzSira: mb,
    },
  }
}
