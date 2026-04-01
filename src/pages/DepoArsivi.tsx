import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tarihFormatla } from '../lib/format'
import {
  crmPageDesc,
  crmPageTitle,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'
import { DEPO_DURUM_LABEL } from '../types'

export function DepoArsivi() {
  const { depoIslemleri, customers, satislar } = useCrm()

  const arsiv = useMemo(
    () =>
      [...depoIslemleri]
        .filter((x) => x.durum === 'teslim_edildi' || x.durum === 'iptal')
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        ),
    [depoIslemleri],
  )

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/depo"
          className="text-sm font-medium text-[#237078] hover:underline"
        >
          ← Depo paneli
        </Link>
        <h1 className={`${crmPageTitle} mt-2`}>Depo arşivi</h1>
        <p className={crmPageDesc}>
          Teslim edildi ve iptal kayıtları.
        </p>
      </div>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Güncelleme</th>
              <th className="px-4 py-3">Depo fişi</th>
              <th className="px-4 py-3">Teslim fişi</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3">Müşteri</th>
              <th className="px-4 py-3">Satış</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {arsiv.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Arşiv kaydı yok.
                </td>
              </tr>
            ) : (
              arsiv.map((x) => {
                const m = customers.find((c) => c.id === x.musteriId)
                const s = satislar.find((z) => z.id === x.satisId)
                return (
                  <tr key={x.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 text-crm-muted">
                      {tarihFormatla(x.updatedAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <Link
                        className="text-[#237078] hover:underline"
                        to={`/depo/${x.id}`}
                      >
                        {x.depoFisNo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {x.teslimFisNo || '—'}
                    </td>
                    <td className="px-4 py-3">{DEPO_DURUM_LABEL[x.durum]}</td>
                    <td className="px-4 py-3">{m?.unvan ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs">{s?.satisNo}</td>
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
