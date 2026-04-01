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

export function OperasyonAyarlariSayfasi() {
  const { depoAyar, depoAyarGuncelle } = useCrm()

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Operasyon ayarları</h1>
        <p className={crmPageDesc}>
          Depo fiş serileri ve teslim sonrası belge tercihleri. İş emirleri
          detayı depo panelinde yönetilir.
        </p>
      </div>

      <form
        className={`${crmCard} space-y-4 p-6`}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          const fd = new FormData(form)
          const yil = Number(fd.get('yil'))
          const esik = Number(fd.get('unutulanEsikSaat'))
          depoAyarGuncelle({
            depoOnek: String(fd.get('depoOnek') ?? '').trim() || depoAyar.depoOnek,
            teslimOnek: String(fd.get('teslimOnek') ?? '').trim() || depoAyar.teslimOnek,
            yil: Number.isFinite(yil) ? yil : depoAyar.yil,
            unutulanEsikSaat: Number.isFinite(esik) ? esik : depoAyar.unutulanEsikSaat,
            teslimSonrasiOtomatikBelge:
              (form.elements.namedItem('teslimSonrasiOtomatikBelge') as HTMLInputElement)
                ?.checked ?? false,
          })
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={crmLabel}>Depo fiş öneki</label>
            <input
              name="depoOnek"
              className={crmInput}
              defaultValue={depoAyar.depoOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Teslim fiş öneki</label>
            <input
              name="teslimOnek"
              className={crmInput}
              defaultValue={depoAyar.teslimOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Numara yılı</label>
            <input
              name="yil"
              type="number"
              className={crmInput}
              defaultValue={depoAyar.yil}
            />
          </div>
          <div>
            <label className={crmLabel}>Unutulan fiş uyarısı (saat)</label>
            <input
              name="unutulanEsikSaat"
              type="number"
              min={1}
              max={168}
              className={crmInput}
              defaultValue={depoAyar.unutulanEsikSaat}
            />
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="teslimSonrasiOtomatikBelge"
            defaultChecked={depoAyar.teslimSonrasiOtomatikBelge}
          />
          Teslim sonrası otomatik belge oluştur
        </label>
        <button type="submit" className={crmPrimaryBtn}>
          Kaydet
        </button>
      </form>

      <div className={`${crmCard} flex flex-wrap gap-2 p-6`}>
        <Link to="/depo" className={crmPrimaryBtn}>
          Depo paneli
        </Link>
        <Link to="/ayarlar/bildirim-whatsapp" className={crmGhostBtn}>
          Operasyon WhatsApp
        </Link>
      </div>
    </div>
  )
}
