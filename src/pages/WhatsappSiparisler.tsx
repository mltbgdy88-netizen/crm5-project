import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tarihFormatla } from '../lib/format'
import {
  WHATSAPP_SIPARIS_DURUM_LABEL,
  type WhatsappSiparisTalebi,
} from '../types'
import {
  crmPageDesc,
  crmPageHeader,
  crmPageTitle,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'

/** Veri yokken arayüzü göstermek için sabit örnek satır (persist edilmez). */
const ORNEK_TALEP: WhatsappSiparisTalebi = {
  id: 'ornek-whatsapp-siparis',
  createdAt: '2026-03-15T09:30:00.000Z',
  kaynak: 'whatsapp',
  hedefTelefon: '905551112233',
  musteriId: null,
  hamMetin: 'Merhaba, 2 adet Ürün-A ve 1 adet Ürün-B rica ederim. Teşekkürler.',
  kalemler: [],
  durum: 'bekliyor',
  not: '',
  odemeIstendiAt: null,
}

export function WhatsappSiparisler() {
  const navigate = useNavigate()
  const { customers, whatsappSiparisTalepleri } = useCrm()

  const musteriEtiket = useMemo(() => {
    const m = new Map(customers.map((c) => [c.id, c.unvan || c.id]))
    return (id: string | null) => (id ? m.get(id) ?? id : '—')
  }, [customers])

  const satirlar = useMemo(() => {
    if (whatsappSiparisTalepleri.length > 0) {
      return whatsappSiparisTalepleri.map((t) => ({ talep: t, ornek: false }))
    }
    return [{ talep: ORNEK_TALEP, ornek: true as const }]
  }, [whatsappSiparisTalepleri])

  return (
    <div className="p-6">
      <header className={crmPageHeader}>
        <div>
          <h1 className={crmPageTitle}>WhatsApp siparişleri</h1>
          <p className={crmPageDesc}>
            Köprü veya manuel girişle oluşan talepler burada listelenir. Onay ve satışa çevirme
            sonraki adımda eklenecek.
          </p>
        </div>
      </header>

      {whatsappSiparisTalepleri.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-[#e6e9ef] bg-[#fafbfc] px-4 py-3 text-sm text-[#676879]">
          Henüz kayıtlı talep yok. Aşağıda yalnızca <strong>örnek</strong> bir satır gösteriliyor.
        </p>
      ) : null}

      <div className={`mt-6 ${crmTableWrap}`}>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className={crmTableHead}>
              <tr>
                <th className="px-4 py-2 text-left font-medium">Tarih</th>
                <th className="px-4 py-2 text-left font-medium">Telefon</th>
                <th className="px-4 py-2 text-left font-medium">Müşteri</th>
                <th className="px-4 py-2 text-left font-medium">Durum</th>
                <th className="px-4 py-2 text-left font-medium">Ödeme iste</th>
                <th className="px-4 py-2 text-left font-medium">Özet</th>
              </tr>
            </thead>
            <tbody>
              {satirlar.map(({ talep: t, ornek }) => (
                <tr
                  key={t.id}
                  role={ornek ? undefined : 'button'}
                  tabIndex={ornek ? undefined : 0}
                  className={
                    ornek
                      ? 'border-b border-[#f0f2f5] bg-[#fafbfc]/80'
                      : 'cursor-pointer border-b border-[#f0f2f5] transition-colors hover:bg-[#f5f6f8]'
                  }
                  onClick={() => {
                    if (!ornek) navigate(`/whatsapp-siparisler/${t.id}`)
                  }}
                  onKeyDown={(e) => {
                    if (ornek) return
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      navigate(`/whatsapp-siparisler/${t.id}`)
                    }
                  }}
                >
                  <td className="px-4 py-2 tabular-nums text-[#323338]">
                    {tarihFormatla(t.createdAt)}
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-[#323338]">
                    {t.hedefTelefon || '—'}
                  </td>
                  <td className="px-4 py-2 text-[#323338]">
                    {musteriEtiket(t.musteriId)}
                  </td>
                  <td className="px-4 py-2 text-[#323338]">
                    <span className="inline-flex items-center gap-2">
                      {WHATSAPP_SIPARIS_DURUM_LABEL[t.durum]}
                      {ornek ? (
                        <span className="rounded bg-[#e8eef5] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                          Örnek
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[#323338]">
                    {t.odemeIstendiAt ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-950">
                        İstendi
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="max-w-md px-4 py-2 text-[#676879]">
                    <span className="line-clamp-2" title={t.hamMetin}>
                      {t.hamMetin.trim() || `Satır: ${t.kalemler.length}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
