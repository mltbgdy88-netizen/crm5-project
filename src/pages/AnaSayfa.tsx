import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { GorevKutusuOzet } from '../components/GorevKutusuOzet'
import { useCrm } from '../context/CrmContext'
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
import {
  crmGhostBtn,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

function bugunBaslik(): string {
  const t = new Date()
  return t.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function AnaSayfa() {
  const {
    teklifler,
    depoIslemleri,
    whatsappKuyruk,
    satislar,
    tahsilatlar,
    urunler,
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

  const onayBekleyen = useMemo(
    () =>
      teklifler.filter((t) =>
        t.onayAdimlari.some((a) => a.durum === 'beklemede'),
      ).length,
    [teklifler],
  )

  const depoHazirlik = useMemo(
    () =>
      depoIslemleri.filter((d) =>
        ['bekliyor', 'hazirlaniyor', 'hazir'].includes(d.durum),
      ).length,
    [depoIslemleri],
  )

  const yolda = useMemo(
    () => depoIslemleri.filter((d) => d.durum === 'yolda').length,
    [depoIslemleri],
  )

  const waBekleyen = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'bekliyor').length,
    [whatsappKuyruk],
  )

  const sonSatisSayisi = useMemo(() => {
    const son7 = Date.now() - 7 * 24 * 60 * 60 * 1000
    return satislar.filter(
      (s) => new Date(s.createdAt).getTime() >= son7,
    ).length
  }, [satislar])

  const sonTahsilat = useMemo(() => {
    const son7 = Date.now() - 7 * 24 * 60 * 60 * 1000
    return tahsilatlar.filter(
      (x) => new Date(x.createdAt).getTime() >= son7,
    ).length
  }, [tahsilatlar])

  const dusukStok = useMemo(() => {
    return urunler.filter((u) => u.aktif && u.stokMiktar <= u.kritikStok).length
  }, [urunler])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-crm-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-crm-muted">
            {bugunBaslik()}
          </p>
          <h1 className={crmPageTitle}>İş masası</h1>
          <p className={crmPageDesc}>
            {magazaProfil
              ? 'Hızlı işlemler ve bugünkü özet. Detaylı yönetim ekranları menüden.'
              : 'Bugün öncelik vereceğiniz işler, depo ve onaylar tek bakışta.'}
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

      {!kurulumTamam ? (
        <div className="rounded-xl border border-amber-200/80 bg-[color-mix(in_oklab,var(--color-crm-warning)_12%,var(--color-crm-surface))] px-4 py-3 text-sm text-crm-text">
          <strong>Kurulum:</strong> Birkaç adımda firmayı tanımlayın.{' '}
          <Link to="/kurulum" className="font-semibold text-crm-text underline-offset-2 hover:underline">
            Başlat
          </Link>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatKutu
          baslik="Onay bekleyen"
          deger={onayBekleyen}
          hint="Teklif adımları"
          to="/teklifler"
          vurgu={onayBekleyen > 0}
        />
        <StatKutu
          baslik="Depo hazırlık"
          deger={depoHazirlik}
          hint="Bekleyen ve hazırlanan"
          to="/depo"
          vurgu={depoHazirlik > 0}
        />
        <StatKutu
          baslik="Yolda"
          deger={yolda}
          hint="Sevkatta"
          to="/depo"
          vurgu={yolda > 0}
        />
        <StatKutu
          baslik="WhatsApp kuyruğu"
          deger={waBekleyen}
          hint="Gönderim bekliyor"
          to="/ayarlar/bildirim-whatsapp"
          vurgu={waBekleyen > 0}
        />
      </div>

      {!magazaProfil ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <OzetSatir label="Son 7 gün · satış kaydı" value={String(sonSatisSayisi)} />
          <OzetSatir label="Son 7 gün · tahsilat" value={String(sonTahsilat)} />
          <OzetSatir
            label="Kritik stok · ürün"
            value={String(dusukStok)}
            alert={dusukStok > 0}
          />
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GorevKutusuOzet />
        </div>
        <div className="space-y-3 rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-crm-text">Kısa yollar</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link className="font-medium text-crm-text underline-offset-2 hover:underline" to="/urunler">
                Ürün ve stok
              </Link>
            </li>
            <li>
              <Link className="font-medium text-crm-text underline-offset-2 hover:underline" to="/satis-arsivi">
                Siparişler
              </Link>
            </li>
            {!magazaProfil ? (
              <li>
                <Link className="font-medium text-crm-text underline-offset-2 hover:underline" to="/gorevler">
                  Görevler
                </Link>
              </li>
            ) : null}
            <li>
              <Link className="font-medium text-crm-text underline-offset-2 hover:underline" to="/yapay-zeka">
                Yardımcılar
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function OzetSatir({
  label,
  value,
  alert,
}: {
  label: string
  value: string
  alert?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${
        alert
          ? 'border-red-200 bg-red-50/80 text-red-950 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-100'
          : 'border-crm-border bg-crm-surface'
      }`}
    >
      <p className="text-crm-muted">{label}</p>
      <p className="mt-0.5 text-lg font-semibold tabular-nums text-crm-text">
        {value}
      </p>
    </div>
  )
}

function StatKutu({
  baslik,
  deger,
  hint,
  to,
  vurgu,
}: {
  baslik: string
  deger: number
  hint: string
  to: string
  vurgu?: boolean
}) {
  return (
    <Link
      to={to}
      className={`block rounded-xl border px-4 py-3 transition hover:border-crm-accent ${
        vurgu
          ? 'border-crm-accent bg-[color-mix(in_oklab,var(--color-crm-accent)_35%,var(--color-crm-surface))]'
          : 'border-crm-border bg-crm-surface'
      } shadow-sm`}
    >
      <p className="text-xs font-medium text-crm-muted">{baslik}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-crm-text">
        {deger}
      </p>
      <p className="mt-0.5 text-[11px] text-crm-muted">{hint}</p>
    </Link>
  )
}
