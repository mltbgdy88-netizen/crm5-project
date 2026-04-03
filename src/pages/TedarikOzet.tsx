import { useEffect, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import type { Tedarikci } from '../types'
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

function TedarikciSatiri({
  t,
  updateTedarikci,
  deleteTedarikci,
}: {
  t: Tedarikci
  updateTedarikci: (
    id: string,
    p: Partial<Pick<Tedarikci, 'ad' | 'not'>>,
  ) => void
  deleteTedarikci: (id: string) => void
}) {
  const [ad, setAd] = useState(t.ad)
  const [not, setNot] = useState(t.not)

  useEffect(() => {
    setAd(t.ad)
    setNot(t.not)
  }, [t.ad, t.id, t.not])

  function blurKaydet() {
    if (ad !== t.ad || not !== t.not) {
      updateTedarikci(t.id, { ad, not })
    }
  }

  return (
    <tr className="hover:bg-[#fafbfc]">
      <td className="px-4 py-2 align-top">
        <input
          className={crmInput}
          value={ad}
          onChange={(e) => setAd(e.target.value)}
          onBlur={blurKaydet}
        />
      </td>
      <td className="px-4 py-2 align-top">
        <textarea
          className={`${crmInput} min-h-[56px]`}
          value={not}
          onChange={(e) => setNot(e.target.value)}
          onBlur={blurKaydet}
        />
      </td>
      <td className="px-4 py-2 text-right align-top">
        <button
          type="button"
          className={crmTextDanger}
          onClick={() => {
            if (confirm('Tedarikçi silinsin mi?')) deleteTedarikci(t.id)
          }}
        >
          Sil
        </button>
      </td>
    </tr>
  )
}

export function TedarikOzet() {
  const { tedarikciler, addTedarikci, updateTedarikci, deleteTedarikci } =
    useCrm()
  const [yeniAd, setYeniAd] = useState('')
  const [yeniNot, setYeniNot] = useState('')

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Tedarik özeti</h1>
        <p className={crmPageDesc}>
          Yerel tedarikçi kartları (ad ve not). ERP veya dış API yoktur.
        </p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault()
          if (!yeniAd.trim()) return
          addTedarikci({ ad: yeniAd.trim(), not: yeniNot.trim() })
          setYeniAd('')
          setYeniNot('')
        }}
      >
        <div className="min-w-[160px] flex-1">
          <label className={crmLabel}>Tedarikçi adı</label>
          <input
            className={crmInput}
            value={yeniAd}
            onChange={(e) => setYeniAd(e.target.value)}
            placeholder="Firma / kişi"
            required
          />
        </div>
        <div className="min-w-[200px] flex-[2]">
          <label className={crmLabel}>Not</label>
          <input
            className={crmInput}
            value={yeniNot}
            onChange={(e) => setYeniNot(e.target.value)}
            placeholder="İletişim, ödeme vb."
          />
        </div>
        <button type="submit" className={crmPrimaryBtn}>
          Ekle
        </button>
      </form>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Ad</th>
              <th className="px-4 py-3">Not</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {tedarikciler.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-10 text-center text-crm-muted"
                >
                  Kayıt yok.
                </td>
              </tr>
            ) : (
              tedarikciler.map((t) => (
                <TedarikciSatiri
                  key={t.id}
                  t={t}
                  updateTedarikci={updateTedarikci}
                  deleteTedarikci={deleteTedarikci}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
