import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GorevKutusuOzet } from '../components/GorevKutusuOzet'
import {
  KURULUM_SIHIRBAZI_GUNCELLENDI,
  kurulumSihirbaziOku,
} from '../lib/kurulumSihirbaziDepolama'
import { crmGhostBtn, crmPageTitle } from '../ui/crmUi'

export function AnaSayfa() {
  const [kurulumTamam, setKurulumTamam] = useState(
    () => kurulumSihirbaziOku().tamamlandi,
  )

  useEffect(() => {
    function yenile() {
      setKurulumTamam(kurulumSihirbaziOku().tamamlandi)
    }
    window.addEventListener(KURULUM_SIHIRBAZI_GUNCELLENDI, yenile)
    window.addEventListener('storage', yenile)
    return () => {
      window.removeEventListener(KURULUM_SIHIRBAZI_GUNCELLENDI, yenile)
      window.removeEventListener('storage', yenile)
    }
  }, [])

  return (
    <div className="space-y-6">
      <h1 className={crmPageTitle}>Ana Sayfa</h1>

      {!kurulumTamam ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <strong>Kurulum sihirbazı:</strong> Firmayı ve temel tercihleri birkaç
          adımda tamamlayın.{' '}
          <Link
            to="/kurulum"
            className="font-semibold text-[#237078] underline-offset-2 hover:underline"
          >
            Başlat
          </Link>
        </div>
      ) : null}

      <GorevKutusuOzet />

      <div className="flex flex-wrap gap-2">
        <Link to="/ayarlar" className={crmGhostBtn}>
          Ayarlar merkezi
        </Link>
        <Link to="/project-meter" className={crmGhostBtn}>
          İş Akış Metresi
        </Link>
      </div>
    </div>
  )
}
