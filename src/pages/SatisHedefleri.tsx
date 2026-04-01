import { useMemo, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { tutarFormatla } from '../lib/format'
import {
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
  crmTextDanger,
} from '../ui/crmUi'

function gerceklesenTutar(
  satislar: { createdAt: string; saticiAdi: string; genelToplam: number }[],
  satici: string,
  yil: number,
  ay: number,
): number {
  return satislar
    .filter((s) => {
      const d = new Date(s.createdAt)
      return (
        s.saticiAdi.trim().toLowerCase() === satici.trim().toLowerCase() &&
        d.getFullYear() === yil &&
        d.getMonth() + 1 === ay
      )
    })
    .reduce((t, s) => t + s.genelToplam, 0)
}

export function SatisHedefleri() {
  const { satislar, satisHedefleri, addSatisHedefi, deleteSatisHedefi } =
    useCrm()
  const [satici, setSatici] = useState('')
  const [yil, setYil] = useState(String(new Date().getFullYear()))
  const [ay, setAy] = useState(String(new Date().getMonth() + 1))
  const [hedef, setHedef] = useState('')

  const tablo = useMemo(() => {
    return [...satisHedefleri].sort((a, b) => {
      if (a.yil !== b.yil) return b.yil - a.yil
      if (a.ay !== b.ay) return b.ay - a.ay
      return a.saticiAdi.localeCompare(b.saticiAdi, 'tr')
    })
  }, [satisHedefleri])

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

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Temsilci</th>
              <th className="px-4 py-3">Dönem</th>
              <th className="px-4 py-3 text-right">Hedef</th>
              <th className="px-4 py-3 text-right">Gerçekleşen</th>
              <th className="px-4 py-3 text-right">Oran</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {tablo.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Hedef tanımlı değil.
                </td>
              </tr>
            ) : (
              tablo.map((h) => {
                const g = gerceklesenTutar(
                  satislar,
                  h.saticiAdi,
                  h.yil,
                  h.ay,
                )
                const oran =
                  h.hedefTutar > 0
                    ? Math.round((g / h.hedefTutar) * 100)
                    : 0
                return (
                  <tr key={h.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 font-medium">{h.saticiAdi}</td>
                    <td className="px-4 py-3 text-crm-muted">
                      {h.ay}/{h.yil}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {tutarFormatla(h.hedefTutar)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {tutarFormatla(g)}
                    </td>
                    <td className="px-4 py-3 text-right text-crm-muted">
                      %{oran}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className={crmTextDanger}
                        onClick={() => {
                          if (confirm('Hedef silinsin mi?')) deleteSatisHedefi(h.id)
                        }}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
