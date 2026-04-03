import type { FormEvent, ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  KURULUM_SIHIRBAZI_GUNCELLENDI,
  kurulumSihirbaziOku,
} from '../lib/kurulumSihirbaziDepolama'
import { musteriAcikBakiye } from '../lib/finansHesap'
import { saasOku, SAAS_GUNCELLENDI } from '../lib/saasDepolama'
import { tutarFormatla, tarihFormatla } from '../lib/format'
import { kdvBol, teklifAraToplamKdvHaric } from '../lib/teklifHesap'
import {
  aktifOrgKullanicisi,
  orgYonetimOku,
  kullaniciModulErisir,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import { SISTEM_ROL_LABEL } from '../lib/orgYonetimiTipleri'
import type { DepoIsEmri, Musteri, Satis, Teklif } from '../types'
import { DEPO_DURUM_LABEL } from '../types'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPrimaryBtn,
  crmSecondaryBtn,
} from '../ui/crmUi'

function bugunBaslik(): string {
  const t = new Date()
  return t.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

function teklifGenelToplam(t: Teklif): number {
  const ara = teklifAraToplamKdvHaric(t.kalemler, t.genelIskontoYuzde)
  return kdvBol(ara, t.kdvOrani).genelToplam
}

function musteriAdi(musteriler: Musteri[], id: string): string {
  return musteriler.find((m) => m.id === id)?.unvan ?? '—'
}

/**
 * Referans pano şablonu + canlı özet verileri (`useCrm`).
 * Renkler CRM tema token’larıdır (mockup paleti kopyalanmaz).
 */
export function TasarimOrnekPano() {
  const navigate = useNavigate()
  const {
    teklifler,
    depoIslemleri,
    whatsappKuyruk,
    satislar,
    tahsilatlar,
    urunler,
    customers,
  } = useCrm()

  const [kurulumTamam, setKurulumTamam] = useState(
    () => kurulumSihirbaziOku().tamamlandi,
  )
  const [orgV, setOrgV] = useState(0)
  const [saasVersiyon, setSaasVersiyon] = useState(0)
  const [ara, setAra] = useState('')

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

  useEffect(() => {
    const s = () => setSaasVersiyon((v) => v + 1)
    window.addEventListener(SAAS_GUNCELLENDI, s)
    return () => window.removeEventListener(SAAS_GUNCELLENDI, s)
  }, [])

  const org = useMemo(() => orgYonetimOku(), [orgV])
  const ku = aktifOrgKullanicisi(org)
  const rolEtiket = ku ? SISTEM_ROL_LABEL[ku.rol] : ''
  const magazaProfil =
    ku?.rol === 'personel' && !kullaniciModulErisir(org, 'finans')

  const tenantId = useMemo(() => saasOku().tenantId, [saasVersiyon])

  const bugunMs = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d.getTime()
  }, [])

  const waBekleyen = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'bekliyor').length,
    [whatsappKuyruk],
  )

  const aktifTeklifler = useMemo(
    () =>
      teklifler.filter(
        (t) => !['iptal', 'reddedildi', 'satisa_donustu'].includes(t.durum),
      ),
    [teklifler],
  )

  const teklifOzet = useMemo(() => {
    const taslak = aktifTeklifler.filter((t) => t.durum === 'taslak').length
    const surecte = aktifTeklifler.filter((t) =>
      ['gonderildi', 'onay_bekliyor'].includes(t.durum),
    ).length
    const onayli = aktifTeklifler.filter((t) => t.durum === 'onaylandi').length
    return {
      toplam: aktifTeklifler.length,
      satirlar: [
        ['Taslak', String(taslak)],
        ['Gönderim / onay sürecinde', String(surecte)],
        ['Onaylı', String(onayli)],
      ] as [string, string][],
    }
  }, [aktifTeklifler])

  const kritikUrunler = useMemo(() => {
    const liste = urunler.filter((u) => u.aktif && u.stokMiktar <= u.kritikStok)
    const sayi = liste.length
    const ornek = [...liste]
      .sort((a, b) => a.stokMiktar - b.stokMiktar)
      .slice(0, 3)
      .map(
        (u) =>
          [u.kod || u.ad, `${u.stokMiktar} ${u.birim}`] as [string, string],
      )
    const satirlar: [string, string][] =
      sayi === 0 ? [['Kritik stok yok', '—']] : ornek
    return { sayi, satirlar }
  }, [urunler])

  const cariOzet = useMemo(() => {
    const borclu = customers.filter(
      (c) => musteriAcikBakiye(satislar, tahsilatlar, c.id) > 0.01,
    )
    const vadesiGecmis = satislar.filter(
      (s) =>
        s.odemeDurumu !== 'tamam' &&
        new Date(s.vadeTarihi).getTime() < bugunMs,
    ).length
    const kismi = satislar.filter((s) => s.odemeDurumu === 'kismi').length
    return {
      borcluSayi: borclu.length,
      satirlar: [
        ['Borçlu cari', String(borclu.length)],
        ['Vadesi geçen satış', String(vadesiGecmis)],
        ['Kısmi ödemeli satış', String(kismi)],
      ] as [string, string][],
    }
  }, [customers, satislar, tahsilatlar, bugunMs])

  const tahsilatOzet = useMemo(() => {
    const cariBakiyeler = customers.map((c) => ({
      c,
      bakiye: musteriAcikBakiye(satislar, tahsilatlar, c.id),
    }))
    const borclu = cariBakiyeler.filter((x) => x.bakiye > 0.01)
    const toplam = borclu.reduce((s, x) => s + x.bakiye, 0)
    const ust = [...borclu]
      .sort((a, b) => b.bakiye - a.bakiye)
      .slice(0, 3)
      .map(
        (x) =>
          [
            x.c.unvan.length > 28 ? `${x.c.unvan.slice(0, 26)}…` : x.c.unvan,
            tutarFormatla(x.bakiye),
          ] as [string, string],
      )
    const satirlar =
      ust.length > 0
        ? ust
        : ([['Borç bakiyesi yok', '—']] as [string, string][])
    return { toplam, satirlar }
  }, [customers, satislar, tahsilatlar])

  const onayBekleyenTeklifler = useMemo(() => {
    return teklifler
      .filter((t) => t.onayAdimlari.some((a) => a.durum === 'beklemede'))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
  }, [teklifler])

  const onayListeSatirlari = useMemo(() => {
    return onayBekleyenTeklifler.slice(0, 5).map((t) => {
      const adim = t.onayAdimlari.find((a) => a.durum === 'beklemede')
      return [
        t.teklifNo,
        adim?.rolAdi ?? 'Onay',
        tutarFormatla(teklifGenelToplam(t)),
      ] as [string, string, string]
    })
  }, [onayBekleyenTeklifler])

  const satisById = useMemo(() => {
    const m = new Map<string, Satis>()
    for (const s of satislar) m.set(s.id, s)
    return m
  }, [satislar])

  const depoHazirListe = useMemo(() => {
    return depoIslemleri
      .filter((d) => d.durum === 'hazir')
      .sort(
        (a, b) =>
          new Date(a.planlananTeslimat).getTime() -
          new Date(b.planlananTeslimat).getTime(),
      )
      .slice(0, 5)
  }, [depoIslemleri])

  const teslimSatirlari = useMemo(() => {
    return depoHazirListe.map((d) => {
      const s = satisById.get(d.satisId)
      const kalem = s ? `${s.kalemler.length} kalem` : '—'
      return [
        d.depoFisNo,
        kalem,
        tarihFormatla(d.planlananTeslimat),
      ] as [string, string, string]
    })
  }, [depoHazirListe, satisById])

  const yoldaListe = useMemo(() => {
    return depoIslemleri
      .filter((d) => d.durum === 'yolda')
      .sort(
        (a, b) =>
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
      )
      .slice(0, 5)
  }, [depoIslemleri])

  const kargoSatirlari = useMemo(() => {
    if (yoldaListe.length === 0) {
      return [] as [string, string, string][]
    }
    return yoldaListe.map((d) => {
      const s = satisById.get(d.satisId)
      const mAd = s ? musteriAdi(customers, s.musteriId) : '—'
      return [
        d.teslimFisNo || d.depoFisNo,
        DEPO_DURUM_LABEL[d.durum],
        mAd.length > 20 ? `${mAd.slice(0, 18)}…` : mAd,
      ] as [string, string, string]
    })
  }, [yoldaListe, satisById, customers])

  const hazirlikListe = useMemo(() => {
    return depoIslemleri
      .filter((d) => ['bekliyor', 'hazirlaniyor'].includes(d.durum))
      .sort((a, b) => a.hazirlamaSirasi - b.hazirlamaSirasi)
      .slice(0, 5)
  }, [depoIslemleri])

  const hazirlikSatirlari = useMemo(() => {
    return hazirlikListe.map((d: DepoIsEmri) => {
      const s = satisById.get(d.satisId)
      const oncelik =
        d.sevkOnceligi === 'acil' || d.sevkOnceligi === 'yuksek'
          ? 'Öncelik yüksek'
          : 'Normal'
      return [
        d.depoFisNo,
        s ? `${s.kalemler.length} kalem` : '—',
        oncelik,
      ] as [string, string, string]
    })
  }, [hazirlikListe, satisById])

  const tedarikSatirlari = useMemo(() => {
    const aday = urunler
      .filter((u) => u.aktif && u.stokMiktar <= u.kritikStok)
      .sort((a, b) => a.stokMiktar - b.stokMiktar)
      .slice(0, 5)
    if (aday.length === 0) {
      return [] as [string, string, string][]
    }
    return aday.map((u) => [
      u.kod || u.ad,
      `${u.tedarikSuresiGun} gün tedarik`,
      `${u.stokMiktar} stok`,
    ]) as [string, string, string][]
  }, [urunler])

  const tahsilatListeSatirlari = useMemo(() => {
    return [...customers]
      .map((c) => ({
        c,
        bakiye: musteriAcikBakiye(satislar, tahsilatlar, c.id),
      }))
      .filter((x) => x.bakiye > 0.01)
      .sort((a, b) => b.bakiye - a.bakiye)
      .slice(0, 5)
      .map((x) => {
        const vadeSatis = satislar
          .filter((s) => s.musteriId === x.c.id && s.odemeDurumu !== 'tamam')
          .sort(
            (a, b) =>
              new Date(a.vadeTarihi).getTime() -
              new Date(b.vadeTarihi).getTime(),
          )[0]
        const vadeEtiket = vadeSatis
          ? `Vade ${tarihFormatla(vadeSatis.vadeTarihi)}`
          : 'Vade —'
        const unvan =
          x.c.unvan.length > 22 ? `${x.c.unvan.slice(0, 20)}…` : x.c.unvan
        return [unvan, tutarFormatla(x.bakiye), vadeEtiket] as [
          string,
          string,
          string,
        ]
      })
  }, [customers, satislar, tahsilatlar])

  const onayBekleyenSayi = onayBekleyenTeklifler.length
  const depoHazirlikSayisi = useMemo(
    () =>
      depoIslemleri.filter((d) =>
        ['bekliyor', 'hazirlaniyor', 'hazir'].includes(d.durum),
      ).length,
    [depoIslemleri],
  )

  const asistanSatirlari = useMemo(() => {
    const out: string[] = []
    if (onayBekleyenSayi > 0) {
      out.push(
        `${onayBekleyenSayi} teklifte onay adımı bekliyor; teklif listesini kontrol edin.`,
      )
    }
    if (cariOzet.borcluSayi > 0) {
      out.push(
        `${cariOzet.borcluSayi} caride açık bakiye var; tahsilat ve vadeleri gözden geçirin.`,
      )
    }
    if (depoHazirlikSayisi > 0) {
      out.push(
        `${depoHazirlikSayisi} depo iş emri açık; hazırlık ve sevkiyat kuyruğunu kontrol edin.`,
      )
    }
    if (kritikUrunler.sayi > 0) {
      out.push(
        `${kritikUrunler.sayi} ürün kritik stok altında; sipariş veya transfer planlayın.`,
      )
    }
    if (out.length === 0) {
      return ['Şu an zorunlu uyarı yok; rutin takip için modül kısayollarını kullanın.']
    }
    return out.slice(0, 4)
  }, [
    onayBekleyenSayi,
    cariOzet.borcluSayi,
    depoHazirlikSayisi,
    kritikUrunler.sayi,
  ])

  function araGonder(e: FormEvent) {
    e.preventDefault()
    const t = ara.trim()
    if (t) navigate('/musteriler', { state: { baslangicAra: t } })
    else navigate('/musteriler')
  }

  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-crm-muted">
          {bugunBaslik()}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-crm-text">
          Pano
        </h1>
        <p className={crmPageDesc}>
          Teklif, depo, cari ve bildirim özeti. Yerleşim referans şablona göredir.
          {rolEtiket ? ` · ${rolEtiket}` : null}
        </p>
      </div>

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

      <form
        onSubmit={araGonder}
        className={`${crmCard} flex flex-wrap items-end gap-3 p-3 sm:p-4`}
        aria-label="Üst araç şeridi"
      >
        <div className="w-full min-w-[8rem] max-w-xs sm:w-auto">
          <label className={crmLabel}>Kiracı / firma kodu</label>
          <input
            className={crmInput}
            type="text"
            value={tenantId}
            readOnly
            title="SaaS kiracı tanımlayıcısı"
          />
        </div>
        <div className="min-w-[12rem] flex-1">
          <label className={crmLabel}>Ara</label>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-crm-muted">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </span>
            <input
              className={`${crmInput} mt-0 pl-9`}
              type="search"
              placeholder="Müşteri ara… Enter ile listeye git"
              value={ara}
              onChange={(e) => setAra(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className={crmSecondaryBtn}>
          Müşterilerde aç
        </button>
      </form>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,20rem)] lg:items-stretch">
        <div
          className={`${crmCard} relative flex min-h-[10rem] flex-col justify-between overflow-hidden p-5 sm:p-6 lg:min-h-[11rem]`}
        >
          <div className="relative z-[1] max-w-xl">
            <p className="text-sm font-medium text-crm-muted">Günün özeti</p>
            <h2 className="mt-1 text-lg font-semibold text-crm-text sm:text-xl">
              Teklif, depo ve tahsilat tek ekranda
            </h2>
            <p className="mt-2 text-sm text-crm-muted">
              Aşağıdaki kutularda canlı sayılar güncellenir; satırlara tıklayarak ilgili
              listelere gidebilirsiniz.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/teklifler" className={crmPrimaryBtn}>
                Tekliflere git
              </Link>
              <Link to="/musteriler" className={crmGhostBtn}>
                Müşteriler
              </Link>
              {!magazaProfil ? (
                <Link to="/finans" className={crmGhostBtn}>
                  Tahsilat
                </Link>
              ) : null}
            </div>
          </div>
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[color-mix(in_oklab,var(--color-crm-accent)_55%,transparent)] blur-2xl sm:h-52 sm:w-52"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute bottom-0 right-0 hidden h-36 w-44 rounded-tl-2xl bg-gradient-to-br from-crm-mint-hero to-crm-accent/30 sm:block"
            aria-hidden
          />
        </div>

        <div className={`${crmCard} flex flex-col justify-between p-5`}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">
              WhatsApp kuyruğu
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-crm-text">
              {waBekleyen}
            </p>
            <p className="mt-1 text-sm text-crm-muted">
              Bekleyen gönderim
            </p>
          </div>
          <Link to="/ayarlar/bildirim-whatsapp" className={`${crmGhostBtn} mt-4 w-full text-center`}>
            Merkeze git
          </Link>
        </div>
      </div>

      <div
        className={`grid gap-4 sm:grid-cols-2 ${magazaProfil ? '' : 'xl:grid-cols-4'}`}
      >
        <OzetKart
          to="/teklifler"
          tint="accent"
          baslik="Teklifler (aktif)"
          anaSayi={String(teklifOzet.toplam)}
          ikon={<BoltIcon />}
          satirlar={teklifOzet.satirlar}
        />
        <OzetKart
          to="/urunler"
          tint="success"
          baslik="Kritik stok"
          anaSayi={String(kritikUrunler.sayi)}
          ikon={<KutuIcon />}
          satirlar={kritikUrunler.satirlar}
        />
        {!magazaProfil ? (
          <>
            <OzetKart
              to="/finans"
              tint="indigo"
              baslik="Cari / borç özeti"
              anaSayi={String(cariOzet.borcluSayi)}
              ikon={<CariIcon />}
              satirlar={cariOzet.satirlar}
            />
            <OzetKart
              to="/finans"
              tint="warning"
              baslik="Toplam açık bakiye"
              anaSayi={tutarFormatla(tahsilatOzet.toplam)}
              ikon={<TahsilatIcon />}
              satirlar={tahsilatOzet.satirlar}
            />
          </>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <ListeKart
          baslik="Teslime hazır (depo)"
          sagUst={`${depoHazirListe.length} kayıt`}
          satirlar={teslimSatirlari}
          cta={<Link to="/depo" className={crmSecondaryBtn}>Depo</Link>}
        />
        <ListeKart
          baslik="Onay bekleyen teklifler"
          sagUst={`${onayBekleyenTeklifler.length} teklif`}
          satirlar={onayListeSatirlari}
          cta={<Link to="/teklifler" className={crmGhostBtn}>Teklifler</Link>}
        />
        <ListeKart
          baslik="Yoldaki sevkiyatlar"
          sagUst={`${yoldaListe.length} sevkiyat`}
          satirlar={kargoSatirlari}
          cta={<Link to="/depo" className={crmGhostBtn}>Depo paneli</Link>}
        />
        {!magazaProfil ? (
          <ListeKart
            baslik="Tahsilat önceliği (borç)"
            sagUst={`${tahsilatListeSatirlari.length} cari`}
            satirlar={tahsilatListeSatirlari}
            cta={<Link to="/finans" className={crmGhostBtn}>Finans</Link>}
          />
        ) : null}
        <ListeKart
          baslik="Depodan hazırlanacak"
          sagUst={`${hazirlikListe.length} iş emri`}
          satirlar={hazirlikSatirlari}
          cta={<Link to="/depo" className={crmGhostBtn}>İş listesi</Link>}
        />
        <ListeKart
          baslik="Tedarik / kritik stok"
          sagUst={`${tedarikSatirlari.length} ürün`}
          satirlar={tedarikSatirlari}
          cta={<Link to="/urunler" className={crmGhostBtn}>Stok</Link>}
        />
        <div className={`${crmCard} p-5 lg:col-span-2 xl:col-span-1`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">
                Öneriler
              </p>
              <h3 className="mt-1 text-sm font-semibold text-crm-text">Bugünkü özet</h3>
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-crm-text">
            {asistanSatirlari.map((satir, i) => (
              <li
                key={i}
                className="flex gap-2 rounded-lg border border-crm-border bg-crm-canvas/80 px-3 py-2"
              >
                <span className="text-crm-muted">•</span>
                <span>{satir}</span>
              </li>
            ))}
          </ul>
          {!magazaProfil ? (
            <Link
              to="/finans"
              className={`${crmGhostBtn} mt-4 inline-flex w-full justify-center`}
            >
              Finans ve tahsilat
            </Link>
          ) : (
            <Link
              to="/teklifler"
              className={`${crmGhostBtn} mt-4 inline-flex w-full justify-center`}
            >
              Tekliflere git
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

function tintIconBox(tint: 'accent' | 'success' | 'indigo' | 'warning') {
  const map = {
    accent: 'bg-crm-accent text-crm-text ring-crm-border/60',
    success:
      'bg-[color-mix(in_oklab,var(--color-crm-success)_18%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-success)_55%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-success)_22%,var(--color-crm-border))]',
    indigo:
      'bg-[color-mix(in_oklab,var(--color-crm-indigo)_14%,var(--color-crm-surface))] text-crm-indigo ring-[color-mix(in_oklab,var(--color-crm-indigo)_20%,var(--color-crm-border))]',
    warning:
      'bg-[color-mix(in_oklab,var(--color-crm-warning)_14%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-warning)_42%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-warning)_24%,var(--color-crm-border))]',
  } as const
  return `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${map[tint]}`
}

function OzetKart({
  tint,
  baslik,
  anaSayi,
  ikon,
  satirlar,
  altCta,
  to,
}: {
  tint: 'accent' | 'success' | 'indigo' | 'warning'
  baslik: string
  anaSayi: string
  ikon: ReactNode
  satirlar: [string, string][]
  altCta?: ReactNode
  to?: string
}) {
  const cls = `${crmCard} flex flex-col p-4 text-left transition hover:border-crm-accent`
  const govde = (
    <>
      <div className="flex items-start gap-3">
        <span className={tintIconBox(tint)} aria-hidden>
          {ikon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-crm-muted">{baslik}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-crm-text">
            {anaSayi}
          </p>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 border-t border-crm-border pt-3 text-sm">
        {satirlar.map(([k, v]) => (
          <div key={`${k}-${v}`} className="flex items-center justify-between gap-2">
            <dt className="truncate text-crm-muted">{k}</dt>
            <dd className="shrink-0 tabular-nums font-medium text-crm-text">{v}</dd>
          </div>
        ))}
      </dl>
      {altCta ? <div className="mt-3 flex justify-end">{altCta}</div> : null}
    </>
  )
  return to ? (
    <Link to={to} className={`${cls} block no-underline`}>
      {govde}
    </Link>
  ) : (
    <div className={cls}>{govde}</div>
  )
}

function ListeKart({
  baslik,
  sagUst,
  satirlar,
  cta,
}: {
  baslik: string
  sagUst: string
  satirlar: [string, string, string][]
  cta: ReactNode
}) {
  return (
    <div className={`${crmCard} flex flex-col p-4`}>
      <div className="flex items-start justify-between gap-2 border-b border-crm-border pb-3">
        <h3 className="text-sm font-semibold text-crm-text">{baslik}</h3>
        <span className="shrink-0 text-xs font-medium tabular-nums text-crm-muted">{sagUst}</span>
      </div>
      <div className="mt-2 flex-1 space-y-0">
        {satirlar.length === 0 ? (
          <p className="py-6 text-center text-sm text-crm-muted">Şu an kayıt yok.</p>
        ) : (
          satirlar.map((s) => (
            <div
              key={s[0]}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2 border-b border-crm-border/70 py-2.5 text-sm last:border-b-0"
            >
              <span className="truncate font-medium text-crm-text">{s[0]}</span>
              <span className="hidden text-crm-muted sm:inline sm:max-w-[7rem] sm:truncate sm:text-right">
                {s[1]}
              </span>
              <span className="text-right tabular-nums text-crm-muted sm:text-crm-text">{s[2]}</span>
            </div>
          ))
        )}
      </div>
      <div className="mt-3 flex justify-end">{cta}</div>
    </div>
  )
}

function BoltIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  )
}

function KutuIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  )
}

function CariIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m0-12h9.75m-9.75 0a1.125 1.125 0 00-1.125 1.125v.75m12 0h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m0 0h-9.75m9.75 0c-.621 0-1.125-.504-1.125-1.125v-.75m0 0H3.375m17.25 0v.75c0 .621-.504 1.125-1.125 1.125h-9.75m9.75 0c0 .621-.504 1.125-1.125 1.125H3.375m0 0h-.375c-.621 0-1.125-.504-1.125-1.125v-.75m0 0V9.75m0 0h9.75" />
    </svg>
  )
}

function TahsilatIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
    </svg>
  )
}
