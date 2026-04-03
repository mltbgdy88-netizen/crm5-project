import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  kullaniciIslemErisir,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import {
  musteriAcikBakiyeTahsisBilgi,
  musteriTahsisToplami,
  satisTahsisOzeti,
} from '../application/finance/allocationBakiyeBilgi'
import { YETKI_YOK_FORM_MESAJ } from '../lib/yetkiMesajlari'
import {
  cariLimitAsildiMi,
  musteriAcikBakiye,
  onayliTahsilatBugun,
  onayliTahsilatSon7Gun,
  vadeYaklasiyorMu,
  vadesiGecmisMi,
} from '../lib/finansHesap'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import { makbuzYazdirPenceresi } from '../lib/makbuzYazdir'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'
import {
  TAHSILAT_KANAL_LABEL,
  type TahsilatKanali,
} from '../types'

const ODME_LABEL: Record<string, string> = {
  bekliyor: 'Açık',
  kismi: 'Kısmi ödeme',
  tamam: 'Kapandı',
}

export function Finans() {
  const {
    customers,
    satislar,
    tahsilatlar,
    paymentAllocations,
    finansAyar,
    tahsilatEkle,
    finansTahsilatOnayla,
    finansTahsilatReddet,
    tahsilatMakbuzYazdir,
    finansGenelAyarGuncelle,
  } = useCrm()

  const [musteriId, setMusteriId] = useState('')
  const [satisId, setSatisId] = useState<string>('')
  const [tutarStr, setTutarStr] = useState('')
  const [kanal, setKanal] = useState<TahsilatKanali>('havale')
  const [aciklama, setAciklama] = useState('')
  const [temsilciAdi, setTemsilciAdi] = useState('')

  const [orgV, setOrgV] = useState(0)
  useEffect(() => {
    const fn = () => setOrgV((x) => x + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, fn)
    window.addEventListener('storage', fn)
    return () => {
      window.removeEventListener(ORG_YONETIM_GUNCELLENDI, fn)
      window.removeEventListener('storage', fn)
    }
  }, [])
  const org = useMemo(() => orgYonetimOku(), [orgV])
  const canTahsilatKayit = kullaniciIslemErisir(org, 'tahsilat_kayit')
  const canTahsilatOnay = kullaniciIslemErisir(org, 'tahsilat_onay')
  const canFinansAyar = kullaniciIslemErisir(org, 'finans_ayar')

  const onayliBugun = useMemo(
    () => onayliTahsilatBugun(tahsilatlar),
    [tahsilatlar],
  )

  const onayliHafta = useMemo(
    () => onayliTahsilatSon7Gun(tahsilatlar),
    [tahsilatlar],
  )

  const toplamBugun = onayliBugun.reduce((a, t) => a + t.tutar, 0)
  const toplamHafta = onayliHafta.reduce((a, t) => a + t.tutar, 0)

  const kanalRaporu = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of onayliHafta) {
      const k = t.kanal
      m.set(k, (m.get(k) ?? 0) + t.tutar)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [onayliHafta])

  const temsilciRaporu = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of onayliHafta) {
      const ad = t.temsilciAdi.trim() || '—'
      m.set(ad, (m.get(ad) ?? 0) + t.tutar)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [onayliHafta])

  const vadesiGecen = useMemo(
    () => satislar.filter((s) => vadesiGecmisMi(s)),
    [satislar],
  )

  const vadeHatirlatma = useMemo(
    () =>
      satislar.filter(
        (s) =>
          vadeYaklasiyorMu(s, finansAyar.vadeUyariGun) &&
          !vadesiGecmisMi(s),
      ),
    [satislar, finansAyar.vadeUyariGun],
  )

  const faturalanmamis = useMemo(
    () => satislar.filter((s) => !s.faturalandi),
    [satislar],
  )

  const finansBekleyen = useMemo(
    () =>
      tahsilatlar.filter((t) => t.onayDurumu === 'finans_onayi_bekliyor'),
    [tahsilatlar],
  )

  const riskUyari = useMemo(() => {
    return customers.filter((m) => {
      const acik = musteriAcikBakiye(satislar, tahsilatlar, m.id)
      return (
        cariLimitAsildiMi(m, acik) ||
        m.riskSkoru >= 70 ||
        (acik > 0 && vadesiGecen.some((s) => s.musteriId === m.id))
      )
    })
  }, [customers, satislar, tahsilatlar, vadesiGecen])

  const musteriAcikSatislar = useMemo(() => {
    if (!musteriId) return []
    return satislar.filter((s) => {
      if (s.musteriId !== musteriId) return false
      const kalan = s.genelToplam - s.odenenTutar
      return kalan > 0.01
    })
  }, [musteriId, satislar])

  const legacyAcikMusteri = musteriId
    ? musteriAcikBakiye(satislar, tahsilatlar, musteriId)
    : 0
  const tahsisBilgiAcikMusteri = musteriId
    ? musteriAcikBakiyeTahsisBilgi(
        satislar,
        tahsilatlar,
        paymentAllocations,
        musteriId,
      )
    : 0
  const bakiyeFarkMusteri =
    Math.round((tahsisBilgiAcikMusteri - legacyAcikMusteri) * 100) / 100

  const musteriTahsisToplam = musteriId
    ? musteriTahsisToplami(
        satislar,
        tahsilatlar,
        paymentAllocations,
        musteriId,
      )
    : 0

  const secilenSatis = satisId
    ? satislar.find((s) => s.id === satisId)
    : undefined
  const satisTahsis = secilenSatis
    ? satisTahsisOzeti(secilenSatis, tahsilatlar, paymentAllocations)
    : null
  const satisLegacyKalan = secilenSatis
    ? Math.max(
        0,
        Math.round(
          (secilenSatis.genelToplam - secilenSatis.odenenTutar) * 100,
        ) / 100,
      )
    : 0
  const satisKalanFark =
    satisTahsis !== null
      ? Math.round((satisTahsis.kalanTahsis - satisLegacyKalan) * 100) / 100
      : 0

  const siraliTahsilat = useMemo(
    () =>
      [...tahsilatlar].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [tahsilatlar],
  )

  function gonder(e: React.FormEvent) {
    e.preventDefault()
    if (!canTahsilatKayit) return
    if (!musteriId) return
    const tutar = Number(tutarStr.replace(',', '.'))
    const t = tahsilatEkle({
      musteriId,
      satisId: satisId || null,
      tutar,
      kanal,
      aciklama,
      temsilciAdi,
    })
    if (t && t.onayDurumu === 'onaylandi' && finansAyar.otomatikMakbuz) {
      const m = customers.find((c) => c.id === musteriId)
      if (m) makbuzYazdirPenceresi(t, m)
    }
    if (t) {
      setTutarStr('')
      setAciklama('')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>Tahsilat &amp; finans</h1>
        <p className={crmPageDesc}>
          Nakit akışı, tahsilat fişi, cari ekstre, onay eşiği ve hatırlatmalar —
          demo veri yerelde kalır.
        </p>
        <div className="mt-3 rounded-xl border border-dashed border-crm-border bg-crm-canvas/90 px-4 py-3 text-xs leading-relaxed text-crm-muted">
          <span className="font-semibold text-crm-text">
            Tahsis karşılaştırması (salt okunur):
          </span>{' '}
          Aşağıda, mevcut cari bakiyesi ile siparişe bağlı ödeme tahsislerine göre
          hesaplanan bilgi yan yana gösterilir. Tahsilat kaydı ve mahsup davranışı
          değişmez.
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${crmCard} p-5`}>
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Günlük tahsilat özeti
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#237078]">
            {tutarFormatla(toplamBugun)}
          </p>
          <p className="mt-1 text-sm text-crm-muted">
            {onayliBugun.length} kayıt (onaylı)
          </p>
        </div>
        <div className={`${crmCard} p-5`}>
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Haftalık finans özeti
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-crm-text">
            {tutarFormatla(toplamHafta)}
          </p>
          <p className="mt-1 text-sm text-crm-muted">
            Son 7 gün, onaylı tahsilatlar
          </p>
        </div>
      </div>

      {(vadesiGecen.length > 0 ||
        vadeHatirlatma.length > 0 ||
        faturalanmamis.length > 0 ||
        finansBekleyen.length > 0 ||
        riskUyari.length > 0) && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-crm-text">Uyarılar</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {finansBekleyen.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                <p className="font-medium text-amber-950">
                  Finansal onay bekleyen tahsilat ({finansBekleyen.length})
                </p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-amber-900">
                  {finansBekleyen.slice(0, 5).map((t) => (
                    <li key={t.id}>
                      {t.fisNo} · {tutarFormatla(t.tutar)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {vadesiGecen.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
                <p className="font-medium text-red-900">
                  Vadesi geçen açık satış ({vadesiGecen.length})
                </p>
                <ul className="mt-2 max-h-32 overflow-auto text-red-800">
                  {vadesiGecen.slice(0, 6).map((s) => {
                    const m = customers.find((c) => c.id === s.musteriId)
                    return (
                      <li key={s.id}>
                        {s.satisNo} · {m?.unvan ?? '—'} · vade{' '}
                        {tarihFormatla(s.vadeTarihi)}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {vadeHatirlatma.length > 0 && (
              <div className="rounded-xl border border-[#c5e4e7] bg-[#f0fafb] p-4 text-sm">
                <p className="font-medium text-crm-text">
                  Vade yaklaşan ({finansAyar.vadeUyariGun} gün) — hatırlatma
                </p>
                <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-crm-muted">
                  {vadeHatirlatma.slice(0, 6).map((s) => (
                    <li key={s.id}>
                      {s.satisNo} · vade {tarihFormatla(s.vadeTarihi)} ·{' '}
                      {ODME_LABEL[s.odemeDurumu]}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {faturalanmamis.length > 0 && (
              <div className="rounded-xl border border-crm-border bg-white p-4 text-sm">
                <p className="font-medium text-crm-text">
                  Faturalanmamış satış uyarısı ({faturalanmamis.length})
                </p>
                <p className="mt-2">
                  <Link
                    to="/satis-arsivi?fatura=bekliyor"
                    className="font-medium text-[#237078] underline-offset-2 hover:underline"
                  >
                    Satış arşivinde faturalanmamışları listele →
                  </Link>
                </p>
                <ul className="mt-2 max-h-28 overflow-auto text-crm-muted">
                  {faturalanmamis.slice(0, 6).map((s) => {
                    const mu = customers.find((c) => c.id === s.musteriId)
                    return (
                      <li key={s.id}>
                        <span className="font-mono text-crm-text">
                          {s.satisNo}
                        </span>
                        {' · '}
                        {mu?.unvan ?? '—'} · {tarihFormatla(s.createdAt)}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {riskUyari.length > 0 && (
              <div className="rounded-xl border border-orange-200 bg-orange-50/80 p-4 text-sm">
                <p className="font-medium text-orange-950">
                  Risk / limit / gecikme (müşteri)
                </p>
                <ul className="mt-2 space-y-1 text-orange-900">
                  {riskUyari.slice(0, 8).map((m) => {
                    const acik = musteriAcikBakiye(
                      satislar,
                      tahsilatlar,
                      m.id,
                    )
                    return (
                      <li key={m.id}>
                        <Link
                          to={`/musteriler/${m.id}`}
                          className="underline-offset-2 hover:underline"
                        >
                          {m.unvan}
                        </Link>{' '}
                        · bakiye {tutarFormatla(acik)} · risk {m.riskSkoru}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={crmTableWrap}>
          <h2 className="border-b border-crm-border bg-crm-canvas px-4 py-3 text-sm font-semibold">
            Kanal raporu (haftalık)
          </h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className={crmTableHead}>
                <th className="px-4 py-2">Kanal</th>
                <th className="px-4 py-2 text-right">Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border bg-white">
              {kanalRaporu.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-crm-muted">
                    Veri yok
                  </td>
                </tr>
              ) : (
                kanalRaporu.map(([k, v]) => (
                  <tr key={k}>
                    <td className="px-4 py-2">
                      {TAHSILAT_KANAL_LABEL[k as TahsilatKanali]}
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums font-medium">
                      {tutarFormatla(v)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className={crmTableWrap}>
          <h2 className="border-b border-crm-border bg-crm-canvas px-4 py-3 text-sm font-semibold">
            Temsilci tahsilat performansı (haftalık)
          </h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className={crmTableHead}>
                <th className="px-4 py-2">Temsilci</th>
                <th className="px-4 py-2 text-right">Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border bg-white">
              {temsilciRaporu.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-crm-muted">
                    Veri yok — tahsilat girişinde temsilci adı kullanın
                  </td>
                </tr>
              ) : (
                temsilciRaporu.map(([ad, v]) => (
                  <tr key={ad}>
                    <td className="px-4 py-2">{ad}</td>
                    <td className="px-4 py-2 text-right tabular-nums font-medium">
                      {tutarFormatla(v)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${crmCard} grid gap-6 p-6 lg:grid-cols-2`}>
        <div>
          <h2 className="text-sm font-semibold text-crm-text">
            Yeni tahsilat fişi
          </h2>
          {!canTahsilatKayit ? (
            <p className="mt-2 rounded-lg border border-crm-border bg-crm-canvas px-3 py-2 text-sm text-crm-muted">
              {YETKI_YOK_FORM_MESAJ}
            </p>
          ) : null}
          <p className={`text-xs text-crm-muted ${!canTahsilatKayit ? 'mt-2' : 'mt-1'}`}>
            Eşik üzeri tutarlar finans onayına düşer (
            {tutarFormatla(finansAyar.tahsilatOnayEsigi)}).
          </p>
          <form onSubmit={gonder} className="mt-4 space-y-3">
            <fieldset
              disabled={!canTahsilatKayit}
              className="min-w-0 space-y-3 border-0 p-0 disabled:opacity-70"
            >
            <div>
              <label className={crmLabel}>Müşteri</label>
              <select
                className={crmInput}
                value={musteriId}
                onChange={(e) => {
                  setMusteriId(e.target.value)
                  setSatisId('')
                }}
                required
              >
                <option value="">Seçin</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.unvan}
                  </option>
                ))}
              </select>
            </div>
            {musteriId && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-crm-muted">Açık bakiye (mevcut):</span>
                  <span className="font-semibold tabular-nums">
                    {tutarFormatla(legacyAcikMusteri)}
                  </span>
                  <Link
                    className="text-[#237078] hover:underline"
                    to={`/finans/ekstre/${musteriId}`}
                  >
                    Ekstre →
                  </Link>
                </div>
                <div className="rounded-lg border border-crm-border bg-crm-surface px-3 py-2.5 text-xs shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-crm-muted">
                    Müşteri · tahsis ile kıyas (bilgi)
                  </p>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-crm-muted">Mevcut cari (tüm onaylı tahsilat)</p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-crm-text">
                        {tutarFormatla(legacyAcikMusteri)}
                      </p>
                    </div>
                    <div>
                      <p className="text-crm-muted">
                        Tahsis satırları (siparişe yazılan onaylı ödemeler)
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-crm-text">
                        Kalan: {tutarFormatla(tahsisBilgiAcikMusteri)}
                      </p>
                    </div>
                  </div>
                  {Math.abs(bakiyeFarkMusteri) > 0.01 ? (
                    <p className="mt-2 rounded-md border border-amber-200/80 bg-amber-50 px-2 py-1.5 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-100">
                      Fark:{' '}
                      <span className="font-semibold tabular-nums">
                        {bakiyeFarkMusteri > 0 ? '+' : ''}
                        {tutarFormatla(Math.abs(bakiyeFarkMusteri))}
                      </span>{' '}
                      (tahsis görünümü − mevcut). Genel cari ödemeler, onaysız
                      fişler veya tahsis kaydı olmayan tahsilatlar bu farkı
                      açıklayabilir.
                    </p>
                  ) : musteriTahsisToplam <= 0 ? (
                    <p className="mt-2 text-crm-muted">
                      Bu müşteri için onaylı tahsilata ait sipariş tahsisi yok;
                      tahsis sütunu yalnızca satış toplamına göre kalanı gösterir.
                    </p>
                  ) : (
                    <p className="mt-2 text-crm-muted">
                      Bu müşteri için iki bakış uyumlu (fark yok denecek kadar
                      küçük).
                    </p>
                  )}
                </div>
                {secilenSatis && satisTahsis ? (
                  <div className="rounded-lg border border-crm-border bg-crm-canvas/60 px-3 py-2.5 text-xs">
                    <p className="font-semibold text-crm-text">
                      Seçili satış: {secilenSatis.satisNo}
                    </p>
                    <p className="mt-1.5 text-crm-muted">
                      <span className="font-medium text-crm-text">Fatura:</span>{' '}
                      {secilenSatis.faturalandi ? (
                        <span className="text-emerald-800">Faturalandı</span>
                      ) : (
                        <span className="text-amber-900">Bekliyor</span>
                      )}
                      {' · '}
                      <Link
                        to="/satis-arsivi?fatura=bekliyor"
                        className="text-[#237078] underline-offset-2 hover:underline"
                      >
                        Arşivde faturalanmamışlar
                      </Link>
                    </p>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-crm-muted">Mevcut · kalan / ödeme</p>
                        <p className="mt-0.5 font-medium tabular-nums text-crm-text">
                          {tutarFormatla(satisLegacyKalan)} ·{' '}
                          {ODME_LABEL[secilenSatis.odemeDurumu]}
                        </p>
                      </div>
                      <div>
                        <p className="text-crm-muted">Tahsis · kalan / ödeme</p>
                        <p className="mt-0.5 font-medium tabular-nums text-crm-text">
                          {tutarFormatla(satisTahsis.kalanTahsis)} ·{' '}
                          {ODME_LABEL[satisTahsis.odemeDurumuTahsis]}
                        </p>
                      </div>
                    </div>
                    {Math.abs(satisKalanFark) > 0.01 ? (
                      <p className="mt-2 rounded-md border border-amber-200/80 bg-amber-50/90 px-2 py-1 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-100">
                        Kalan tutar farkı:{' '}
                        <span className="font-semibold tabular-nums">
                          {satisKalanFark > 0 ? '+' : ''}
                          {tutarFormatla(Math.abs(satisKalanFark))}
                        </span>
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}
            <div>
              <label className={crmLabel}>Mahsup satış (isteğe bağlı)</label>
              <select
                className={crmInput}
                value={satisId}
                onChange={(e) => setSatisId(e.target.value)}
              >
                <option value="">Genel cari / otomatik dağıtılmaz</option>
                {musteriAcikSatislar.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.satisNo} · kalan{' '}
                    {tutarFormatla(s.genelToplam - s.odenenTutar)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={crmLabel}>Tutar (₺)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className={crmInput}
                  value={tutarStr}
                  onChange={(e) => setTutarStr(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>
              <div>
                <label className={crmLabel}>Kanal</label>
                <select
                  className={crmInput}
                  value={kanal}
                  onChange={(e) =>
                    setKanal(e.target.value as TahsilatKanali)
                  }
                >
                  {(Object.keys(TAHSILAT_KANAL_LABEL) as TahsilatKanali[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {TAHSILAT_KANAL_LABEL[k]}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
            <div>
              <label className={crmLabel}>Temsilci</label>
              <input
                className={crmInput}
                value={temsilciAdi}
                onChange={(e) => setTemsilciAdi(e.target.value)}
                placeholder="Performans raporu için"
              />
            </div>
            <div>
              <label className={crmLabel}>Açıklama</label>
              <input
                className={crmInput}
                value={aciklama}
                onChange={(e) => setAciklama(e.target.value)}
              />
            </div>
            <button type="submit" className={crmPrimaryBtn}>
              Tahsilat kaydet
            </button>
            </fieldset>
          </form>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-crm-text">
            Finans ayarları
          </h2>
          {!canFinansAyar ? (
            <p className="mt-3 rounded-lg border border-crm-border bg-crm-canvas px-3 py-2 text-sm text-crm-muted">
              Onay eşiği ve genel finans parametrelerini değiştirmek için rolünüzde
              finans ayarları izni gerekir. Ayarlar merkezindeki ilgili sayfa da aynı
              izinle korunur.
            </p>
          ) : null}
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
            }}
          >
            <fieldset
              disabled={!canFinansAyar}
              className="min-w-0 space-y-3 border-0 p-0 disabled:opacity-70"
            >
            <div>
              <label className={crmLabel}>
                Finansal onay eşiği (₺ üzeri taslak)
              </label>
              <input
                type="number"
                min={0}
                className={crmInput}
                defaultValue={finansAyar.tahsilatOnayEsigi}
                id="fin-esik"
              />
            </div>
            <div>
              <label className={crmLabel}>
                Vade hatırlatma penceresi (gün)
              </label>
              <input
                type="number"
                min={1}
                max={90}
                className={crmInput}
                defaultValue={finansAyar.vadeUyariGun}
                id="fin-vade"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                defaultChecked={finansAyar.otomatikMakbuz}
                id="fin-makbuz"
              />
              Tahsilat sonrası otomatik makbuz penceresi
            </label>
            <button
              type="button"
              className={crmGhostBtn}
              onClick={() => {
                const esik = Number(
                  (document.getElementById('fin-esik') as HTMLInputElement)
                    .value,
                )
                const vade = Number(
                  (document.getElementById('fin-vade') as HTMLInputElement)
                    .value,
                )
                const mkb = (
                  document.getElementById('fin-makbuz') as HTMLInputElement
                ).checked
                finansGenelAyarGuncelle({
                  tahsilatOnayEsigi: Number.isFinite(esik) ? esik : 0,
                  vadeUyariGun: Number.isFinite(vade) ? vade : 7,
                  otomatikMakbuz: mkb,
                })
              }}
            >
              Ayarları kaydet
            </button>
            </fieldset>
          </form>
        </div>
      </div>

      <div className={crmTableWrap}>
        <h2 className="border-b border-crm-border bg-crm-canvas px-4 py-3 text-sm font-semibold">
          Tahsilat fişleri &amp; ödeme linki
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Tarih</th>
              <th className="px-4 py-3">Fiş / durum</th>
              <th className="px-4 py-3">Müşteri</th>
              <th className="px-4 py-3 text-right">Tutar</th>
              <th className="px-4 py-3">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {siraliTahsilat.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-crm-muted">
                  Henüz tahsilat yok.
                </td>
              </tr>
            ) : (
              siraliTahsilat.map((t) => {
                const mu = customers.find((c) => c.id === t.musteriId)
                return (
                  <tr key={t.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 text-crm-muted">
                      {tarihFormatla(t.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs">{t.fisNo}</span>
                      <br />
                      <span className="text-xs text-crm-muted">
                        {t.onayDurumu === 'onaylandi' && 'Onaylı'}
                        {t.onayDurumu === 'finans_onayi_bekliyor' &&
                          'Finans onayı bekliyor'}
                        {t.onayDurumu === 'reddedildi' && 'Reddedildi'}
                        {t.odemeLinkiKullanildi ? ' · Link kullanıldı' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {mu ? (
                        <Link
                          className="text-[#237078] hover:underline"
                          to={`/musteriler/${mu.id}`}
                        >
                          {mu.unvan}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {tutarFormatla(t.tutar)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {t.yonlendirmeUrl && (
                          <>
                            <button
                              type="button"
                              className="rounded border border-crm-border bg-white px-2 py-1 text-xs font-medium text-crm-text hover:bg-crm-canvas"
                              onClick={() =>
                                void navigator.clipboard
                                  .writeText(t.yonlendirmeUrl)
                                  .catch(() => {})
                              }
                            >
                              Link kopyala
                            </button>
                            <button
                              type="button"
                              className="rounded border border-crm-border bg-white px-2 py-1 text-xs font-medium text-crm-text hover:bg-crm-canvas"
                              onClick={() =>
                                window.open(t.yonlendirmeUrl, '_blank')
                              }
                            >
                              Yönlendir
                            </button>
                          </>
                        )}
                        {t.onayDurumu === 'onaylandi' && (
                          <button
                            type="button"
                            className="rounded border border-crm-border bg-white px-2 py-1 text-xs font-medium text-crm-text hover:bg-crm-canvas"
                            onClick={() => tahsilatMakbuzYazdir(t.id)}
                          >
                            Makbuz
                          </button>
                        )}
                        {t.onayDurumu === 'finans_onayi_bekliyor' &&
                          (canTahsilatOnay ? (
                            <>
                              <button
                                type="button"
                                className="rounded bg-[#237078] px-2 py-1 text-xs font-medium text-white hover:opacity-90"
                                onClick={() => finansTahsilatOnayla(t.id)}
                              >
                                Onayla
                              </button>
                              <button
                                type="button"
                                className="rounded border border-red-200 bg-white px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                                onClick={() => finansTahsilatReddet(t.id)}
                              >
                                Red
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-crm-muted">
                              Onay/red için yetki yok
                            </span>
                          ))}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
