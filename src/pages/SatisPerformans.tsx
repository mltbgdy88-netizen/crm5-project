import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SatisHedefOzetTablosu } from '../components/SatisHedefOzetTablosu'
import { useCrm } from '../context/CrmContext'
import {
  hedefGerceklesmeYuzdeAy,
  satisToplamAy,
  tahsilatToplamAy,
  temsilciSayisiAy,
} from '../lib/crmOzet'
import { tutarFormatla } from '../lib/format'
import {
  crmCard,
  crmInput,
  crmLabel,
  crmLink,
  crmPageDesc,
  crmPageTitle,
} from '../ui/crmUi'

export function SatisPerformans() {
  const { satislar, satisHedefleri, tahsilatlar, deleteSatisHedefi } = useCrm()
  const [yil, setYil] = useState(String(new Date().getFullYear()))
  const [ay, setAy] = useState(String(new Date().getMonth() + 1))

  const y = Number(yil) || new Date().getFullYear()
  const a = Math.min(12, Math.max(1, Number(ay) || 1))

  const ozet = useMemo(() => {
    return {
      satisAy: satisToplamAy(satislar, y, a),
      hedefYuzde: hedefGerceklesmeYuzdeAy(satislar, satisHedefleri, y, a),
      temsilci: temsilciSayisiAy(satislar, y, a),
      tahsilatAy: tahsilatToplamAy(tahsilatlar, y, a),
    }
  }, [satislar, satisHedefleri, tahsilatlar, y, a])

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Satış performansı</h1>
        <p className={crmPageDesc}>
          Seçili ay için satış ve onaylı tahsilat özeti; hedef tablosu{' '}
          <Link to="/satis-hedefleri" className={crmLink}>
            Hedefler
          </Link>{' '}
          ile aynı kaynaktan hesaplanır.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm">
        <div className="w-24">
          <label className={crmLabel}>Yıl</label>
          <input
            className={crmInput}
            value={yil}
            onChange={(e) => setYil(e.target.value)}
          />
        </div>
        <div className="w-20">
          <label className={crmLabel}>Ay</label>
          <input
            type="number"
            min={1}
            max={12}
            className={crmInput}
            value={ay}
            onChange={(e) => setAy(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${crmCard} p-4`}>
          <p className="text-xs font-medium text-crm-muted">Toplam satış (ay)</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-crm-text">
            {tutarFormatla(ozet.satisAy)}
          </p>
        </div>
        <div className={`${crmCard} p-4`}>
          <p className="text-xs font-medium text-crm-muted">
            Hedef gerçekleşme (aylık hedef toplamına göre)
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-crm-text">
            %{ozet.hedefYuzde}
          </p>
        </div>
        <div className={`${crmCard} p-4`}>
          <p className="text-xs font-medium text-crm-muted">
            Temsilci sayısı (satış kaydı olan)
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-crm-text">
            {ozet.temsilci}
          </p>
        </div>
        <div className={`${crmCard} p-4`}>
          <p className="text-xs font-medium text-crm-muted">
            Onaylı tahsilat (ay)
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-crm-text">
            {tutarFormatla(ozet.tahsilatAy)}
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-crm-text">
          Hedef & gerçekleşen
        </h2>
        <SatisHedefOzetTablosu
          satislar={satislar}
          satisHedefleri={satisHedefleri}
          onSil={deleteSatisHedefi}
        />
      </div>
    </div>
  )
}
