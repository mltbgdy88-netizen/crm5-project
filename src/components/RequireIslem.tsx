import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import {
  kullaniciIslemErisir,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import {
  YETKI_UYARI_STATE_KEY,
  YETKI_YOK_MESAJ,
} from '../lib/yetkiMesajlari'
import type { IslemIzinKodu } from '../lib/orgYonetimiTipleri'

type Props = {
  children: ReactNode
  /** Org `rolIslem` + varsayılan şablon; yetkisiz ise ana sayfaya yönlendirir */
  islem: IslemIzinKodu
}

/** Rota koruması — modül erişiminden ayrı işlem izni (`kullaniciIslemErisir`) */
export function RequireIslem({ islem, children }: Props) {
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
  const ok = kullaniciIslemErisir(org, islem)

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
