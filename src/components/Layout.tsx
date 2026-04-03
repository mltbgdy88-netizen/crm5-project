import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import type { YetkiUyariLocationState } from '../lib/yetkiMesajlari'
import { YETKI_UYARI_STATE_KEY } from '../lib/yetkiMesajlari'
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
import { bildirimMerkeziEkle } from '../lib/bildirimMerkeziDepolama'
import { bugunYapilacaklar } from '../lib/gorevYardim'
import { BildirimMerkeziPanel } from './BildirimMerkeziPanel'
import { CommandPalette } from './CommandPalette'
import { YardimPaneli } from './YardimPaneli'
import {
  crmBadge,
  crmLink,
  crmNavGroupLabel,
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
  return active ? crmNavItemActive : crmNavItem
}

export function Layout() {
  const location = useLocation()
  const { pathname } = location
  const navigate = useNavigate()
  const yetkiUyariMesaji =
    (location.state as YetkiUyariLocationState | null)?.[
      YETKI_UYARI_STATE_KEY
    ] ?? null
  const kesfetPanel = pathname.startsWith('/kesfet')
  const { teklifler, depoIslemleri, whatsappKuyruk, gorevler } = useCrm()

  const [paletAcik, setPaletAcik] = useState(false)
  const [yardimAcik, setYardimAcik] = useState(false)
  const [profilAcik, setProfilAcik] = useState(false)
  const [bildirimAcik, setBildirimAcik] = useState(false)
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
    setBildirimAcik(false)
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

  const gorevBugunSayisi = useMemo(
    () => bugunYapilacaklar(gorevler).length,
    [gorevler],
  )

  const bildirimToplam = useMemo(
    () =>
      onayBekleyen +
      depoIsiAktif +
      waKuyrukBekliyor +
      gorevBugunSayisi,
    [
      onayBekleyen,
      depoIsiAktif,
      waKuyrukBekliyor,
      gorevBugunSayisi,
    ],
  )

  const oncekiBildirimSayac = useRef<{
    onay: number
    depo: number
    wa: number
    gorev: number
  } | null>(null)

  useEffect(() => {
    const cur = {
      onay: onayBekleyen,
      depo: depoIsiAktif,
      wa: waKuyrukBekliyor,
      gorev: gorevBugunSayisi,
    }
    if (oncekiBildirimSayac.current === null) {
      oncekiBildirimSayac.current = cur
      return
    }
    const p = oncekiBildirimSayac.current
    if (onayBekleyen > p.onay) {
      const d = onayBekleyen - p.onay
      bildirimMerkeziEkle({
        kaynak: 'onay',
        baslik:
          d === 1
            ? 'Yeni onay bekleyen teklif'
            : `${d} yeni onay bekleyen adımı`,
        href: '/teklifler',
      })
    }
    if (depoIsiAktif > p.depo) {
      const d = depoIsiAktif - p.depo
      bildirimMerkeziEkle({
        kaynak: 'depo',
        baslik:
          d === 1 ? 'Yeni açık depo işi' : `${d} yeni açık depo işi`,
        href: '/depo',
      })
    }
    if (waKuyrukBekliyor > p.wa) {
      const d = waKuyrukBekliyor - p.wa
      bildirimMerkeziEkle({
        kaynak: 'whatsapp',
        baslik:
          d === 1
            ? 'WhatsApp kuyruğunda yeni bekleyen'
            : `${d} yeni WhatsApp kuyruğu kaydı`,
        href: '/ayarlar/bildirim-whatsapp',
      })
    }
    if (gorevBugunSayisi > p.gorev) {
      const d = gorevBugunSayisi - p.gorev
      bildirimMerkeziEkle({
        kaynak: 'gorev',
        baslik:
          d === 1
            ? 'Bugünkü görev kutusuna yeni satır'
            : `Bugünkü görevler +${d}`,
        href: '/gorevler',
      })
    }
    oncekiBildirimSayac.current = cur
  }, [
    onayBekleyen,
    depoIsiAktif,
    waKuyrukBekliyor,
    gorevBugunSayisi,
  ])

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
            <p className={crmNavGroupLabel}>{grup.label}</p>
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

          <div className="relative z-[56]">
            <button
              type="button"
              className={`${crmTopbarIconBtn} relative`}
              title="Bildirim merkezi"
              aria-label="Bildirim merkezi"
              aria-expanded={bildirimAcik}
              onClick={() => {
                setBildirimAcik((v) => !v)
                setProfilAcik(false)
              }}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              {bildirimToplam > 0 ? (
                <span className={`${crmBadge} absolute -right-0.5 -top-0.5`}>
                  {bildirimToplam > 99 ? '99+' : bildirimToplam}
                </span>
              ) : null}
            </button>
            <BildirimMerkeziPanel
              open={bildirimAcik}
              onClose={() => setBildirimAcik(false)}
              toplamRozet={bildirimToplam}
              ozet={[
                {
                  baslik: 'Onay bekleyen teklif',
                  sayi: onayBekleyen,
                  href: '/teklifler',
                  aria: 'Tekliflere git',
                },
                {
                  baslik: 'Açık depo işi',
                  sayi: depoIsiAktif,
                  href: '/depo',
                  aria: 'Depo paneli',
                },
                {
                  baslik: 'WhatsApp kuyruğu (bekleyen)',
                  sayi: waKuyrukBekliyor,
                  href: '/ayarlar/bildirim-whatsapp',
                  aria: 'WhatsApp merkezi',
                },
                {
                  baslik: 'Bugün yapılacak görev',
                  sayi: gorevBugunSayisi,
                  href: '/gorevler',
                  aria: 'Görevler',
                },
              ]}
            />
          </div>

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
              onClick={() => {
                setBildirimAcik(false)
                setProfilAcik((v) => !v)
              }}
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
          {yetkiUyariMesaji ? (
            <div
              className="border-b border-amber-200/90 bg-amber-50 text-sm text-amber-950"
              role="alert"
            >
              <div className="mx-auto flex max-w-7xl items-start justify-between gap-3 px-4 py-3 sm:px-6">
                <p className="min-w-0 leading-snug">{yetkiUyariMesaji}</p>
                <button
                  type="button"
                  className="shrink-0 rounded-lg border border-amber-300/80 bg-white px-2.5 py-1 text-xs font-medium text-amber-950 hover:bg-amber-100/80"
                  onClick={() =>
                    navigate(
                      {
                        pathname,
                        search: location.search,
                        hash: location.hash,
                      },
                      { replace: true, state: {} },
                    )
                  }
                >
                  Kapat
                </button>
              </div>
            </div>
          ) : null}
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
