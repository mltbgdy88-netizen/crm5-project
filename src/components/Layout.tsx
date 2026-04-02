import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { appNavGroupsFiltreli } from '../lib/appNavigation'
import {
  aktifOrgKullanicisi,
  kullaniciModulErisir,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import { SISTEM_ROL_LABEL } from '../lib/orgYonetimiTipleri'
import { saasOku, SAAS_GUNCELLENDI, saasYaz } from '../lib/saasDepolama'
import type { SaasTema } from '../lib/saasTipleri'
import { useCrm } from '../context/CrmContext'
import { CommandPalette } from './CommandPalette'
import { YardimPaneli } from './YardimPaneli'
import {
  crmBadge,
  crmLink,
  crmNavItem,
  crmNavItemActive,
  crmTopbarIconBtn,
} from '../ui/crmUi'

function saasTemayiUygula() {
  const s = saasOku()
  const h = document.documentElement
  h.classList.remove('theme-saas-notr', 'theme-saas-koyu')
  if (s.tema === 'notr') h.classList.add('theme-saas-notr')
  if (s.tema === 'koyu') h.classList.add('theme-saas-koyu')
}

function sonrakiTema(t: SaasTema): SaasTema {
  if (t === 'mint') return 'notr'
  if (t === 'notr') return 'koyu'
  return 'mint'
}

function navLinkClass(active: boolean) {
  return `${crmNavItem} ${active ? crmNavItemActive : ''}`
}

export function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const kesfetPanel = pathname.startsWith('/kesfet')
  const { teklifler, depoIslemleri, whatsappKuyruk } = useCrm()

  const [paletAcik, setPaletAcik] = useState(false)
  const [yardimAcik, setYardimAcik] = useState(false)
  const [profilAcik, setProfilAcik] = useState(false)
  const [kenarAcik, setKenarAcik] = useState(false)

  const [saasLogo, setSaasLogo] = useState<string | null>(null)
  const [saasUnvan, setSaasUnvan] = useState('')
  const [navVersiyon, setNavVersiyon] = useState(0)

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
    const yenileNav = () => setNavVersiyon((v) => v + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, yenileNav)
    window.addEventListener('storage', yenileNav)
    return () => {
      window.removeEventListener(ORG_YONETIM_GUNCELLENDI, yenileNav)
      window.removeEventListener('storage', yenileNav)
    }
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

  useEffect(() => {
    setKenarAcik(false)
  }, [pathname])

  const org = useMemo(() => orgYonetimOku(), [navVersiyon])
  const kullanici = aktifOrgKullanicisi(org)
  const navGroups = useMemo(() => appNavGroupsFiltreli(org), [navVersiyon, org])

  const onayBekleyen = useMemo(
    () =>
      teklifler.filter((t) =>
        t.onayAdimlari.some((a) => a.durum === 'beklemede'),
      ).length,
    [teklifler],
  )

  const depoIsiAktif = useMemo(
    () =>
      depoIslemleri.filter(
        (d) => d.durum !== 'teslim_edildi' && d.durum !== 'iptal',
      ).length,
    [depoIslemleri],
  )

  const waKuyrukBekliyor = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'bekliyor').length,
    [whatsappKuyruk],
  )

  const ayarlarProfil = kullaniciModulErisir(org, 'kurumsal')

  function temaSur() {
    const s = saasOku()
    saasYaz({ ...s, tema: sonrakiTema(s.tema) })
  }

  const profilMenusu = profilAcik ? (
    <div
      className="absolute right-0 top-full z-[60] mt-1 w-56 rounded-xl border border-crm-border bg-crm-surface py-1 shadow-lg"
      role="menu"
    >
      <div className="border-b border-crm-border px-3 py-2">
        <p className="truncate text-sm font-semibold text-crm-text">
          {kullanici?.ad ?? 'Kullanıcı'}
        </p>
        <p className="text-xs text-crm-muted">
          {kullanici ? SISTEM_ROL_LABEL[kullanici.rol] : ''}
        </p>
      </div>
      {ayarlarProfil ? (
        <button
          type="button"
          className="w-full px-3 py-2 text-left text-sm text-crm-text hover:bg-crm-canvas"
          onClick={() => {
            setProfilAcik(false)
            navigate('/ayarlar/kullanici-yetki')
          }}
        >
          Profil ve izinler
        </button>
      ) : null}
      <button
        type="button"
        className="w-full px-3 py-2 text-left text-sm text-crm-text hover:bg-crm-canvas"
        onClick={() => {
          setProfilAcik(false)
          navigate('/ayarlar')
        }}
      >
        Ayarlar merkezi
      </button>
      <button
        type="button"
        className="w-full px-3 py-2 text-left text-sm text-crm-text hover:bg-crm-canvas"
        onClick={() => {
          setProfilAcik(false)
          navigate('/kurulum')
        }}
      >
        Kurulum sihirbazı
      </button>
    </div>
  ) : null

  const kenarIcerik = (
    <aside
      className="flex w-60 shrink-0 flex-col border-r border-crm-border bg-crm-surface"
      aria-label="Ana menü"
    >
      <nav className="flex flex-1 flex-col gap-0 overflow-y-auto px-2 py-3">
        {navGroups.map((grup) => (
          <div key={grup.id} className="mb-2">
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-crm-muted">
              {grup.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {grup.items.map((item) => (
                <NavLink
                  key={`${item.to}-${item.label}`}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => navLinkClass(isActive)}
                  onClick={() => setKenarAcik(false)}
                >
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-crm-border px-3 py-3">
        <p className="text-[11px] leading-relaxed text-crm-muted">
          Veriler bu tarayıcıda saklanır. Yedek:{' '}
          <NavLink to="/ayarlar/saas-kurulum" className={crmLink}>
            dışa aktarma
          </NavLink>
        </p>
      </div>
    </aside>
  )

  return (
    <div className="flex min-h-svh flex-col bg-crm-canvas">
      <CommandPalette open={paletAcik} onClose={() => setPaletAcik(false)} />
      <YardimPaneli
        open={yardimAcik}
        onClose={() => setYardimAcik(false)}
        path={pathname}
      />

      <header className="sticky top-0 z-30 flex shrink-0 flex-wrap items-center gap-2 border-b border-crm-border bg-crm-surface/95 px-3 py-2.5 backdrop-blur-md sm:px-4">
        <button
          type="button"
          className={`${crmTopbarIconBtn} lg:hidden`}
          aria-label="Menüyü aç"
          onClick={() => setKenarAcik((v) => !v)}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          {saasLogo ? (
            <img
              src={saasLogo}
              alt=""
              className="hidden h-8 max-w-[100px] object-contain sm:block"
            />
          ) : null}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-crm-text">
              {saasUnvan || 'İşletme paneli'}
            </p>
            <p className="hidden text-xs text-crm-muted sm:block">
              Arka planda güçlü, önde sade
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaletAcik(true)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-crm-border bg-crm-canvas px-3 py-2 text-left text-sm text-crm-muted transition hover:border-crm-accent sm:max-w-md lg:max-w-lg"
        >
          <svg className="h-4 w-4 shrink-0 opacity-70" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <span className="truncate">Ara veya hızlı git…</span>
          <kbd className="ml-auto hidden shrink-0 rounded border border-crm-border bg-crm-surface px-1.5 py-0.5 text-[10px] font-medium text-crm-muted sm:inline">
            Ctrl K
          </kbd>
        </button>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <div className="relative">
            <button
              type="button"
              className={crmTopbarIconBtn}
              title="Hızlı işlemler"
              aria-label="Hızlı işlemler"
              onClick={() => navigate('/teklifler')}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            className={`${crmTopbarIconBtn} relative`}
            title="Onay bekleyen teklifler"
            aria-label="Onay bekleyen teklifler"
            onClick={() => navigate('/teklifler')}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
            </svg>
            {onayBekleyen > 0 ? (
              <span className={`${crmBadge} absolute -right-0.5 -top-0.5`}>
                {onayBekleyen > 9 ? '9+' : onayBekleyen}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={`${crmTopbarIconBtn} relative`}
            title="Depo işleri"
            aria-label="Depo işleri"
            onClick={() => navigate('/depo')}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 3.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106a1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
            {depoIsiAktif > 0 ? (
              <span className={`${crmBadge} absolute -right-0.5 -top-0.5`}>
                {depoIsiAktif > 9 ? '9+' : depoIsiAktif}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={`${crmTopbarIconBtn} relative`}
            title="WhatsApp"
            aria-label="WhatsApp merkezi"
            onClick={() => navigate('/ayarlar/bildirim-whatsapp')}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            {waKuyrukBekliyor > 0 ? (
              <span className={`${crmBadge} absolute -right-0.5 -top-0.5`}>
                {waKuyrukBekliyor > 9 ? '9+' : waKuyrukBekliyor}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={crmTopbarIconBtn}
            title="Ses / yardımcı"
            aria-label="Yapay zeka yardımcıları"
            onClick={() => navigate('/yapay-zeka')}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          </button>

          <button
            type="button"
            className={crmTopbarIconBtn}
            title="Görünüm teması"
            aria-label="Tema değiştir"
            onClick={temaSur}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
            </svg>
          </button>

          <div className="relative z-[60] pl-0.5">
            <button
              type="button"
              className="flex h-9 items-center gap-2 rounded-lg border border-crm-border bg-crm-canvas px-2 text-left text-sm font-medium text-crm-text"
              aria-expanded={profilAcik}
              onClick={() => setProfilAcik((v) => !v)}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-crm-accent text-xs font-bold text-crm-text">
                {(kullanici?.ad ?? '?').slice(0, 1).toLocaleUpperCase('tr')}
              </span>
              <span className="hidden max-w-[7rem] truncate sm:inline">
                {kullanici?.ad ?? 'Profil'}
              </span>
            </button>
            {profilMenusu}
          </div>
        </div>
      </header>

      {profilAcik ? (
        <button
          type="button"
          className="fixed inset-0 z-20 cursor-default bg-transparent"
          aria-label="Kapat"
          onClick={() => setProfilAcik(false)}
        />
      ) : null}

      <div className="flex min-h-0 flex-1">
        <div className="hidden lg:block">{kenarIcerik}</div>

        {kenarAcik ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 bg-crm-text/20 backdrop-blur-[1px] lg:hidden"
              aria-label="Menüyü kapat"
              onClick={() => setKenarAcik(false)}
            />
            <div className="fixed inset-y-0 left-0 z-50 w-[min(18rem,92vw)] shadow-xl lg:hidden">
              {kenarIcerik}
            </div>
          </>
        ) : null}

        <main className="min-w-0 flex-1 overflow-auto">
          {kesfetPanel ? (
            <Outlet />
          ) : (
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
              <Outlet />
            </div>
          )}
        </main>
      </div>

      <button
        type="button"
        className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-crm-border bg-crm-surface text-lg font-semibold text-crm-indigo shadow-md transition hover:bg-crm-canvas"
        title="Yardım"
        aria-label="Yardım paneli"
        onClick={() => setYardimAcik(true)}
      >
        ?
      </button>
    </div>
  )
}
