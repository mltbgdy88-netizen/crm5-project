import { useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ImzaCanvas } from '../components/ImzaCanvas'
import { useCrm } from '../context/CrmContext'
import { depoFisYazdir, teslimBelgeYazdir } from '../lib/depoFisYazdir'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'
import {
  ADRES_TIP_LABEL,
  DEPO_DURUM_LABEL,
  SEVK_ONCELIK_LABEL,
  type DeliveryNoteStatus,
  type DepoIsEmri,
  type DepoSiparisDurum,
  type SevkOnceligi,
} from '../types'

const TESLIM_KAYDI_DURUM_ETIKET: Record<DeliveryNoteStatus, string> = {
  taslak: 'Taslak',
  hazir: 'Hazır',
  yolda: 'Yolda',
  teslim_edildi: 'Teslim edildi',
  iptal: 'İptal',
}

function isoFromDatetimeLocal(s: string): string {
  if (!s) return ''
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? s : d.toISOString()
}

function datetimeLocalFromIso(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function detayBlok(baslik: string, acik: boolean, children: ReactNode) {
  return (
    <details
      open={acik}
      className={`${crmCard} group overflow-hidden p-0`}
    >
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-crm-text marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="inline-flex w-full items-center justify-between gap-2">
          {baslik}
          <span className="text-xs font-normal text-crm-muted group-open:hidden">
            Aç
          </span>
          <span className="hidden text-xs font-normal text-crm-muted group-open:inline">
            Kapat
          </span>
        </span>
      </summary>
      <div className="space-y-4 border-t border-crm-border px-4 py-4">{children}</div>
    </details>
  )
}

export function DepoIsEmriDetay() {
  const { id } = useParams<{ id: string }>()
  const {
    depoIslemleri,
    depoAyar,
    satislar,
    deliveryNotes,
    customers,
    urunler,
    updateDepoIsEmri,
    depoAyarGuncelle,
  } = useCrm()

  const emir = id ? depoIslemleri.find((x) => x.id === id) : undefined
  const satis = emir ? satislar.find((s) => s.id === emir.satisId) : undefined
  const musteri = emir
    ? customers.find((c) => c.id === emir.musteriId)
    : undefined
  const urunById = (i: string | null) =>
    i ? urunler.find((u) => u.id === i) : undefined
  const deliveryNote = emir
    ? deliveryNotes
        .filter((n) => n.depoIsEmriId === emir.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )[0]
    : undefined

  const [yerel, setYerel] = useState<Partial<DepoIsEmri>>({})

  const form = useMemo(
    () => (emir ? { ...emir, ...yerel } : null),
    [emir, yerel],
  )

  if (!id || !emir || !satis || !musteri || !form) {
    return <Navigate to="/depo" replace />
  }

  const f = form

  const teslimFisNoVar = !!(f.teslimFisNo ?? '').trim()
  const teslimDurumuTamam = f.durum === 'teslim_edildi'
  const teslimFisiYazdirilabilir = teslimFisNoVar || teslimDurumuTamam

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    if (Object.keys(yerel).length > 0) {
      updateDepoIsEmri(f.id, yerel)
    }
    setYerel({})
  }

  function patch<K extends keyof DepoIsEmri>(k: K, v: DepoIsEmri[K]) {
    setYerel((p) => ({ ...p, [k]: v }))
  }

  function fotoYukle(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const rd = new FileReader()
    rd.onload = () => {
      const url = String(rd.result ?? '')
      if (url.length > 1_500_000) {
        alert('Görsel çok büyük; daha küçük bir fotoğraf seçin (yerel depo limiti).')
        return
      }
      patch('teslimFotografDataUrl', url)
    }
    rd.readAsDataURL(file)
  }

  const teslimAdres =
    musteri.teslimatTercihleri.teslimatAdresId &&
    musteri.adresler.find((a) => a.id === musteri.teslimatTercihleri.teslimatAdresId)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/depo"
        className="text-sm font-medium text-[#237078] hover:underline"
      >
        ← Depo listesi
      </Link>
      <h1 className={`${crmPageTitle} text-xl`}>{f.depoFisNo}</h1>
      <p className="text-sm text-crm-muted">
        {musteri.unvan} · {satis.satisNo} · {tutarFormatla(satis.genelToplam)}
      </p>

      {(musteri.teslimatTercihleri.tercihMetni || teslimAdres) && (
        <div className={`${crmCard} border-[#c5e4e7] bg-[#f8fcfc] p-4 text-sm`}>
          <p className="font-semibold text-crm-text">Müşteri teslim tercihi</p>
          {musteri.teslimatTercihleri.tercihMetni && (
            <p className="mt-1 text-crm-muted">
              {musteri.teslimatTercihleri.tercihMetni}
            </p>
          )}
          {teslimAdres && (
            <p className="mt-2 text-crm-muted">
              {ADRES_TIP_LABEL[teslimAdres.tip]}: {teslimAdres.adresSatiri},{' '}
              {teslimAdres.ilce} / {teslimAdres.il}
            </p>
          )}
        </div>
      )}

      <form onSubmit={kaydet} className="space-y-4">
        <div className={`${crmCard} space-y-4 p-5`}>
          <p className="text-sm font-semibold text-crm-text">
            Durum ve teslim
          </p>
          <div>
            <label className={crmLabel}>Durum</label>
            <select
              className={crmInput}
              value={f.durum}
              onChange={(e) =>
                patch('durum', e.target.value as DepoSiparisDurum)
              }
            >
              {(Object.keys(DEPO_DURUM_LABEL) as DepoSiparisDurum[]).map((k) => (
                <option key={k} value={k}>
                  {DEPO_DURUM_LABEL[k]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={crmLabel}>Planlanan teslimat</label>
            <input
              type="datetime-local"
              className={crmInput}
              value={datetimeLocalFromIso(f.planlananTeslimat)}
              onChange={(e) =>
                patch('planlananTeslimat', isoFromDatetimeLocal(e.target.value))
              }
            />
          </div>
          <div>
            <label className={crmLabel}>Teslimat personeli</label>
            <input
              className={crmInput}
              value={f.teslimPersoneli}
              onChange={(e) => patch('teslimPersoneli', e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-crm-border pt-4">
            <button type="submit" className={crmPrimaryBtn}>
              Kaydet
            </button>
            <button
              type="button"
              className={crmGhostBtn}
              onClick={() => depoFisYazdir(f, satis, musteri, urunById)}
            >
              Depo fişi yazdır
            </button>
            <button
              type="button"
              className={`${crmGhostBtn} disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white`}
              disabled={!teslimFisiYazdirilabilir}
              title={
                teslimFisiYazdirilabilir
                  ? undefined
                  : 'Önce teslim işlemini tamamlayın veya teslim fişi numarası oluşsun.'
              }
              onClick={() => {
                if (!teslimFisiYazdirilabilir) return
                teslimBelgeYazdir(f, satis, musteri, urunById)
              }}
            >
              Teslim fişi yazdır
            </button>
          </div>
          {!teslimFisiYazdirilabilir ? (
            <p className="text-xs text-crm-muted">
              Teslim fişi: önce işlem tamamlanmalı veya teslim fişi numarası
              oluşmalı.
            </p>
          ) : null}
        </div>

        {detayBlok(
          'Depo detayları',
          false,
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={crmLabel}>Hazırlama sırası</label>
                <input
                  type="number"
                  min={1}
                  className={crmInput}
                  value={f.hazirlamaSirasi}
                  onChange={(e) =>
                    patch('hazirlamaSirasi', Number(e.target.value) || 1)
                  }
                />
              </div>
              <div>
                <label className={crmLabel}>Sevk önceliği</label>
                <select
                  className={crmInput}
                  value={f.sevkOnceligi}
                  onChange={(e) =>
                    patch('sevkOnceligi', e.target.value as SevkOnceligi)
                  }
                >
                  {(Object.keys(SEVK_ONCELIK_LABEL) as SevkOnceligi[]).map((k) => (
                    <option key={k} value={k}>
                      {SEVK_ONCELIK_LABEL[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={crmLabel}>Sevkiyat notları</label>
              <textarea
                className={`${crmInput} min-h-[72px]`}
                value={f.sevkiyatNotlari}
                onChange={(e) => patch('sevkiyatNotlari', e.target.value)}
              />
            </div>
            <div>
              <label className={crmLabel}>Depo içi not</label>
              <textarea
                className={`${crmInput} min-h-[60px]`}
                value={f.depoIcNot}
                onChange={(e) => patch('depoIcNot', e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.eksikHazirlama}
                onChange={(e) => patch('eksikHazirlama', e.target.checked)}
              />
              Eksik hazırlama uyarısı (kısmi paket vb.)
            </label>
          </>,
        )}

        {detayBlok(
          'Teslim kanıtı',
          false,
          <>
            <div>
              <label className={crmLabel}>Kanıt notu</label>
              <textarea
                className={`${crmInput} min-h-[60px]`}
                value={f.teslimKanitiNot}
                onChange={(e) => patch('teslimKanitiNot', e.target.value)}
              />
            </div>
            <div>
              <label className={crmLabel}>Teslim fotoğrafı</label>
              <input type="file" accept="image/*" onChange={fotoYukle} />
              {f.teslimFotografDataUrl && (
                <img
                  src={f.teslimFotografDataUrl}
                  alt=""
                  className="mt-2 max-h-48 rounded-lg border object-contain"
                />
              )}
            </div>
            <div>
              <label className={crmLabel}>Teslim imzası</label>
              <ImzaCanvas
                value={f.teslimImzaDataUrl}
                onChange={(url) => patch('teslimImzaDataUrl', url)}
              />
            </div>
          </>,
        )}

        <div className={`${crmCard} p-4`}>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={depoAyar.teslimSonrasiOtomatikBelge}
              onChange={(e) =>
                depoAyarGuncelle({
                  teslimSonrasiOtomatikBelge: e.target.checked,
                })
              }
            />
            Teslim sonrası otomatik belge (yazdır penceresi)
          </label>
        </div>
      </form>

      {f.durum === 'teslim_edildi' && f.teslimFisNo && (
        <p className="text-sm text-crm-muted">
          Teslim belge no: <span className="font-mono">{f.teslimFisNo}</span> ·{' '}
          {f.teslimGerceklesmeTarihi
            ? tarihFormatla(f.teslimGerceklesmeTarihi)
            : ''}
        </p>
      )}
      <p className="text-sm text-crm-muted">
        <span className="font-medium text-crm-text">Teslim kaydı:</span>{' '}
        {deliveryNote
          ? `${deliveryNote.deliveryNo} · ${TESLIM_KAYDI_DURUM_ETIKET[deliveryNote.status]} · Oluşturma: ${tarihFormatla(deliveryNote.createdAt)}${deliveryNote.deliveredAt ? ` · Teslim: ${tarihFormatla(deliveryNote.deliveredAt)}` : ''} · ${deliveryNote.lines.length} ürün satırı`
          : 'Henüz yok — teslim tamamlanınca burada görünür.'}
      </p>
    </div>
  )
}
