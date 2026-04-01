import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { bugunYapilacaklar, gorevAcik } from '../lib/gorevYardim'
import { GOREV_DURUM_LABEL, GOREV_ONCELIK_LABEL } from '../types'
import { crmCard, crmGhostBtn, crmTableHead } from '../ui/crmUi'

export function GorevKutusuOzet() {
  const { gorevler } = useCrm()
  const bugun = bugunYapilacaklar(gorevler)
  const acikToplam = gorevler.filter(gorevAcik).length

  return (
    <div className={`${crmCard} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-crm-border bg-[#fafbfc] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-crm-text">Görev kutusu</h2>
          <p className="text-xs text-crm-muted">
            Bugün: {bugun.length} · Açık toplam: {acikToplam}
          </p>
        </div>
        <Link to="/gorevler" className={crmGhostBtn}>
          Tüm görevler
        </Link>
      </div>
      {bugun.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-crm-muted">
          Bugün için son tarihli veya hatırlatmalı açık görev yok.
        </p>
      ) : (
        <div className="max-h-[220px] overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className={crmTableHead}>
              <tr>
                <th className="px-4 py-2">Görev</th>
                <th className="px-4 py-2">Öncelik</th>
                <th className="px-4 py-2">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {bugun.slice(0, 8).map((g) => (
                <tr key={g.id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-2">
                    <Link
                      to="/gorevler"
                      className="font-medium text-crm-text hover:text-[#237078]"
                    >
                      {g.baslik}
                    </Link>
                    {g.atananKisi ? (
                      <span className="mt-0.5 block text-xs text-crm-muted">
                        {g.atananKisi}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-xs">
                    {GOREV_ONCELIK_LABEL[g.oncelik]}
                  </td>
                  <td className="px-4 py-2 text-xs">
                    {GOREV_DURUM_LABEL[g.durum]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
