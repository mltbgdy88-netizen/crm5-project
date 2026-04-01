import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { musteriAcikBakiye } from '../lib/finansHesap'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import {
  crmCard,
  crmPageDesc,
  crmPageTitle,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'
import { TAHSILAT_KANAL_LABEL } from '../types'

type Satir = {
  key: string
  tarih: string
  tur: string
  belge: string
  borc: number
  alacak: number
  bakiye: number
}

export function MusteriEkstre() {
  const { musteriId } = useParams<{ musteriId: string }>()
  const { customers, satislar, tahsilatlar } = useCrm()
  const m = musteriId
    ? customers.find((c) => c.id === musteriId)
    : undefined

  const satirlar = useMemo((): Satir[] => {
    if (!musteriId) return []
    const sSatis = satislar
      .filter((s) => s.musteriId === musteriId)
      .map((s) => ({
        key: `s-${s.id}`,
        tarih: s.createdAt,
        tur: 'Satış',
        belge: s.satisNo,
        borc: s.genelToplam,
        alacak: 0,
      }))
    const sTah = tahsilatlar
      .filter(
        (t) =>
          t.musteriId === musteriId &&
          t.onayDurumu === 'onaylandi',
      )
      .map((t) => ({
        key: `t-${t.id}`,
        tarih: t.createdAt,
        tur: `Tahsilat · ${TAHSILAT_KANAL_LABEL[t.kanal]}`,
        belge: t.fisNo,
        borc: 0,
        alacak: t.tutar,
      }))
    const birlesik = [...sSatis, ...sTah].sort(
      (a, b) =>
        new Date(a.tarih).getTime() - new Date(b.tarih).getTime(),
    )
    let bakiye = 0
    return birlesik.map((r) => {
      bakiye = Math.round((bakiye + r.borc - r.alacak) * 100) / 100
      return { ...r, bakiye }
    })
  }, [musteriId, satislar, tahsilatlar])

  const acikBakiye = musteriId
    ? musteriAcikBakiye(satislar, tahsilatlar, musteriId)
    : 0

  if (!musteriId || !m) {
    return <Navigate to="/finans" replace />
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/finans"
          className="text-sm font-medium text-[#237078] hover:underline"
        >
          ← Finansa dön
        </Link>
        <h1 className={`${crmPageTitle} mt-2`}>Cari ekstre</h1>
        <p className={crmPageDesc}>
          <Link
            className="font-medium text-[#237078] hover:underline"
            to={`/musteriler/${m.id}`}
          >
            {m.unvan}
          </Link>{' '}
          · Ödeme geçmişi ve bakiye (onaylı tahsilatlar)
        </p>
      </div>

      <div className={`${crmCard} flex flex-wrap items-baseline justify-between gap-4 p-5`}>
        <div>
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Hesaplanan açık bakiye
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-crm-text">
            {tutarFormatla(acikBakiye)}
          </p>
        </div>
        {m.cariRiskLimiti > 0 && (
          <p className="text-sm text-crm-muted">
            Cari risk limiti:{' '}
            <span className="font-medium text-crm-text">
              {tutarFormatla(m.cariRiskLimiti)}
            </span>
          </p>
        )}
      </div>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Tarih</th>
              <th className="px-4 py-3">İşlem</th>
              <th className="px-4 py-3">Belge</th>
              <th className="px-4 py-3 text-right">Borç</th>
              <th className="px-4 py-3 text-right">Alacak</th>
              <th className="px-4 py-3 text-right">Bakiye</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {satirlar.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Bu müşteri için satış veya tahsilat yok.
                </td>
              </tr>
            ) : (
              satirlar.map((r) => (
                <tr key={r.key} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3 text-crm-muted">
                    {tarihFormatla(r.tarih)}
                  </td>
                  <td className="px-4 py-3">{r.tur}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.belge}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {r.borc > 0 ? tutarFormatla(r.borc) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {r.alacak > 0 ? tutarFormatla(r.alacak) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">
                    {tutarFormatla(r.bakiye)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
