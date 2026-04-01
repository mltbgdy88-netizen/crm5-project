import { Link, Navigate, useParams } from 'react-router-dom'
import { modulIdIle } from '../lib/modulRegistry'
import { crmCard, crmGhostBtn, crmPrimaryBtn } from '../ui/crmUi'

export function ModulYakindaPage() {
  const { modulId } = useParams<{ modulId: string }>()
  const m = modulId ? modulIdIle(modulId) : undefined

  if (m?.path) {
    return <Navigate to={m.path} replace />
  }

  return (
    <div className="flex min-h-full flex-col bg-crm-canvas px-4 py-10 sm:px-8">
      <div className={`${crmCard} mx-auto max-w-lg p-8 text-center`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">
          Modül erişimi
        </p>
        <h1 className="mt-2 text-xl font-bold text-crm-text">
          {m ? m.baslik : 'Kayıt bulunamadı'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-crm-muted">
          {m
            ? m.aciklama
            : 'Bu modül tanımlayıcısı kayıtta yok veya henüz bir sayfaya bağlanmadı.'}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/kesfet" className={crmPrimaryBtn}>
            Tüm modüllere dön
          </Link>
          <Link to="/" className={crmGhostBtn}>
            Ana Sayfa
          </Link>
        </div>
      </div>
    </div>
  )
}
