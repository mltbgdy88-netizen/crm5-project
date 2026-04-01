import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

export function SatisAyarlariSayfasi() {
  const { belgeAyar, belgeAyarGuncelle } = useCrm()

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Satış ayarları</h1>
        <p className={crmPageDesc}>
          Teklif ve satış belge önekleri CRM veri katmanında tutulur. Hedef ve
          arşiv için aşağıdaki bağlantıları kullanın.
        </p>
      </div>

      <form
        className={`${crmCard} space-y-4 p-6`}
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const yil = Number(fd.get('yil'))
          belgeAyarGuncelle({
            teklifOnek: String(fd.get('teklifOnek') ?? '').trim(),
            satisOnek: String(fd.get('satisOnek') ?? '').trim(),
            yil: Number.isFinite(yil) ? yil : belgeAyar.yil,
          })
        }}
      >
        <h2 className="text-base font-semibold text-crm-text">
          Belge numaraları (satış hattı)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={crmLabel}>Teklif öneki</label>
            <input
              name="teklifOnek"
              className={crmInput}
              defaultValue={belgeAyar.teklifOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Satış öneki</label>
            <input
              name="satisOnek"
              className={crmInput}
              defaultValue={belgeAyar.satisOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Numara yılı</label>
            <input
              name="yil"
              type="number"
              className={crmInput}
              defaultValue={belgeAyar.yil}
            />
          </div>
        </div>
        <button type="submit" className={crmPrimaryBtn}>
          Kaydet
        </button>
      </form>

      <div className={`${crmCard} flex flex-wrap gap-2 p-6`}>
        <Link to="/teklifler" className={crmGhostBtn}>
          Teklifler
        </Link>
        <Link to="/satis-arsivi" className={crmGhostBtn}>
          Satış arşivi
        </Link>
        <Link to="/satis-hedefleri" className={crmGhostBtn}>
          Satış hedefleri
        </Link>
        <Link to="/ayarlar/genel-ayarlar" className={crmGhostBtn}>
          Genel ayarlar
        </Link>
      </div>
    </div>
  )
}
