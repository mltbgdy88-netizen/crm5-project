import { useState } from 'react'
import { SatisHedefOzetTablosu } from '../components/SatisHedefOzetTablosu'
import { useCrm } from '../context/CrmContext'
import {
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

export function SatisHedefleri() {
  const { satislar, satisHedefleri, addSatisHedefi, deleteSatisHedefi } =
    useCrm()
  const [satici, setSatici] = useState('')
  const [yil, setYil] = useState(String(new Date().getFullYear()))
  const [ay, setAy] = useState(String(new Date().getMonth() + 1))
  const [hedef, setHedef] = useState('')

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Satış hedefi & gerçekleşen</h1>
        <p className={crmPageDesc}>
          Temsilci bazlı aylık hedef tanımlayın; gerçekleşen tutar satış
          arşivindeki kayıtların toplamıdır (aynı ad-soyad eşlemesi).
        </p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault()
          if (!satici.trim()) return
          addSatisHedefi({
            saticiAdi: satici.trim(),
            yil: Number(yil) || new Date().getFullYear(),
            ay: Math.min(12, Math.max(1, Number(ay) || 1)),
            hedefTutar: Number(hedef.replace(/\s/g, '')) || 0,
          })
          setSatici('')
          setHedef('')
        }}
      >
        <div className="min-w-[140px]">
          <label className={crmLabel}>Temsilci</label>
          <input
            className={crmInput}
            value={satici}
            onChange={(e) => setSatici(e.target.value)}
            placeholder="Ad Soyad"
            required
          />
        </div>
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
        <div className="min-w-[120px]">
          <label className={crmLabel}>Hedef (₺)</label>
          <input
            className={crmInput}
            value={hedef}
            onChange={(e) => setHedef(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={crmPrimaryBtn}>
          Hedef ekle
        </button>
      </form>

      <SatisHedefOzetTablosu
        satislar={satislar}
        satisHedefleri={satisHedefleri}
        onSil={deleteSatisHedefi}
      />
    </div>
  )
}
