import { useMemo } from 'react'
import { gerceklesenTutar } from '../lib/crmOzet'
import { tutarFormatla } from '../lib/format'
import type { Satis, SatisHedefi } from '../types'
import { crmTableHead, crmTableWrap, crmTextDanger } from '../ui/crmUi'

type Props = {
  satislar: Satis[]
  satisHedefleri: SatisHedefi[]
  onSil?: (id: string) => void
}

export function SatisHedefOzetTablosu({
  satislar,
  satisHedefleri,
  onSil,
}: Props) {
  const tablo = useMemo(() => {
    return [...satisHedefleri].sort((a, b) => {
      if (a.yil !== b.yil) return b.yil - a.yil
      if (a.ay !== b.ay) return b.ay - a.ay
      return a.saticiAdi.localeCompare(b.saticiAdi, 'tr')
    })
  }, [satisHedefleri])

  return (
    <div className={crmTableWrap}>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className={crmTableHead}>
            <th className="px-4 py-3">Temsilci</th>
            <th className="px-4 py-3">Dönem</th>
            <th className="px-4 py-3 text-right">Hedef</th>
            <th className="px-4 py-3 text-right">Gerçekleşen</th>
            <th className="px-4 py-3 text-right">Oran</th>
            {onSil ? (
              <th className="px-4 py-3 text-right">İşlem</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-crm-border bg-white">
          {tablo.length === 0 ? (
            <tr>
              <td
                colSpan={onSil ? 6 : 5}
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
                h.hedefTutar > 0 ? Math.round((g / h.hedefTutar) * 100) : 0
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
                  {onSil ? (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className={crmTextDanger}
                        onClick={() => {
                          if (confirm('Hedef silinsin mi?')) onSil(h.id)
                        }}
                      >
                        Sil
                      </button>
                    </td>
                  ) : null}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
