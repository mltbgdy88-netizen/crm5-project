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

export function FinansAyarlariSayfasi() {
  const { finansAyar, finansGenelAyarGuncelle } = useCrm()

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Finans ayarları</h1>
        <p className={crmPageDesc}>
          Tahsilat onay eşiği, vade uyarısı ve fiş önekleri. Tam tahsilat
          işlemleri finans ekranından yapılır.
        </p>
      </div>

      <form
        className={`${crmCard} space-y-4 p-6`}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          const fd = new FormData(form)
          const esik = Number(fd.get('tahsilatOnayEsigi'))
          const vade = Number(fd.get('vadeUyariGun'))
          const mkb =
            (form.elements.namedItem('otomatikMakbuz') as HTMLInputElement)
              ?.checked ?? false
          finansGenelAyarGuncelle({
            tahsilatOnayEsigi: Number.isFinite(esik) ? esik : 0,
            vadeUyariGun: Number.isFinite(vade) ? vade : 7,
            otomatikMakbuz: mkb,
            tahsilatOnek: String(fd.get('tahsilatOnek') ?? '').trim() || finansAyar.tahsilatOnek,
            makbuzOnek: String(fd.get('makbuzOnek') ?? '').trim() || finansAyar.makbuzOnek,
          })
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={crmLabel}>Finansal onay eşiği (₺)</label>
            <input
              name="tahsilatOnayEsigi"
              type="number"
              min={0}
              className={crmInput}
              defaultValue={finansAyar.tahsilatOnayEsigi}
            />
          </div>
          <div>
            <label className={crmLabel}>Vade hatırlatma (gün)</label>
            <input
              name="vadeUyariGun"
              type="number"
              min={1}
              max={90}
              className={crmInput}
              defaultValue={finansAyar.vadeUyariGun}
            />
          </div>
          <div>
            <label className={crmLabel}>Tahsilat fiş öneki</label>
            <input
              name="tahsilatOnek"
              className={crmInput}
              defaultValue={finansAyar.tahsilatOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Makbuz öneki</label>
            <input
              name="makbuzOnek"
              className={crmInput}
              defaultValue={finansAyar.makbuzOnek}
            />
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="otomatikMakbuz"
            defaultChecked={finansAyar.otomatikMakbuz}
          />
          Onaylı tahsilatta makbuz penceresini aç
        </label>
        <button type="submit" className={crmPrimaryBtn}>
          Kaydet
        </button>
      </form>

      <div className={`${crmCard} flex flex-wrap gap-2 p-6`}>
        <Link to="/finans" className={crmPrimaryBtn}>
          Tahsilat ekranı
        </Link>
        <Link to="/ayarlar/genel-ayarlar" className={crmGhostBtn}>
          Genel ayarlar
        </Link>
      </div>
    </div>
  )
}
