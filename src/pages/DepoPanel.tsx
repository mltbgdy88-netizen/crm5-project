import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { depodaUnutulanIsEmirleri } from '../lib/depoUyarilar'
import { depoAktifListeSirala } from '../lib/depoKuyruk'
import { tarihFormatla } from '../lib/format'
import {
  crmCard,
  crmGhostBtn,
  crmPageDesc,
  crmPageTitle,
} from '../ui/crmUi'
import { DEPO_DURUM_LABEL, SEVK_ONCELIK_LABEL } from '../types'

export function DepoPanel() {
  const {
    depoIslemleri,
    depoAyar,
    depoYeniBildirimleriTemizle,
    depoAyarGuncelle,
  } = useCrm()

  useEffect(() => {
    depoYeniBildirimleriTemizle()
  }, [depoYeniBildirimleriTemizle])

  const liste = useMemo(
    () => depoAktifListeSirala(depoIslemleri),
    [depoIslemleri],
  )

  const unutulan = useMemo(
    () => depodaUnutulanIsEmirleri(depoIslemleri, depoAyar.unutulanEsikSaat),
    [depoIslemleri, depoAyar.unutulanEsikSaat],
  )

  const eksik = useMemo(
    () => liste.filter((x) => x.eksikHazirlama),
    [liste],
  )

  const yeniSayi = depoIslemleri.filter((x) => x.yeniBildirim).length

  function bildirimIzni() {
    void Notification.requestPermission()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={`${crmPageTitle} text-2xl`}>Depo — hazırlık</h1>
          <p className={crmPageDesc}>
            Büyük dokunuşlu liste. Öncelik ve sıra göre sıralı.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {typeof globalThis.Notification !== 'undefined' &&
            Notification.permission !== 'granted' && (
              <button type="button" className={crmGhostBtn} onClick={bildirimIzni}>
                Bildirim izni
              </button>
            )}
          <Link to="/depo-arsivi" className={crmGhostBtn}>
            Arşiv
          </Link>
        </div>
      </div>

      {yeniSayi > 0 && (
        <div className="rounded-xl border border-[#237078] bg-[#e8f5f6] px-4 py-3 text-sm font-medium text-[#0d5c63]">
          {yeniSayi} yeni depo kaydı (otomatik bildirim: izin verilmişse açılır).
        </div>
      )}

      {(unutulan.length > 0 || eksik.length > 0) && (
        <div className="space-y-2">
          {unutulan.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              <strong>Unutulan fiş</strong> ({depoAyar.unutulanEsikSaat} saat):{' '}
              {unutulan.map((x) => x.depoFisNo).join(', ')}
            </div>
          )}
          {eksik.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              <strong>Eksik hazırlama</strong> işaretli:{' '}
              {eksik.map((x) => x.depoFisNo).join(', ')}
            </div>
          )}
        </div>
      )}

      <div className={`${crmCard} p-4`}>
        <p className="mb-2 text-xs font-semibold uppercase text-crm-muted">
          Unutulma eşiği (saat)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            min={1}
            max={168}
            className="w-24 rounded-lg border border-crm-border px-2 py-1.5 text-sm"
            value={depoAyar.unutulanEsikSaat}
            onChange={(e) =>
              depoAyarGuncelle({
                unutulanEsikSaat: Number(e.target.value) || 24,
              })
            }
          />
        </div>
      </div>

      {liste.length === 0 ? (
        <p className="text-center text-crm-muted">Hazırlanacak fiş yok.</p>
      ) : (
        <ul className="space-y-3">
          {liste.map((x) => (
            <li key={x.id}>
              <Link
                to={`/depo/${x.id}`}
                className={`block rounded-2xl border px-5 py-4 transition-colors ${
                  x.yeniBildirim
                    ? 'border-[#237078] bg-[#f0fafb]'
                    : 'border-crm-border bg-white hover:bg-[#fafbfc]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-lg font-semibold tabular-nums">
                    #{x.hazirlamaSirasi}
                  </span>
                  <span className="rounded-md bg-crm-canvas px-2 py-0.5 text-xs font-semibold text-crm-text">
                    {SEVK_ONCELIK_LABEL[x.sevkOnceligi]}
                  </span>
                </div>
                <p className="mt-1 font-mono text-sm">{x.depoFisNo}</p>
                <p className="mt-1 text-sm text-crm-muted">
                  {DEPO_DURUM_LABEL[x.durum]} · Plan:{' '}
                  {tarihFormatla(x.planlananTeslimat)}
                </p>
                <span className="mt-3 inline-block rounded-lg bg-[#237078] px-4 py-2 text-center text-sm font-semibold text-white">
                  Fişi aç
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="text-center text-xs text-crm-muted">
        <Link to="/" className="text-[#237078] hover:underline">
          Ana menüye dön
        </Link>
      </p>
    </div>
  )
}
