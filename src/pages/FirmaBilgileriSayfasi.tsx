import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SirketBilgileriFormu } from '../components/SirketBilgileriFormu'
import {
  orgYonetimOku,
  orgYonetimYaz,
} from '../lib/orgYonetimiDepolama'
import type { OrgYonetimDurumu } from '../lib/orgYonetimiTipleri'
import {
  crmCard,
  crmGhostBtn,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

export function FirmaBilgileriSayfasi() {
  const [org, setOrg] = useState<OrgYonetimDurumu>(() => orgYonetimOku())
  const [kaydedildi, setKaydedildi] = useState(false)

  useEffect(() => {
    orgYonetimYaz(org)
  }, [org])

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    orgYonetimYaz(org)
    setKaydedildi(true)
    window.setTimeout(() => setKaydedildi(false), 2500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Firma bilgileri</h1>
        <p className={crmPageDesc}>
          Ticari kimlik ve iletişim bilgileri yerel olarak saklanır. Kullanıcı,
          rol ve şube yönetimi için{' '}
          <Link to="/ayarlar/kurumsal" className="text-[#237078] hover:underline">
            Kurumsal yönetim
          </Link>{' '}
          ekranını kullanın.
        </p>
      </div>

      <form onSubmit={kaydet} className={`${crmCard} space-y-5 p-6`}>
        <SirketBilgileriFormu
          sirket={org.sirket}
          onPatch={(p) =>
            setOrg((d) => ({ ...d, sirket: { ...d.sirket, ...p } }))
          }
        />
        <div className="flex flex-wrap items-center gap-3 border-t border-crm-border pt-4">
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
          {kaydedildi ? (
            <span className="text-sm text-emerald-700">Kaydedildi.</span>
          ) : null}
          <Link to="/ayarlar/kurumsal" className={crmGhostBtn}>
            Kurumsal yönetim
          </Link>
        </div>
      </form>
    </div>
  )
}
