import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { urunBirimFiyat } from '../lib/fiyatCozumle'
import { tutarFormatla } from '../lib/format'
import { teklifYazdirPenceresi } from '../lib/teklifYazdir'
import {
  kalemSatirNet,
  kdvBol,
  teklifAraToplamKdvHaric,
} from '../lib/teklifHesap'
import type { Teklif, TeklifDurum, TeklifKalem } from '../types'
import { MUSTERI_SICAKLIK_LABEL, TEKLIF_DURUM_LABEL } from '../types'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPrimaryBtn,
} from '../ui/crmUi'

const uid = () => crypto.randomUUID()

export function TeklifDuzenle() {
  const { id } = useParams<{ id: string }>()
  const { data } = useCrm()
  const t = id ? data.teklifler.find((x) => x.id === id) : undefined
  if (!id || !t) return <Navigate to="/teklifler" replace />
  return <TeklifForm key={t.updatedAt} teklifBas={t} />
}

function TeklifForm({ teklifBas }: { teklifBas: Teklif }) {
  const navigate = useNavigate()
  const {
    updateTeklif,
    customerById,
    urunById,
    urunKodaVeyaBarkodaGore,
    urunler,
    tipFiyatlari,
    kategoriFiyatlari,
    teklifSablonlari,
    teklifRevizyonEkle,
    teklifOnayBaslat,
    teklifOnayAdimiIsle,
    tekliftenSatis,
  } = useCrm()

  const [draft, setDraft] = useState<Teklif>(() =>
    structuredClone(teklifBas),
  )
  const musteri = customerById(draft.musteriId)
  const [kodAra, setKodAra] = useState('')
  const [revNot, setRevNot] = useState('')
  const [adimNot, setAdimNot] = useState<Record<string, string>>({})

  const ara = teklifAraToplamKdvHaric(draft.kalemler, draft.genelIskontoYuzde)
  const { kdvTutari, genelToplam } = kdvBol(ara, draft.kdvOrani)

  function kaydet() {
    updateTeklif(draft.id, {
      musteriId: draft.musteriId,
      saticiAdi: draft.saticiAdi,
      durum: draft.durum,
      kalemler: draft.kalemler,
      genelIskontoYuzde: draft.genelIskontoYuzde,
      kdvOrani: draft.kdvOrani,
      notlar: draft.notlar,
      sablonId: draft.sablonId,
      onayAdimlari: draft.onayAdimlari,
      revizyonlar: draft.revizyonlar,
      sicakFirsat: draft.sicakFirsat,
      kapanisOlasiligiYuzde: Math.max(
        0,
        Math.min(100, Math.round(draft.kapanisOlasiligiYuzde)),
      ),
    })
  }

  function fiyatCek(urunId: string, mevcut?: TeklifKalem): TeklifKalem | null {
    const u = urunById(urunId)
    if (!u) return null
    const tip = musteri?.musteriTipi ?? 'diger'
    const { fiyat } = urunBirimFiyat(u, tip, tipFiyatlari, kategoriFiyatlari)
    return {
      id: mevcut?.id ?? uid(),
      urunId,
      miktar: mevcut?.miktar ?? 1,
      birimFiyat: mevcut?.manuelFiyat ? mevcut.birimFiyat : fiyat,
      iskontoYuzde: mevcut?.iskontoYuzde ?? 0,
      manuelFiyat: mevcut?.manuelFiyat ?? false,
      satirNotu: mevcut?.satirNotu ?? '',
    }
  }

  function kalemEkleUrun(urunId: string) {
    const satir = fiyatCek(urunId)
    if (!satir) return
    setDraft((d) => ({
      ...d,
      kalemler: [...d.kalemler, satir],
    }))
  }

  function kodIleEkle() {
    const u = urunKodaVeyaBarkodaGore(kodAra)
    if (u) {
      kalemEkleUrun(u.id)
      setKodAra('')
    } else {
      alert('Ürün kodu veya barkod bulunamadı.')
    }
  }

  function sablonUygula(sablonId: string) {
    const s = teklifSablonlari.find((x) => x.id === sablonId)
    if (!s || !musteri) return
    const kalemler = s.varsayilanKalemler.flatMap(({ urunId, miktar }) => {
      const base = fiyatCek(urunId)
      return base ? [{ ...base, miktar }] : []
    })
    setDraft((d) => ({
      ...d,
      sablonId,
      notlar: d.notlar || s.varsayilanNot,
      kalemler: kalemler.length ? kalemler : d.kalemler,
    }))
  }

  const sik = urunler.filter((u) => u.sikKullanilan && u.aktif)

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-crm-border bg-[color-mix(in_oklab,var(--color-crm-mint-hero)_60%,var(--color-crm-surface))] px-4 py-3 text-sm text-crm-text">
        <p className="font-medium">Hızlı satış ekranı</p>
        <p className="mt-0.5 text-xs text-crm-muted">
          Müşteri ve ürünleri ekleyin, kaydedin; ödeme ve satışa dönüşümü buradan
          tamamlayın. Barkod / kod ile ürün eklemek için alttaki alanı kullanın.
        </p>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/teklifler"
            className="text-sm font-medium text-[#237078] hover:underline"
          >
            ← Listeye dön
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-crm-text">
            {draft.teklifNo}
          </h1>
          <p className="text-sm text-crm-muted">
            {musteri?.unvan ?? 'Müşteri seçilmedi'} ·{' '}
            {TEKLIF_DURUM_LABEL[draft.durum]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={kaydet} className={crmPrimaryBtn}>
            Kaydet
          </button>
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => {
              if (!musteri) {
                alert('Müşteri bulunamadı.')
                return
              }
              teklifYazdirPenceresi(draft, musteri, (i) => urunById(i))
            }}
          >
            Yazdır / PDF
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className={`${crmCard} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold text-crm-text">
              1 · Müşteri & temsilci
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={crmLabel}>Satış temsilcisi</label>
                <input
                  className={crmInput}
                  value={draft.saticiAdi}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, saticiAdi: e.target.value }))
                  }
                  placeholder="Ad Soyad"
                />
              </div>
              <div>
                <label className={crmLabel}>Durum</label>
                <select
                  className={crmInput}
                  value={draft.durum}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      durum: e.target.value as TeklifDurum,
                    }))
                  }
                >
                  {Object.entries(TEKLIF_DURUM_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={`${crmCard} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold text-crm-text">
              2 · Sepet — ürün kodu & öneriler
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                className={`${crmInput} max-w-[160px]`}
                placeholder="Ürün kodu"
                value={kodAra}
                onChange={(e) => setKodAra(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), kodIleEkle())}
              />
              <button type="button" onClick={kodIleEkle} className={crmPrimaryBtn}>
                Çağır
              </button>
              <select
                className={crmInput}
                value=""
                onChange={(e) => {
                  if (e.target.value) sablonUygula(e.target.value)
                }}
              >
                <option value="">Şablon uygula…</option>
                {teklifSablonlari.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.ad}
                  </option>
                ))}
              </select>
            </div>
            {sik.length > 0 ? (
              <div>
                <p className="mb-1 text-xs text-crm-muted">Sık kullanılan</p>
                <div className="flex flex-wrap gap-1">
                  {sik.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      className="rounded-md border border-crm-border bg-[#fafbfc] px-2 py-1 text-xs"
                      onClick={() => kalemEkleUrun(u.id)}
                    >
                      {u.kod}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-crm-border text-left text-xs text-crm-muted">
                    <th className="py-2">Ürün</th>
                    <th className="py-2">Miktar</th>
                    <th className="py-2">Birim fiyat</th>
                    <th className="py-2">İsk.%</th>
                    <th className="py-2 text-right">Net</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {draft.kalemler.map((k) => {
                    const u = urunById(k.urunId)
                    return (
                      <tr key={k.id} className="border-b border-crm-border/80">
                        <td className="py-2">
                          <span className="font-mono text-xs">{u?.kod}</span>{' '}
                          {u?.ad}
                          {k.manuelFiyat ? (
                            <span className="ml-1 text-[10px] text-amber-700">
                              özel
                            </span>
                          ) : null}
                        </td>
                        <td className="py-2">
                          <input
                            type="number"
                            min={0.01}
                            step={0.01}
                            className={`${crmInput} w-20`}
                            value={k.miktar}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                kalemler: d.kalemler.map((x) =>
                                  x.id === k.id
                                    ? {
                                        ...x,
                                        miktar: Number(e.target.value) || 1,
                                      }
                                    : x,
                                ),
                              }))
                            }
                          />
                        </td>
                        <td className="py-2">
                          <input
                            type="number"
                            min={0}
                            className={`${crmInput} w-28`}
                            value={k.birimFiyat}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                kalemler: d.kalemler.map((x) =>
                                  x.id === k.id
                                    ? {
                                        ...x,
                                        birimFiyat:
                                          Number(e.target.value) || 0,
                                        manuelFiyat: true,
                                      }
                                    : x,
                                ),
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="mt-0.5 block text-[10px] text-[#237078]"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                kalemler: d.kalemler.map((x) => {
                                  if (x.id !== k.id) return x
                                  const y = fiyatCek(k.urunId, k)
                                  return y ?? x
                                }),
                              }))
                            }
                          >
                            Tip fiyatına dön
                          </button>
                        </td>
                        <td className="py-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            className={`${crmInput} w-16`}
                            value={k.iskontoYuzde}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                kalemler: d.kalemler.map((x) =>
                                  x.id === k.id
                                    ? {
                                        ...x,
                                        iskontoYuzde:
                                          Number(e.target.value) || 0,
                                      }
                                    : x,
                                ),
                              }))
                            }
                          />
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          {tutarFormatla(kalemSatirNet(k))}
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            className="text-red-600"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                kalemler: d.kalemler.filter((x) => x.id !== k.id),
                              }))
                            }
                          >
                            Sil
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${crmCard} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold">3 · İskonto, KDV, notlar</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={crmLabel}>Genel iskonto %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className={crmInput}
                  value={draft.genelIskontoYuzde}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      genelIskontoYuzde: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <label className={crmLabel}>KDV % (teklif)</label>
                <input
                  type="number"
                  min={0}
                  className={crmInput}
                  value={draft.kdvOrani}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      kdvOrani: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>
            <div>
              <label className={crmLabel}>Teklif notları</label>
              <textarea
                className={`${crmInput} min-h-[80px]`}
                value={draft.notlar}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, notlar: e.target.value }))
                }
              />
            </div>
          </div>

          <div className={`${crmCard} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold">Onay akışı</h2>
            <button
              type="button"
              className={crmGhostBtn}
              onClick={() => {
                kaydet()
                const sablon = draft.sablonId
                  ? teklifSablonlari.find((x) => x.id === draft.sablonId)
                  : undefined
                teklifOnayBaslat(
                  draft.id,
                  sablon?.varsayilanOnayRolleri,
                )
              }}
            >
              Onay sürecini başlat
            </button>
            <p className="text-xs text-crm-muted">
              Kaydettikten sonra onay adımları otomatik yüklenir (sayfa veriyi
              yeniler).
            </p>
            <ul className="space-y-2 text-sm">
              {draft.onayAdimlari.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center gap-2 rounded border border-crm-border px-2 py-2"
                >
                  <span className="font-medium">
                    {a.sira}. {a.rolAdi}
                  </span>
                  <span className="text-crm-muted">{a.durum}</span>
                  {a.durum === 'beklemede' ? (
                    <>
                      <input
                        className={`${crmInput} min-w-[120px] flex-1`}
                        placeholder="Not"
                        value={adimNot[a.id] ?? ''}
                        onChange={(e) =>
                          setAdimNot((n) => ({
                            ...n,
                            [a.id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        className={crmPrimaryBtn}
                        onClick={() => {
                          kaydet()
                          teklifOnayAdimiIsle(
                            draft.id,
                            a.id,
                            'onaylandi',
                            adimNot[a.id] ?? '',
                          )
                        }}
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        className={crmGhostBtn}
                        onClick={() => {
                          kaydet()
                          teklifOnayAdimiIsle(
                            draft.id,
                            a.id,
                            'reddedildi',
                            adimNot[a.id] ?? '',
                          )
                        }}
                      >
                        Reddet
                      </button>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div className={`${crmCard} space-y-2 p-4`}>
            <h2 className="text-sm font-semibold">Revizyon geçmişi</h2>
            <div className="flex gap-2">
              <input
                className={crmInput}
                placeholder="Revizyon açıklaması"
                value={revNot}
                onChange={(e) => setRevNot(e.target.value)}
              />
              <button
                type="button"
                className={crmPrimaryBtn}
                onClick={() => {
                  if (!revNot.trim()) return
                  kaydet()
                  teklifRevizyonEkle(draft.id, revNot.trim())
                  setRevNot('')
                }}
              >
                Kaydet
              </button>
            </div>
            <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-crm-muted">
              {draft.revizyonlar.map((r) => (
                <li key={r.id}>
                  {r.tarih.slice(0, 16)} — {r.aciklama} (ara:{' '}
                  {tutarFormatla(r.araToplam)})
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <h2 className="text-sm font-semibold text-emerald-900">
              Tekliften satışa dönüşüm
            </h2>
            <p className="mt-1 text-xs text-emerald-800">
              Onaylı / taslak teklifi satış belgesine çevirir; belge numarası{" "}
<code className="rounded bg-white px-1">SAT-YIL-SIRA</code> ile üretilir.
            </p>
            <button
              type="button"
              className={`${crmPrimaryBtn} mt-3`}
              onClick={() => {
                kaydet()
                const s = tekliftenSatis(draft.id)
                if (s) {
                  alert(`Satış oluşturuldu: ${s.satisNo}`)
                  navigate('/satis-arsivi')
                }
              }}
            >
              Satış oluştur
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className={`${crmCard} space-y-4 p-4`}>
            <h3 className="text-sm font-semibold text-crm-text">Satış akışı</h3>
            <p className="text-xs text-crm-muted">
              Sıcak fırsat ve kapanış olasılığı teklif kaydında tutulur; kaydet ile
              kalıcı olur.
            </p>
            {musteri ? (
              <p className="text-xs text-crm-muted">
                Müşteri kartı sıcaklığı:{' '}
                <span className="font-medium text-crm-text">
                  {MUSTERI_SICAKLIK_LABEL[musteri.sicaklik]}
                </span>
              </p>
            ) : null}
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-900/80">
                Sıcak fırsat
              </p>
              <label className="mt-2 flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.sicakFirsat}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, sicakFirsat: e.target.checked }))
                  }
                  className="rounded border-crm-border"
                />
                <span className="text-sm text-crm-text">
                  Bu teklif sıcak fırsat olarak işaretlensin
                </span>
              </label>
              {musteri ? (
                <button
                  type="button"
                  className={`${crmGhostBtn} mt-2 text-xs`}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      sicakFirsat: musteri.sicaklik === 'sicak',
                    }))
                  }
                >
                  Müşteri sıcaklığına göre işaretle
                </button>
              ) : null}
            </div>
            <div className="rounded-xl border border-crm-border bg-[#f8fbfc] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-crm-muted">
                Kapanış olasılığı
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1f6f78]">
                %{draft.kapanisOlasiligiYuzde}
              </p>
              <input
                type="range"
                min={0}
                max={100}
                className="mt-2 w-full accent-[#237078]"
                value={draft.kapanisOlasiligiYuzde}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    kapanisOlasiligiYuzde: Number(e.target.value),
                  }))
                }
              />
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eef3f7]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2a7f88] to-[#7cb9ff]"
                  style={{
                    width: `${Math.max(2, draft.kapanisOlasiligiYuzde)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className={`${crmCard} sticky top-4 p-4`}>
            <h3 className="text-sm font-semibold text-crm-muted">Toplamlar</h3>
            <p className="mt-2 text-sm">
              Ara (KDV hariç):{' '}
              <strong>{tutarFormatla(ara)}</strong>
            </p>
            <p className="text-sm">
              KDV: <strong>{tutarFormatla(kdvTutari)}</strong>
            </p>
            <p className="mt-2 text-lg font-semibold text-[#237078]">
              Genel: {tutarFormatla(genelToplam)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
