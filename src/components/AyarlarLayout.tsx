import { Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { ayarlarModulProfilAl } from '../lib/ayarlarModulProfil'
import type { AyarlarHubOutletContext } from './AyarlarMerkeziHub'

export function AyarlarLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isHub = !!matchPath({ path: '/ayarlar', end: true }, pathname)

  const [arama, setArama] = useState('')

  const segment =
    pathname.replace(/^\/ayarlar\/?/, '').split('/')[0] || 'kurumsal'
  const modulBaslik = ayarlarModulProfilAl(segment).baslik

  const hubOutletCtx = useMemo<AyarlarHubOutletContext>(
    () => ({ arama, setArama }),
    [arama],
  )

  useEffect(() => {
    if (isHub) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isHub])

  useEffect(() => {
    if (isHub) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/ayarlar', { replace: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isHub, navigate])

  if (isHub) {
    return (
      <div className="space-y-4">
        <div className="relative w-full max-w-md">
          <label className="sr-only" htmlFor="ayarlar-hub-arama">
            Modül ara
          </label>
          <input
            id="ayarlar-hub-arama"
            type="search"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Modül ara…"
            className="w-full rounded-full border border-crm-border bg-crm-surface px-4 py-2.5 pr-10 text-sm text-crm-text shadow-crm-sm outline-none ring-crm-brand/20 placeholder:text-crm-muted focus:border-crm-brand/40 focus:ring-2"
            autoComplete="off"
          />
          {arama.length > 0 && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-crm-muted hover:bg-crm-canvas hover:text-crm-text"
              aria-label="Aramayı temizle"
              onClick={() => setArama('')}
            >
              ×
            </button>
          )}
        </div>
        <Outlet context={hubOutletCtx} />
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-crm-surface"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ayarlar-modul-panel-baslik"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-crm-border bg-crm-surface px-4 py-3 sm:px-6">
        <h2
          id="ayarlar-modul-panel-baslik"
          className="min-w-0 truncate text-base font-semibold text-crm-text"
        >
          {modulBaslik}
        </h2>
        <button
          type="button"
          onClick={() => navigate('/ayarlar', { replace: true })}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#dc2626] text-xl font-light leading-none text-white shadow-sm transition hover:bg-[#b91c1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626]"
          aria-label="Kapat"
        >
          ×
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <Outlet />
      </div>
    </div>
  )
}
