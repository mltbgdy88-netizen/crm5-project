import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import {
  YETKI_UYARI_STATE_KEY,
  YETKI_YOK_MESAJ,
} from '../lib/yetkiMesajlari'
import {
  kullaniciModulErisir,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import type { ModulKodu } from '../lib/orgYonetimiTipleri'

type Props = {
  children: ReactNode
  modul?: ModulKodu
  modulAny?: ModulKodu[]
}

/** Org + modülGorunur + rolModul; yetkisiz ise ana sayfaya yönlendirir */
export function RequireModul({ modul, modulAny, children }: Props) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const fn = () => setV((x) => x + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, fn)
    window.addEventListener('storage', fn)
    return () => {
      window.removeEventListener(ORG_YONETIM_GUNCELLENDI, fn)
      window.removeEventListener('storage', fn)
    }
  }, [])

  const org = useMemo(() => orgYonetimOku(), [v])
  const ok =
    modulAny?.length
      ? modulAny.some((k) => kullaniciModulErisir(org, k))
      : modul
        ? kullaniciModulErisir(org, modul)
        : true

  if (!ok)
    return (
      <Navigate
        to="/"
        replace
        state={{ [YETKI_UYARI_STATE_KEY]: YETKI_YOK_MESAJ }}
      />
    )
  return <>{children}</>
}
