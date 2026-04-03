import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BILDIRIM_MERKEZI_GUNCELLENDI,
  bildirimMerkeziOku,
  bildirimMerkeziTemizle,
  type BildirimKaynak,
  type BildirimMerkeziSatir,
} from '../lib/bildirimMerkeziDepolama'
import { crmGhostBtn, crmLink } from '../ui/crmUi'

const KAYNAK_ETIKET: Record<BildirimKaynak, string> = {
  onay: 'Onay',
  depo: 'Depo',
  whatsapp: 'WhatsApp',
  gorev: 'Görev',
  sistem: 'Sistem',
}

type OzetSatir = {
  baslik: string
  sayi: number
  href: string
  aria: string
}

export function BildirimMerkeziPanel({
  open,
  onClose,
  ozet,
  toplamRozet,
}: {
  open: boolean
  onClose: () => void
  ozet: OzetSatir[]
  toplamRozet: number
}) {
  const navigate = useNavigate()
  const [gecmis, setGecmis] = useState<BildirimMerkeziSatir[]>(() =>
    bildirimMerkeziOku(),
  )

  useEffect(() => {
    const fn = () => setGecmis(bildirimMerkeziOku())
    window.addEventListener(BILDIRIM_MERKEZI_GUNCELLENDI, fn)
    window.addEventListener('storage', fn)
    return () => {
      window.removeEventListener(BILDIRIM_MERKEZI_GUNCELLENDI, fn)
      window.removeEventListener('storage', fn)
    }
  }, [])

  useEffect(() => {
    if (open) setGecmis(bildirimMerkeziOku())
  }, [open])

  const kisaGecmis = useMemo(() => gecmis.slice(0, 12), [gecmis])

  if (!open) return null

  function git(href: string) {
    navigate(href)
    onClose()
  }

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[55] cursor-default bg-transparent"
        aria-label="Bildirimleri kapat"
        onClick={onClose}
      />
      <div
        className="absolute right-0 top-full z-[56] mt-1 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-crm-border bg-crm-surface py-2 shadow-xl"
        role="dialog"
        aria-label="Bildirim merkezi"
      >
        <div className="flex items-center justify-between border-b border-crm-border px-3 pb-2">
          <div>
            <p className="text-sm font-semibold text-crm-text">Bildirimler</p>
            <p className="text-[11px] text-crm-muted">
              Özet + son kayıtlar (bu oturum)
            </p>
          </div>
          {gecmis.length > 0 ? (
            <button
              type="button"
              className={`${crmGhostBtn} !px-2 !py-1 !text-xs`}
              onClick={() => {
                bildirimMerkeziTemizle()
                setGecmis([])
              }}
            >
              Geçmişi sil
            </button>
          ) : null}
        </div>

        <div className="max-h-[min(70vh,420px)] overflow-y-auto px-2 pt-2">
          <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wide text-crm-muted">
            Canlı özet
          </p>
          <ul className="space-y-1 pb-3">
            {ozet.map((o) => (
              <li key={o.href}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-crm-canvas"
                  onClick={() => git(o.href)}
                  aria-label={o.aria}
                >
                  <span className="font-medium text-crm-text">{o.baslik}</span>
                  <span className="shrink-0 tabular-nums text-xs font-semibold text-crm-muted">
                    {o.sayi > 99 ? '99+' : o.sayi}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wide text-crm-muted">
            Son kayıtlar
          </p>
          {kisaGecmis.length === 0 ? (
            <p className="px-2 py-4 text-center text-xs text-crm-muted">
              Sayılar arttığında kısa kayıt düşer. Tarayıcı bildirimleri Görevler
              ayarından açık kalır.
            </p>
          ) : (
            <ul className="space-y-0.5 pb-2">
              {kisaGecmis.map((s) => (
                <li key={s.id}>
                  {s.href ? (
                    <button
                      type="button"
                      className="flex w-full flex-col rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-crm-canvas"
                      onClick={() => git(s.href!)}
                    >
                      <span className="text-[10px] font-medium uppercase text-crm-muted">
                        {KAYNAK_ETIKET[s.kaynak]}
                      </span>
                      <span className="text-sm text-crm-text">{s.baslik}</span>
                      {s.detay ? (
                        <span className="text-[11px] text-crm-muted">{s.detay}</span>
                      ) : null}
                      <span className="text-[10px] text-crm-muted">
                        {new Date(s.at).toLocaleString('tr-TR')}
                      </span>
                    </button>
                  ) : (
                    <div className="rounded-lg px-2 py-1.5 text-xs">
                      <span className="text-[10px] font-medium uppercase text-crm-muted">
                        {KAYNAK_ETIKET[s.kaynak]}
                      </span>
                      <div className="text-sm text-crm-text">{s.baslik}</div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-crm-border px-3 py-2 text-[10px] text-crm-muted">
          Toplam işaret:{' '}
          <span className="font-semibold tabular-nums text-crm-text">
            {toplamRozet > 99 ? '99+' : toplamRozet}
          </span>
          {' · '}
          <Link to="/gorevler" className={crmLink} onClick={onClose}>
            Görevler
          </Link>
          {' · '}
          <Link
            to="/ayarlar/bildirim-whatsapp"
            className={crmLink}
            onClick={onClose}
          >
            WhatsApp merkezi
          </Link>
        </div>
      </div>
    </>
  )
}
