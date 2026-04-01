import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tutarFormatla } from '../lib/format'
import { crmCard, crmPrimaryBtn } from '../ui/crmUi'
import { TAHSILAT_KANAL_LABEL } from '../types'

export function OdemeYonlendirme() {
  const { id } = useParams<{ id: string }>()
  const { tahsilatlar, customers, odemeLinkiKullanildiIsaretle } = useCrm()

  const t = useMemo(
    () => (id ? tahsilatlar.find((x) => x.id === id) : undefined),
    [id, tahsilatlar],
  )
  const m = t ? customers.find((c) => c.id === t.musteriId) : undefined

  if (!id || !t) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#f0f4f4] p-6">
        <div className={`${crmCard} max-w-md p-8 text-center`}>
          <p className="text-crm-muted">Ödeme kaydı bulunamadı.</p>
          <Link to="/" className="mt-4 inline-block text-[#237078] hover:underline">
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-gradient-to-b from-[#e8f5f6] to-[#f5f6f8] p-6">
      <div className="mx-auto max-w-lg pt-12">
        <div className={`${crmCard} space-y-5 p-8`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">
            Güvenli ödeme (demo)
          </p>
          <h1 className="text-xl font-semibold text-crm-text">
            {m?.unvan ?? 'Müşteri'}
          </h1>
          <div className="rounded-xl border border-crm-border bg-crm-canvas px-4 py-3 text-sm">
            <p className="text-crm-muted">Ödenecek tutar</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#237078]">
              {tutarFormatla(t.tutar)}
            </p>
            <p className="mt-2 text-xs text-crm-muted">
              Fiş: {t.fisNo} · {TAHSILAT_KANAL_LABEL[t.kanal]}
            </p>
          </div>
          {t.onayDurumu === 'finans_onayi_bekliyor' && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Bu tahsilat tutarı finans onayı bekliyor; tahsilat hesaba yansımadı.
            </p>
          )}
          {t.onayDurumu === 'reddedildi' && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
              Bu kayıt reddedildi.
            </p>
          )}
          <button
            type="button"
            className={`${crmPrimaryBtn} w-full`}
            disabled={t.onayDurumu !== 'onaylandi' || t.odemeLinkiKullanildi}
            onClick={() => odemeLinkiKullanildiIsaretle(t.id)}
          >
            {t.odemeLinkiKullanildi
              ? 'Bağlantı kullanıldı'
              : 'Ödemeyi tamamladım (simülasyon)'}
          </button>
          {t.odemeLinkiKullanildi && (
            <p className="text-center text-sm text-crm-muted">
              Ödeme yönlendirmesi tamamlandı olarak işaretlendi.
            </p>
          )}
          <Link
            to="/finans"
            className="block text-center text-sm text-[#237078] hover:underline"
          >
            Finans modülüne dön
          </Link>
        </div>
      </div>
    </div>
  )
}
