import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { MODUL_KATEGORILER } from '../lib/modulRegistry'
import { saasOku, SAAS_GUNCELLENDI } from '../lib/saasDepolama'
import { CommandPalette } from './CommandPalette'
import { YardimPaneli } from './YardimPaneli'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-[#c5e4e7] text-[#323338]'
      : 'text-[#676879] hover:bg-[#f5f6f8] hover:text-[#323338]'
  }`

function saasTemayiUygula() {
  const s = saasOku()
  const h = document.documentElement
  h.classList.remove('theme-saas-notr', 'theme-saas-koyu')
  if (s.tema === 'notr') h.classList.add('theme-saas-notr')
  if (s.tema === 'koyu') h.classList.add('theme-saas-koyu')
}

export function Layout() {
  const { pathname } = useLocation()
  const kesfetPanel = pathname.startsWith('/kesfet')
  const [paletAcik, setPaletAcik] = useState(false)
  const [yardimAcik, setYardimAcik] = useState(false)
  const [saasLogo, setSaasLogo] = useState<string | null>(null)
  const [saasUnvan, setSaasUnvan] = useState('')

  useEffect(() => {
    function guncelle() {
      saasTemayiUygula()
      const s = saasOku()
      setSaasLogo(s.logoDataUrl)
      setSaasUnvan(s.tenantAd)
    }
    guncelle()
    window.addEventListener(SAAS_GUNCELLENDI, guncelle)
    return () => window.removeEventListener(SAAS_GUNCELLENDI, guncelle)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletAcik((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex min-h-svh flex-col bg-crm-canvas">
      <CommandPalette open={paletAcik} onClose={() => setPaletAcik(false)} />
      <YardimPaneli
        open={yardimAcik}
        onClose={() => setYardimAcik(false)}
        path={pathname}
      />
      <header className="flex shrink-0 items-center justify-between border-b border-crm-border bg-crm-surface px-6 py-3.5">
        <div className="flex items-center gap-3">
          {saasLogo ? (
            <img
              src={saasLogo}
              alt=""
              className="h-8 max-w-[120px] object-contain"
            />
          ) : null}
          <div className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-crm-text">
              CRM
            </span>
            <span className="hidden text-xs text-crm-muted sm:inline">
              {saasUnvan || 'Müşteri ilişkileri'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="hidden rounded-lg border border-[#e6e9ef] bg-white px-3 py-1.5 text-xs font-medium text-[#676879] shadow-sm hover:bg-[#f5f6f8] sm:inline"
            onClick={() => setPaletAcik(true)}
          >
            Ara <kbd className="ml-1 rounded bg-[#fafbfc] px-1">Ctrl K</kbd>
          </button>
          <span className="rounded-md bg-[#e8f5f6] px-2 py-0.5 text-xs font-semibold text-[#237078]">
            Yerel
          </span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-crm-border bg-crm-surface">
          <nav
            className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3 pt-4"
            aria-label="Ana menü"
          >
            <NavLink to="/" end className={navClass}>
              Ana Sayfa
            </NavLink>
            <NavLink to="/kesfet" end className={navClass}>
              Tüm Modüller
            </NavLink>
            <p className="mb-0.5 mt-3 px-3 text-[10px] font-bold uppercase tracking-wider text-crm-muted">
              Modül grupları
            </p>
            {MODUL_KATEGORILER.map((k) => (
              <NavLink
                key={k.id}
                to={`/kesfet/kategori/${k.slug}`}
                end
                className={navClass}
              >
                {k.baslik}
              </NavLink>
            ))}
          </nav>
          <p className="border-t border-crm-border px-4 py-3 text-[11px] leading-relaxed text-crm-muted">
            Hızlı erişim:{' '}
            <NavLink to="/kesfet" className="text-[#237078] hover:underline">
              modül haritası
            </NavLink>
            {' · '}
            <NavLink to="/ayarlar" end className="text-[#237078] hover:underline">
              ayarlar
            </NavLink>
            . Veriler tarayıcıda kalır.
          </p>
        </aside>

        <main className="min-w-0 flex-1 overflow-auto">
          {kesfetPanel ? (
            <Outlet />
          ) : (
            <div className="mx-auto max-w-7xl px-6 py-8">
              <Outlet />
            </div>
          )}
        </main>
      </div>

      <button
        type="button"
        className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#5c67f2] text-lg font-semibold text-white shadow-lg shadow-[#5c67f2]/30 transition hover:bg-[#4f58d4]"
        title="Yardım"
        aria-label="Yardım"
        onClick={() => setYardimAcik(true)}
      >
        ?
      </button>
    </div>
  )
}
