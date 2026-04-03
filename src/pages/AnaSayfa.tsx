import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GorevKutusuOzet } from '../components/GorevKutusuOzet'
import { useCrm } from '../context/CrmContext'
import { son30GunSatisToplam } from '../lib/crmOzet'
import { depoAktifListeSirala } from '../lib/depoKuyruk'
import { onayliTahsilatSon7Gun } from '../lib/finansHesap'
import { tutarFormatla } from '../lib/format'
import { bugunYapilacaklar } from '../lib/gorevYardim'
import {
  KURULUM_SIHIRBAZI_GUNCELLENDI,
  kurulumSihirbaziOku,
} from '../lib/kurulumSihirbaziDepolama'
import {
  aktifOrgKullanicisi,
  orgYonetimOku,
  kullaniciModulErisir,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import { SISTEM_ROL_LABEL } from '../lib/orgYonetimiTipleri'
import { kdvBol, teklifAraToplamKdvHaric } from '../lib/teklifHesap'
import type { DepoIsEmri, Gorev, Teklif } from '../types'
import {
  DEPO_DURUM_LABEL,
  GOREV_DURUM_LABEL,
  GOREV_ONCELIK_LABEL,
} from '../types'
import {
  crmCard,
  crmGhostBtn,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
} from '../ui/crmUi'

function bugunBaslik(): string {
  const t = new Date()
  return t.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

function teklifOnayBekliyorMu(t: Teklif): boolean {
  return t.onayAdimlari.some((a) => a.durum === 'beklemede')
}

function onayBekleyenTekliflerSirali(teklifler: Teklif[]): Teklif[] {
  return teklifler
    .filter(teklifOnayBekliyorMu)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
}

export function AnaSayfa() {
  const {
    teklifler,
    depoIslemleri,
    whatsappKuyruk,
    satislar,
    tahsilatlar,
    urunler,
    customers,
    gorevler,
  } = useCrm()

  const [kurulumTamam, setKurulumTamam] = useState(
    () => kurulumSihirbaziOku().tamamlandi,
  )
  const [orgV, setOrgV] = useState(0)

  useEffect(() => {
    function yenile() {
      setKurulumTamam(kurulumSihirbaziOku().tamamlandi)
    }
    window.addEventListener(KURULUM_SIHIRBAZI_GUNCELLENDI, yenile)
    window.addEventListener('storage', yenile)
    return () => {
      window.removeEventListener(KURULUM_SIHIRBAZI_GUNCELLENDI, yenile)
      window.removeEventListener('storage', yenile)
    }
  }, [])

  useEffect(() => {
    const b = () => setOrgV((v) => v + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, b)
    return () => window.removeEventListener(ORG_YONETIM_GUNCELLENDI, b)
  }, [])

  const org = useMemo(() => orgYonetimOku(), [orgV])
  const ku = aktifOrgKullanicisi(org)
  const rolEtiket = ku ? SISTEM_ROL_LABEL[ku.rol] : ''

  const magazaProfil =
    ku?.rol === 'personel' && !kullaniciModulErisir(org, 'finans')

  const waBekleyen = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'bekliyor').length,
    [whatsappKuyruk],
  )

  const satis30Tutar = useMemo(
    () => son30GunSatisToplam(satislar),
    [satislar],
  )

  const satis30Sayi = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
    return satislar.filter((s) => new Date(s.createdAt).getTime() >= cutoff)
      .length
  }, [satislar])

  const dusukStok = useMemo(
    () => urunler.filter((u) => u.aktif && u.stokMiktar <= u.kritikStok).length,
    [urunler],
  )

  const tahsilatHaftaTutar = useMemo(() => {
    if (magazaProfil) return 0
    return onayliTahsilatSon7Gun(tahsilatlar).reduce((a, t) => a + t.tutar, 0)
  }, [tahsilatlar, magazaProfil])

  const tahsilatHaftaSayi = useMemo(() => {
    if (magazaProfil) return 0
    return onayliTahsilatSon7Gun(tahsilatlar).length
  }, [tahsilatlar, magazaProfil])

  const depoSirali = useMemo(
    () => depoAktifListeSirala(depoIslemleri).slice(0, 5),
    [depoIslemleri],
  )

  const teklifOnayListe = useMemo(
    () => onayBekleyenTekliflerSirali(teklifler).slice(0, 5),
    [teklifler],
  )

  const bugunGorevler = useMemo(
    () => bugunYapilacaklar(gorevler).slice(0, 5),
    [gorevler],
  )

  const musteriAd = (id: string) =>
    customers.find((c) => c.id === id)?.unvan ?? '—'

  return (
    <div className="space-y-8">
      <section
        className="overflow-hidden rounded-2xl border border-crm-border bg-gradient-to-br from-[color-mix(in_oklab,var(--color-crm-accent)_22%,var(--color-crm-surface))] via-crm-surface to-[color-mix(in_oklab,var(--color-crm-brand)_8%,var(--color-crm-canvas))] shadow-sm"
      >
        <div className="flex flex-col gap-5 px-5 py-6 sm:px-7 sm:py-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-crm-muted">
              {bugunBaslik()}
            </p>
            <h1 className={crmPageTitle}>Ana Sayfa</h1>
            <p className={crmPageDesc}>
              {magazaProfil
                ? 'Günlük özet ve hızlı erişim. Detaylı yönetim menüden.'
                : 'Satış, stok, tahsilat ve operasyon tek ekranda.'}
              {rolEtiket ? ` · ${rolEtiket}` : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/teklifler" className={crmPrimaryBtn}>
              Teklif ve satış
            </Link>
            <Link to="/musteriler" className={crmGhostBtn}>
              Müşteri
            </Link>
            {!magazaProfil ? (
              <Link to="/finans" className={crmGhostBtn}>
                Tahsilat
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {!kurulumTamam ? (
        <div className="rounded-xl border border-amber-200/80 bg-[color-mix(in_oklab,var(--color-crm-warning)_12%,var(--color-crm-surface))] px-4 py-3 text-sm text-crm-text">
          <strong>Kurulum:</strong> Birkaç adımda firmayı tanımlayın.{' '}
          <Link
            to="/kurulum"
            className="font-semibold text-crm-text underline-offset-2 hover:underline"
          >
            Başlat
          </Link>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <OzetKart
          baslik="Satış"
          to="/satis-performans"
          vurgu={satis30Tutar > 0}
          ana={
            satis30Tutar > 0 ? (
              <span className="tabular-nums">{tutarFormatla(satis30Tutar)}</span>
            ) : (
              <span className="text-lg font-medium text-crm-muted">
                Henüz kayıt yok
              </span>
            )
          }
          alt={
            satis30Sayi > 0
              ? `Son 30 gün · ${satis30Sayi} kayıt`
              : 'Son 30 gün ciro'
          }
        />
        <OzetKart
          baslik="Kritik stok"
          to="/urunler"
          vurgu={dusukStok > 0}
          ana={
            <span className="tabular-nums text-2xl font-semibold">
              {dusukStok}
            </span>
          }
          alt={
            dusukStok > 0
              ? 'Kritik eşik ve altı · aktif ürün'
              : 'Kritik eşik altında ürün yok'
          }
        />
        {magazaProfil ? (
          <OzetKart
            baslik="Tahsilat"
            to="/musteriler"
            vurgu={false}
            ana={
              <span className="text-sm font-medium leading-snug text-crm-muted">
                Finans modülüne erişiminiz yok; tahsilat özeti gösterilmez.
              </span>
            }
            alt="Yöneticinizden yetki isteyebilirsiniz"
          />
        ) : (
          <OzetKart
            baslik="Tahsilat"
            to="/finans"
            vurgu={tahsilatHaftaTutar > 0}
            ana={
              tahsilatHaftaTutar > 0 ? (
                <span className="tabular-nums">
                  {tutarFormatla(tahsilatHaftaTutar)}
                </span>
              ) : (
                <span className="text-lg font-medium text-crm-muted">
                  Henüz kayıt yok
                </span>
              )
            }
            alt={
              tahsilatHaftaSayi > 0
                ? `Son 7 gün · onaylı · ${tahsilatHaftaSayi} fiş`
                : 'Son 7 gün · onaylı tahsilat'
            }
          />
        )}
        <OzetKart
          baslik="WhatsApp"
          to="/ayarlar/bildirim-whatsapp"
          vurgu={waBekleyen > 0}
          ana={
            <span className="tabular-nums text-2xl font-semibold">
              {waBekleyen}
            </span>
          }
          alt={
            waBekleyen > 0
              ? 'Kuyrukta gönderim bekliyor'
              : 'Bekleyen mesaj yok'
          }
        />
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold text-crm-text">Operasyon</h2>
          <p className="text-xs text-crm-muted">
            Depo, onay ve bugünkü görevler
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <OperasyonKutu
            baslik="Depo işleri"
            bosMetin="Açık depo işi yok."
            bosCta={{ to: '/depo', label: 'Depo paneli' }}
          >
            {depoSirali.length === 0 ? null : (
              <ul className="divide-y divide-crm-border">
                {depoSirali.map((d) => (
                  <DepoSatir key={d.id} d={d} />
                ))}
              </ul>
            )}
          </OperasyonKutu>
          <OperasyonKutu
            baslik="Onay bekleyen teklifler"
            bosMetin="Onay bekleyen adım yok."
            bosCta={{ to: '/teklifler', label: 'Teklifler' }}
          >
            {teklifOnayListe.length === 0 ? null : (
              <ul className="divide-y divide-crm-border">
                {teklifOnayListe.map((t) => (
                  <TeklifOnaySatir
                    key={t.id}
                    t={t}
                    musteriUnvan={musteriAd(t.musteriId)}
                  />
                ))}
              </ul>
            )}
          </OperasyonKutu>
          <OperasyonKutu
            baslik="Bugünkü görevler"
            bosMetin="Bugün son tarihli veya hatırlatmalı açık görev yok."
            bosCta={{ to: '/gorevler', label: 'Görevler' }}
          >
            {bugunGorevler.length === 0 ? null : (
              <ul className="divide-y divide-crm-border">
                {bugunGorevler.map((g) => (
                  <GorevSatir key={g.id} g={g} />
                ))}
              </ul>
            )}
          </OperasyonKutu>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GorevKutusuOzet />
        </div>
        <div className={`${crmCard} space-y-3 p-4`}>
          <h2 className="text-sm font-semibold text-crm-text">Kısa yollar</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                className="font-medium text-crm-text underline-offset-2 hover:underline"
                to="/urunler"
              >
                Ürün ve stok
              </Link>
            </li>
            <li>
              <Link
                className="font-medium text-crm-text underline-offset-2 hover:underline"
                to="/satis-arsivi"
              >
                Siparişler
              </Link>
            </li>
            {!magazaProfil ? (
              <li>
                <Link
                  className="font-medium text-crm-text underline-offset-2 hover:underline"
                  to="/gorevler"
                >
                  Görevler
                </Link>
              </li>
            ) : null}
            <li>
              <Link
                className="font-medium text-crm-text underline-offset-2 hover:underline"
                to="/yapay-zeka"
              >
                Yardımcılar
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function OzetKart({
  baslik,
  ana,
  alt,
  to,
  vurgu,
}: {
  baslik: string
  ana: ReactNode
  alt: string
  to: string
  vurgu?: boolean
}) {
  return (
    <Link
      to={to}
      className={`block rounded-xl border px-4 py-3 transition hover:border-crm-accent ${
        vurgu
          ? 'border-crm-accent bg-[color-mix(in_oklab,var(--color-crm-accent)_28%,var(--color-crm-surface))]'
          : 'border-crm-border bg-crm-surface'
      } shadow-sm`}
    >
      <p className="text-xs font-medium text-crm-muted">{baslik}</p>
      <div className="mt-1 min-h-[2rem] text-2xl font-semibold text-crm-text">
        {ana}
      </div>
      <p className="mt-1 text-[11px] leading-snug text-crm-muted">{alt}</p>
    </Link>
  )
}

function OperasyonKutu({
  baslik,
  children,
  bosMetin,
  bosCta,
}: {
  baslik: string
  children: ReactNode
  bosMetin: string
  bosCta: { to: string; label: string }
}) {
  const dolu = children != null

  return (
    <div className={`${crmCard} flex flex-col overflow-hidden`}>
      <div
        className={`${crmTableHead} border-b border-crm-border px-4 py-2.5 normal-case tracking-normal`}
      >
        <span className="text-sm font-semibold text-crm-text">{baslik}</span>
      </div>
      <div className="min-h-[7.5rem] flex-1 p-0">
        {dolu ? (
          children
        ) : (
          <div className="flex h-full flex-col justify-center gap-2 px-4 py-5 text-sm text-crm-muted">
            <p>{bosMetin}</p>
            <Link
              to={bosCta.to}
              className="text-sm font-semibold text-[#237078] underline-offset-2 hover:underline"
            >
              {bosCta.label}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function DepoSatir({ d }: { d: DepoIsEmri }) {
  const plan = d.planlananTeslimat?.slice(0, 10)
  return (
    <li>
      <Link
        to={`/depo/${d.id}`}
        className="flex flex-col gap-0.5 px-4 py-2.5 text-sm transition hover:bg-crm-canvas"
      >
        <span className="font-medium text-crm-text">{d.depoFisNo}</span>
        <span className="text-xs text-crm-muted">
          {DEPO_DURUM_LABEL[d.durum]}
          {plan ? ` · Plan: ${plan}` : ''}
        </span>
      </Link>
    </li>
  )
}

function TeklifOnaySatir({
  t,
  musteriUnvan,
}: {
  t: Teklif
  musteriUnvan: string
}) {
  const ara = teklifAraToplamKdvHaric(t.kalemler, t.genelIskontoYuzde)
  const { genelToplam } = kdvBol(ara, t.kdvOrani)
  return (
    <li>
      <Link
        to={`/teklifler/${t.id}`}
        className="flex flex-col gap-0.5 px-4 py-2.5 text-sm transition hover:bg-crm-canvas"
      >
        <span className="font-medium text-crm-text">
          {t.teklifNo} · {tutarFormatla(genelToplam)}
        </span>
        <span className="line-clamp-1 text-xs text-crm-muted">
          {musteriUnvan}
        </span>
      </Link>
    </li>
  )
}

function GorevSatir({ g }: { g: Gorev }) {
  return (
    <li>
      <Link
        to="/gorevler"
        className="flex flex-col gap-0.5 px-4 py-2.5 text-sm transition hover:bg-crm-canvas"
      >
        <span className="line-clamp-2 font-medium text-crm-text">{g.baslik}</span>
        <span className="text-xs text-crm-muted">
          {GOREV_ONCELIK_LABEL[g.oncelik]} · {GOREV_DURUM_LABEL[g.durum]}
        </span>
      </Link>
    </li>
  )
}
