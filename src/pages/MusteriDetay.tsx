import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { musteriAcikBakiye } from '../lib/finansHesap'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import {
  ADRES_TIP_LABEL,
  HAREKET_TUR_LABEL,
  MUSTERI_SICAKLIK_LABEL,
  MUSTERI_SINIF_LABEL,
  MUSTERI_TIPI_LABEL,
  YASAM_ASAMASI_LABEL,
  type MagazaSube,
  type Musteri,
  type MusteriAdres,
  type MusteriHareket,
  type MusteriHareketTur,
  type YetkiliBilgi,
  bosYetkili,
} from '../types'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPrimaryBtn,
} from '../ui/crmUi'

const uid = () => crypto.randomUUID()

type Sekme =
  | 'genel'
  | 'vergi'
  | 'yetkili'
  | 'sube'
  | 'adres'
  | 'teslimat'
  | 'etiket'
  | 'eslestirme'
  | 'hareket'

const sekmeler: { id: Sekme; label: string }[] = [
  { id: 'genel', label: 'Genel' },
  { id: 'vergi', label: 'Vergi & kimlik' },
  { id: 'yetkili', label: 'Yetkililer' },
  { id: 'sube', label: 'Mağaza / şube' },
  { id: 'adres', label: 'Adresler' },
  { id: 'teslimat', label: 'Teslimat tercihi' },
  { id: 'etiket', label: 'Etiket & özel alan' },
  { id: 'eslestirme', label: 'Alan eşleştirme' },
  { id: 'hareket', label: 'Hareketler' },
]

function yetkiliSatir(y: YetkiliBilgi | null): YetkiliBilgi {
  return y ?? bosYetkili()
}

export function MusteriDetay() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    customerById,
    updateCustomer,
    deleteCustomer,
    musteriHareketEkle,
    musteriHareketSil,
    musteriOzetGuncelle,
  } = useCrm()

  const m = id ? customerById(id) : undefined
  const [sekme, setSekme] = useState<Sekme>('genel')

  if (!id || !m) {
    return <Navigate to="/musteriler" replace />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/musteriler"
            className="text-sm font-medium text-[#237078] hover:underline"
          >
            ← Müşterilere dön
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-crm-text">
            {m.unvan}
          </h1>
          <p className="mt-1 text-sm text-crm-muted">
            {MUSTERI_TIPI_LABEL[m.musteriTipi]} ·{' '}
            {MUSTERI_SINIF_LABEL[m.siniflandirma]} · Yaşam:{' '}
            {YASAM_ASAMASI_LABEL[m.yasamAsamasi]}
          </p>
          <Link
            to={`/finans/ekstre/${m.id}`}
            className="mt-2 inline-block text-sm font-medium text-[#237078] hover:underline"
          >
            Cari ekstre →
          </Link>
        </div>
        <button
          type="button"
          className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          onClick={() => {
            if (
              confirm(
                `"${m.unvan}" silinsin mi? Bu işlem geri alınamaz (yerel veri).`,
              )
            ) {
              deleteCustomer(m.id)
              navigate('/musteriler')
            }
          }}
        >
          Müşteriyi sil
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <OzetPanel musteri={m} guncelle={musteriOzetGuncelle} />

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap gap-2 border-b border-crm-border pb-2">
            {sekmeler.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSekme(s.id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  sekme === s.id
                    ? 'bg-[#c5e4e7] text-crm-text'
                    : 'text-crm-muted hover:bg-crm-canvas'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className={`${crmCard} p-5`}>
            {sekme === 'genel' && (
              <GenelForm
                key={m.updatedAt}
                musteri={m}
                updateCustomer={updateCustomer}
              />
            )}
            {sekme === 'vergi' && (
              <VergiForm
                key={m.updatedAt}
                musteri={m}
                updateCustomer={updateCustomer}
              />
            )}
            {sekme === 'yetkili' && (
              <YetkiliForm
                key={m.updatedAt}
                musteri={m}
                updateCustomer={updateCustomer}
              />
            )}
            {sekme === 'sube' && (
              <SubeForm musteri={m} updateCustomer={updateCustomer} />
            )}
            {sekme === 'adres' && (
              <AdresForm musteri={m} updateCustomer={updateCustomer} />
            )}
            {sekme === 'teslimat' && (
              <TeslimatForm
                key={m.updatedAt}
                musteri={m}
                updateCustomer={updateCustomer}
              />
            )}
            {sekme === 'etiket' && (
              <EtiketForm
                key={m.updatedAt}
                musteri={m}
                updateCustomer={updateCustomer}
              />
            )}
            {sekme === 'eslestirme' && (
              <EslestirmeForm musteri={m} updateCustomer={updateCustomer} />
            )}
            {sekme === 'hareket' && (
              <HareketForm
                musteri={m}
                musteriHareketEkle={musteriHareketEkle}
                musteriHareketSil={musteriHareketSil}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function OzetPanel({
  musteri,
  guncelle,
}: {
  musteri: Musteri
  guncelle: (id: string, o: Partial<Musteri['ozet']>) => void
}) {
  const { satislar, tahsilatlar } = useCrm()
  const hesaplananBakiye = musteriAcikBakiye(
    satislar,
    tahsilatlar,
    musteri.id,
  )
  const [local, setLocal] = useState(() => ({ ...musteri.ozet }))

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    guncelle(musteri.id, local)
  }

  function isoToDate(s: string): string {
    if (!s) return ''
    return s.slice(0, 10)
  }
  function dateToIso(d: string): string {
    if (!d) return ''
    return `${d}T12:00:00.000Z`
  }

  return (
    <aside className="w-full shrink-0 lg:w-72">
      <div className={`${crmCard} sticky top-4 space-y-4 p-5`}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-crm-muted">
          Mini özet paneli
        </h2>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-md bg-[#e8f5f6] px-2 py-1 font-medium text-[#237078]">
            {MUSTERI_SICAKLIK_LABEL[musteri.sicaklik]}
          </span>
          <span className="rounded-md bg-crm-canvas px-2 py-1 font-medium text-crm-text">
            Risk {musteri.riskSkoru}
          </span>
        </div>
        <div className="rounded-lg border border-crm-border bg-[#fafcfb] px-3 py-2 text-xs">
          <span className="text-crm-muted">Hesaplanan açık bakiye </span>
          <span className="font-semibold tabular-nums text-crm-text">
            {tutarFormatla(hesaplananBakiye)}
          </span>
          {musteri.cariRiskLimiti > 0 && (
            <span className="mt-1 block text-crm-muted">
              Limit: {tutarFormatla(musteri.cariRiskLimiti)}
            </span>
          )}
        </div>
        <form onSubmit={kaydet} className="space-y-3 border-t border-crm-border pt-4">
          <p className="text-xs font-semibold text-crm-muted">Operasyonel özet</p>
          <div>
            <label className={crmLabel}>Son satış</label>
            <input
              type="date"
              className={crmInput}
              value={isoToDate(local.sonSatisTarihi)}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  sonSatisTarihi: dateToIso(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <label className={crmLabel}>Son tahsilat</label>
            <input
              type="date"
              className={crmInput}
              value={isoToDate(local.sonTahsilatTarihi)}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  sonTahsilatTarihi: dateToIso(e.target.value),
                }))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={crmLabel}>Açık sipariş</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={local.acikSiparisSayisi}
                onChange={(e) =>
                  setLocal((s) => ({
                    ...s,
                    acikSiparisSayisi: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Açık bakiye (₺)</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={local.acikBakiye}
                onChange={(e) =>
                  setLocal((s) => ({
                    ...s,
                    acikBakiye: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>
          <div>
            <label className={crmLabel}>Kullanılan fiyat tipi</label>
            <input
              className={crmInput}
              value={local.kullanilanFiyatTipi}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  kullanilanFiyatTipi: e.target.value,
                }))
              }
              placeholder="Ör. Bayi-2025"
            />
          </div>
          <div>
            <label className={crmLabel}>Son görüşme</label>
            <input
              type="date"
              className={crmInput}
              value={isoToDate(local.sonGorusmeTarihi)}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  sonGorusmeTarihi: dateToIso(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <label className={crmLabel}>Son teklif</label>
            <input
              type="date"
              className={crmInput}
              value={isoToDate(local.sonTeklifTarihi)}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  sonTeklifTarihi: dateToIso(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <label className={crmLabel}>Son WhatsApp</label>
            <input
              type="date"
              className={crmInput}
              value={isoToDate(local.sonWhatsappTarihi)}
              onChange={(e) =>
                setLocal((s) => ({
                  ...s,
                  sonWhatsappTarihi: dateToIso(e.target.value),
                }))
              }
            />
          </div>
          <button type="submit" className={`${crmPrimaryBtn} w-full`}>
            Özeti kaydet
          </button>
        </form>
        <p className="border-t border-crm-border pt-3 text-[11px] leading-relaxed text-crm-muted">
          Üstteki hesaplanan bakiye satış ve onaylı tahsilatlardan gelir. Aşağıdaki
          “Açık bakiye” alanı isterseniz manuel not için kullanılabilir.
        </p>
      </div>
    </aside>
  )
}

function GenelForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [u, setU] = useState(() => ({
    unvan: musteri.unvan,
    musteriTipi: musteri.musteriTipi,
    segment: musteri.segment,
    siniflandirma: musteri.siniflandirma,
    sicaklik: musteri.sicaklik,
    riskSkoru: musteri.riskSkoru,
    cariRiskLimiti: musteri.cariRiskLimiti ?? 0,
    yasamAsamasi: musteri.yasamAsamasi,
    webSitesi: musteri.webSitesi,
    notlar: musteri.notlar,
  }))

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    updateCustomer(musteri.id, u)
  }

  return (
    <form onSubmit={kaydet} className="space-y-4 max-w-xl">
      <div>
        <label className={crmLabel}>Ünvan *</label>
        <input
          className={crmInput}
          value={u.unvan}
          onChange={(e) => setU((x) => ({ ...x, unvan: e.target.value }))}
          required
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={crmLabel}>Müşteri tipi</label>
          <select
            className={crmInput}
            value={u.musteriTipi}
            onChange={(e) =>
              setU((x) => ({ ...x, musteriTipi: e.target.value as Musteri['musteriTipi'] }))
            }
          >
            {Object.entries(MUSTERI_TIPI_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={crmLabel}>Segment</label>
          <input
            className={crmInput}
            value={u.segment}
            onChange={(e) => setU((x) => ({ ...x, segment: e.target.value }))}
            placeholder="Ör. İç Anadolu — projeler"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={crmLabel}>Bayi / usta / mimar / mağaza</label>
          <select
            className={crmInput}
            value={u.siniflandirma}
            onChange={(e) =>
              setU((x) => ({
                ...x,
                siniflandirma: e.target.value as Musteri['siniflandirma'],
              }))
            }
          >
            {Object.entries(MUSTERI_SINIF_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={crmLabel}>Sıcak / soğuk</label>
          <select
            className={crmInput}
            value={u.sicaklik}
            onChange={(e) =>
              setU((x) => ({
                ...x,
                sicaklik: e.target.value as Musteri['sicaklik'],
              }))
            }
          >
            {Object.entries(MUSTERI_SICAKLIK_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={crmLabel}>Risk skoru (0–100)</label>
          <input
            type="number"
            min={0}
            max={100}
            className={crmInput}
            value={u.riskSkoru}
            onChange={(e) =>
              setU((x) => ({ ...x, riskSkoru: Number(e.target.value) || 0 }))
            }
          />
        </div>
        <div>
          <label className={crmLabel}>Cari risk limiti (₺, 0=yok)</label>
          <input
            type="number"
            min={0}
            className={crmInput}
            value={u.cariRiskLimiti}
            onChange={(e) =>
              setU((x) => ({
                ...x,
                cariRiskLimiti: Number(e.target.value) || 0,
              }))
            }
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={crmLabel}>Yaşam döngüsü</label>
          <select
            className={crmInput}
            value={u.yasamAsamasi}
            onChange={(e) =>
              setU((x) => ({
                ...x,
                yasamAsamasi: e.target.value as Musteri['yasamAsamasi'],
              }))
            }
          >
            {Object.entries(YASAM_ASAMASI_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={crmLabel}>Web sitesi</label>
        <input
          className={crmInput}
          value={u.webSitesi}
          onChange={(e) => setU((x) => ({ ...x, webSitesi: e.target.value }))}
        />
      </div>
      <div>
        <label className={crmLabel}>Müşteri notları</label>
        <textarea
          className={`${crmInput} min-h-[100px]`}
          value={u.notlar}
          onChange={(e) => setU((x) => ({ ...x, notlar: e.target.value }))}
        />
      </div>
      <button type="submit" className={crmPrimaryBtn}>
        Genel bilgileri kaydet
      </button>
    </form>
  )
}

function TeslimatForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [t, setT] = useState(() => ({
    tercihMetni: musteri.teslimatTercihleri.tercihMetni,
    teslimatAdresId: musteri.teslimatTercihleri.teslimatAdresId,
  }))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateCustomer(musteri.id, { teslimatTercihleri: t })
      }}
      className="max-w-xl space-y-4"
    >
      <p className="text-sm text-crm-muted">
        Sevkiyat ve depo ekranında bu bilgiler fiş üzerinde gösterilir.
      </p>
      <div>
        <label className={crmLabel}>Teslimat tercihi (serbest metin)</label>
        <textarea
          className={`${crmInput} min-h-[88px]`}
          value={t.tercihMetni}
          onChange={(e) =>
            setT((x) => ({ ...x, tercihMetni: e.target.value }))
          }
          placeholder="Örn. Hafta içi 14–17, kapıda nakit yok, önce arayın…"
        />
      </div>
      <div>
        <label className={crmLabel}>Tercih edilen teslimat adresi</label>
        <select
          className={crmInput}
          value={t.teslimatAdresId ?? ''}
          onChange={(e) =>
            setT((x) => ({
              ...x,
              teslimatAdresId: e.target.value || null,
            }))
          }
        >
          <option value="">Seçilmedi</option>
          {musteri.adresler.map((a) => (
            <option key={a.id} value={a.id}>
              {a.baslik} ({ADRES_TIP_LABEL[a.tip]}) — {a.il}
            </option>
          ))}
        </select>
        {musteri.adresler.length === 0 && (
          <p className="mt-1 text-xs text-crm-muted">
            Önce “Adresler” sekmesinden adres ekleyin.
          </p>
        )}
      </div>
      <button type="submit" className={crmPrimaryBtn}>
        Teslimat tercihlerini kaydet
      </button>
    </form>
  )
}

function VergiForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [v, setV] = useState(() => ({
    vergiNo: musteri.vergiNo,
    vergiDairesi: musteri.vergiDairesi,
    tcKimlik: musteri.tcKimlik,
  }))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateCustomer(musteri.id, v)
      }}
      className="max-w-xl space-y-4"
    >
      <div>
        <label className={crmLabel}>Vergi numarası</label>
        <input
          className={crmInput}
          value={v.vergiNo}
          onChange={(e) => setV((x) => ({ ...x, vergiNo: e.target.value }))}
        />
      </div>
      <div>
        <label className={crmLabel}>Vergi dairesi</label>
        <input
          className={crmInput}
          value={v.vergiDairesi}
          onChange={(e) =>
            setV((x) => ({ ...x, vergiDairesi: e.target.value }))
          }
        />
      </div>
      <div>
        <label className={crmLabel}>T.C. kimlik no</label>
        <input
          className={crmInput}
          value={v.tcKimlik}
          onChange={(e) => setV((x) => ({ ...x, tcKimlik: e.target.value }))}
          maxLength={11}
        />
      </div>
      <button type="submit" className={crmPrimaryBtn}>
        Vergi bilgilerini kaydet
      </button>
    </form>
  )
}

function alanYetkili(
  baslik: string,
  deger: YetkiliBilgi | null,
  set: (y: YetkiliBilgi | null) => void,
) {
  const y = yetkiliSatir(deger)
  return (
    <fieldset className="space-y-2 rounded-lg border border-crm-border p-4">
      <legend className="px-1 text-sm font-semibold text-crm-text">{baslik}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className={crmInput}
          placeholder="Ad"
          value={y.ad}
          onChange={(e) =>
            set({ ...y, ad: e.target.value })
          }
        />
        <input
          className={crmInput}
          placeholder="Soyad"
          value={y.soyad}
          onChange={(e) =>
            set({ ...y, soyad: e.target.value })
          }
        />
      </div>
      <input
        className={crmInput}
        placeholder="E-posta"
        value={y.email}
        onChange={(e) =>
          set({ ...y, email: e.target.value })
        }
      />
      <input
        className={crmInput}
        placeholder="Telefon"
        value={y.telefon}
        onChange={(e) =>
          set({ ...y, telefon: e.target.value })
        }
      />
      <input
        className={crmInput}
        placeholder="Unvan"
        value={y.unvan}
        onChange={(e) =>
          set({ ...y, unvan: e.target.value })
        }
      />
      <button
        type="button"
        className={crmGhostBtn}
        onClick={() => set(null)}
      >
        Temizle
      </button>
    </fieldset>
  )
}

function YetkiliForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [ana, setAna] = useState(() => musteri.anaYetkili)
  const [muh, setMuh] = useState(() => musteri.muhasebeYetkilisi)
  const [sat, setSat] = useState(() => musteri.satinAlmaYetkilisi)

  function bosMu(y: YetkiliBilgi | null): YetkiliBilgi | null {
    if (!y) return null
    const t = `${y.ad}${y.soyad}${y.email}${y.telefon}${y.unvan}`
    return t.trim() === '' ? null : y
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateCustomer(musteri.id, {
          anaYetkili: bosMu(ana),
          muhasebeYetkilisi: bosMu(muh),
          satinAlmaYetkilisi: bosMu(sat),
        })
      }}
      className="space-y-4 max-w-2xl"
    >
      {alanYetkili('Ana yetkili', ana, setAna)}
      {alanYetkili('Muhasebe yetkilisi', muh, setMuh)}
      {alanYetkili('Satın alma yetkilisi', sat, setSat)}
      <button type="submit" className={crmPrimaryBtn}>
        Yetkilileri kaydet
      </button>
    </form>
  )
}

function SubeForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [satir, setSatir] = useState({ ad: '', kod: '', not: '' })

  function ekle(e: React.FormEvent) {
    e.preventDefault()
    if (!satir.ad.trim()) return
    const y: MagazaSube = {
      id: uid(),
      ad: satir.ad.trim(),
      kod: satir.kod.trim(),
      not: satir.not.trim(),
    }
    updateCustomer(musteri.id, { subeler: [...musteri.subeler, y] })
    setSatir({ ad: '', kod: '', not: '' })
  }

  return (
    <div className="max-w-xl space-y-4">
      <ul className="space-y-2">
        {musteri.subeler.map((s) => (
          <li
            key={s.id}
            className="flex items-start justify-between gap-2 rounded-lg border border-crm-border bg-[#fafbfc] px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium text-crm-text">{s.ad}</span>
              {s.kod ? (
                <span className="ml-2 text-crm-muted">({s.kod})</span>
              ) : null}
              {s.not ? (
                <p className="mt-1 text-xs text-crm-muted">{s.not}</p>
              ) : null}
            </div>
            <button
              type="button"
              className="shrink-0 text-red-600 hover:underline"
              onClick={() =>
                updateCustomer(musteri.id, {
                  subeler: musteri.subeler.filter((x) => x.id !== s.id),
                })
              }
            >
              Kaldır
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={ekle} className="space-y-2 border-t border-crm-border pt-4">
        <p className="text-sm font-semibold text-crm-text">Mağaza / şube ekle</p>
        <input
          className={crmInput}
          placeholder="Şube adı *"
          value={satir.ad}
          onChange={(e) => setSatir((x) => ({ ...x, ad: e.target.value }))}
        />
        <input
          className={crmInput}
          placeholder="Kod"
          value={satir.kod}
          onChange={(e) => setSatir((x) => ({ ...x, kod: e.target.value }))}
        />
        <input
          className={crmInput}
          placeholder="Not"
          value={satir.not}
          onChange={(e) => setSatir((x) => ({ ...x, not: e.target.value }))}
        />
        <button type="submit" className={crmPrimaryBtn}>
          Ekle
        </button>
      </form>
    </div>
  )
}

function bosAdres(): MusteriAdres {
  return {
    id: uid(),
    baslik: '',
    tip: 'genel',
    konumEtiketi: '',
    ulke: 'Türkiye',
    il: '',
    ilce: '',
    adresSatiri: '',
    postaKodu: '',
  }
}

function AdresForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [yeni, setYeni] = useState(bosAdres)

  function ekle(e: React.FormEvent) {
    e.preventDefault()
    if (!yeni.adresSatiri.trim() && !yeni.baslik.trim()) return
    updateCustomer(musteri.id, {
      adresler: [...musteri.adresler, { ...yeni, id: uid() }],
    })
    setYeni(bosAdres())
  }

  return (
    <div className="max-w-2xl space-y-6">
      <ul className="space-y-3">
        {musteri.adresler.map((a) => (
          <li
            key={a.id}
            className="rounded-lg border border-crm-border bg-[#fafbfc] p-3 text-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-medium text-crm-text">
                  {a.baslik || 'Adres'}
                </span>
                <span className="ml-2 text-xs text-crm-muted">
                  {ADRES_TIP_LABEL[a.tip]}
                  {a.konumEtiketi ? ` · ${a.konumEtiketi}` : ''}
                </span>
                <p className="mt-1 text-crm-muted">
                  {a.adresSatiri}, {a.ilce}/{a.il}, {a.ulke}{' '}
                  {a.postaKodu}
                </p>
              </div>
              <button
                type="button"
                className="text-red-600 hover:underline"
                onClick={() =>
                  updateCustomer(musteri.id, {
                    adresler: musteri.adresler.filter((x) => x.id !== a.id),
                  })
                }
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={ekle} className="space-y-3 border-t border-crm-border pt-4">
        <p className="text-sm font-semibold">Yeni adres</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            className={crmInput}
            placeholder="Başlık (örn. Merkez)"
            value={yeni.baslik}
            onChange={(e) => setYeni((x) => ({ ...x, baslik: e.target.value }))}
          />
          <select
            className={crmInput}
            value={yeni.tip}
            onChange={(e) =>
              setYeni((x) => ({
                ...x,
                tip: e.target.value as MusteriAdres['tip'],
              }))
            }
          >
            {Object.entries(ADRES_TIP_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <input
          className={crmInput}
          placeholder="Konum etiketi (örn. Depo girişi)"
          value={yeni.konumEtiketi}
          onChange={(e) =>
            setYeni((x) => ({ ...x, konumEtiketi: e.target.value }))
          }
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            className={crmInput}
            placeholder="Ülke"
            value={yeni.ulke}
            onChange={(e) => setYeni((x) => ({ ...x, ulke: e.target.value }))}
          />
          <input
            className={crmInput}
            placeholder="İl"
            value={yeni.il}
            onChange={(e) => setYeni((x) => ({ ...x, il: e.target.value }))}
          />
          <input
            className={crmInput}
            placeholder="İlçe"
            value={yeni.ilce}
            onChange={(e) => setYeni((x) => ({ ...x, ilce: e.target.value }))}
          />
        </div>
        <textarea
          className={`${crmInput} min-h-[72px]`}
          placeholder="Açık adres"
          value={yeni.adresSatiri}
          onChange={(e) =>
            setYeni((x) => ({ ...x, adresSatiri: e.target.value }))
          }
        />
        <input
          className={crmInput}
          placeholder="Posta kodu"
          value={yeni.postaKodu}
          onChange={(e) =>
            setYeni((x) => ({ ...x, postaKodu: e.target.value }))
          }
        />
        <button type="submit" className={crmPrimaryBtn}>
          Adres ekle
        </button>
      </form>
    </div>
  )
}

function EtiketForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [etiketStr, setEtiketStr] = useState(() =>
    musteri.etiketler.join(', '),
  )
  const [ozelSatir, setOzelSatir] = useState({ anahtar: '', deger: '' })

  return (
    <div className="max-w-xl space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const etiketler = etiketStr
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
          updateCustomer(musteri.id, { etiketler })
        }}
        className="space-y-2"
      >
        <label className={crmLabel}>Özel etiketler (virgülle ayırın)</label>
        <input
          className={crmInput}
          value={etiketStr}
          onChange={(e) => setEtiketStr(e.target.value)}
          placeholder="VIP, vadeli, proje-A"
        />
        <button type="submit" className={crmPrimaryBtn}>
          Etiketleri kaydet
        </button>
      </form>

      <div className="border-t border-crm-border pt-4">
        <p className="mb-2 text-sm font-semibold">Müşteriye özel alanlar</p>
        <ul className="mb-3 space-y-1 text-sm">
          {Object.entries(musteri.ozelAlanlar).map(([k, v]) => (
            <li
              key={k}
              className="flex justify-between gap-2 rounded border border-crm-border px-2 py-1"
            >
              <span className="font-mono text-xs text-crm-text">{k}</span>
              <span className="text-crm-muted">{v}</span>
              <button
                type="button"
                className="text-red-600 hover:underline"
                onClick={() => {
                  const next = { ...musteri.ozelAlanlar }
                  delete next[k]
                  updateCustomer(musteri.id, { ozelAlanlar: next })
                }}
              >
                Sil
              </button>
            </li>
          ))}
        </ul>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!ozelSatir.anahtar.trim()) return
            updateCustomer(musteri.id, {
              ozelAlanlar: {
                ...musteri.ozelAlanlar,
                [ozelSatir.anahtar.trim()]: ozelSatir.deger.trim(),
              },
            })
            setOzelSatir({ anahtar: '', deger: '' })
          }}
        >
          <input
            className={`${crmInput} max-w-[140px]`}
            placeholder="Alan kodu"
            value={ozelSatir.anahtar}
            onChange={(e) =>
              setOzelSatir((x) => ({ ...x, anahtar: e.target.value }))
            }
          />
          <input
            className={`${crmInput} min-w-[160px] flex-1`}
            placeholder="Değer"
            value={ozelSatir.deger}
            onChange={(e) =>
              setOzelSatir((x) => ({ ...x, deger: e.target.value }))
            }
          />
          <button type="submit" className={crmGhostBtn}>
            Özel alan ekle
          </button>
        </form>
      </div>
    </div>
  )
}

function EslestirmeForm({
  musteri,
  updateCustomer,
}: {
  musteri: Musteri
  updateCustomer: (id: string, p: Partial<Musteri>) => void
}) {
  const [satir, setSatir] = useState({ harici: '', yerel: '' })

  return (
    <div className="max-w-xl space-y-4">
      <p className="text-sm text-crm-muted">
        Harici sistem (ERP / e-ticaret) alan adlarını yerel alan kodlarına bağlayın.
      </p>
      <ul className="space-y-1 text-sm">
        {Object.entries(musteri.alanEslestirme).map(([harici, yerel]) => (
          <li
            key={harici}
            className="flex items-center justify-between gap-2 rounded border border-crm-border px-2 py-1"
          >
            <span className="font-mono text-xs">{harici}</span>
            <span className="text-crm-muted">→</span>
            <span className="font-mono text-xs">{yerel}</span>
            <button
              type="button"
              className="text-red-600 hover:underline"
              onClick={() => {
                const next = { ...musteri.alanEslestirme }
                delete next[harici]
                updateCustomer(musteri.id, { alanEslestirme: next })
              }}
            >
              Kaldır
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!satir.harici.trim() || !satir.yerel.trim()) return
          updateCustomer(musteri.id, {
            alanEslestirme: {
              ...musteri.alanEslestirme,
              [satir.harici.trim()]: satir.yerel.trim(),
            },
          })
          setSatir({ harici: '', yerel: '' })
        }}
      >
        <input
          className={crmInput}
          placeholder="Harici alan"
          value={satir.harici}
          onChange={(e) =>
            setSatir((x) => ({ ...x, harici: e.target.value }))
          }
        />
        <input
          className={crmInput}
          placeholder="Yerel kod"
          value={satir.yerel}
          onChange={(e) =>
            setSatir((x) => ({ ...x, yerel: e.target.value }))
          }
        />
        <button type="submit" className={crmPrimaryBtn}>
          Eşleştirme ekle
        </button>
      </form>
    </div>
  )
}

function HareketForm({
  musteri,
  musteriHareketEkle,
  musteriHareketSil,
}: {
  musteri: Musteri
  musteriHareketEkle: (
    id: string,
    h: Omit<MusteriHareket, 'id'>,
  ) => void
  musteriHareketSil: (musteriId: string, hareketId: string) => void
}) {
  const [tur, setTur] = useState<MusteriHareketTur>('not')
  const [baslik, setBaslik] = useState('')
  const [aciklama, setAciklama] = useState('')

  const list = [...musteri.hareketler].sort(
    (a, b) => new Date(b.tarih).getTime() - new Date(a.tarih).getTime(),
  )

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-lg border border-crm-border bg-[#fafbfc] p-4">
        <p className="mb-3 text-sm font-semibold text-crm-text">
          Hareket / not ekle (mini geçmiş)
        </p>
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!baslik.trim()) return
            musteriHareketEkle(musteri.id, {
              tarih: new Date().toISOString(),
              tur,
              baslik: baslik.trim(),
              aciklama: aciklama.trim(),
            })
            setBaslik('')
            setAciklama('')
            setTur('not')
          }}
        >
          <select
            className={crmInput}
            value={tur}
            onChange={(e) => setTur(e.target.value as MusteriHareketTur)}
          >
            {Object.entries(HAREKET_TUR_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            className={crmInput}
            placeholder="Başlık"
            value={baslik}
            onChange={(e) => setBaslik(e.target.value)}
          />
          <textarea
            className={`${crmInput} min-h-[64px]`}
            placeholder="Açıklama (isteğe bağlı)"
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
          />
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
        </form>
      </div>
      <ul className="space-y-2">
        {list.map((h) => (
          <li
            key={h.id}
            className="rounded-lg border border-crm-border px-3 py-2 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#237078]">
                  {HAREKET_TUR_LABEL[h.tur]}
                </span>
                <span className="ml-2 text-xs text-crm-muted">
                  {tarihFormatla(h.tarih)}
                </span>
                <p className="font-medium text-crm-text">{h.baslik}</p>
                {h.aciklama ? (
                  <p className="text-xs text-crm-muted">{h.aciklama}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="text-xs text-red-600 hover:underline"
                onClick={() => musteriHareketSil(musteri.id, h.id)}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
