import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  TEKLIF_DURUM_LABEL,
  type Teklif,
  type TeklifDurum,
} from '../types'
import {
  crmInput,
  crmLabel,
  crmPrimaryBtn,
  crmStatusAttention,
  crmStatusNeutral,
  crmStatusPositive,
  crmTableHead,
  crmTableWrap,
  crmTextDanger,
} from '../ui/crmUi'
import { Modal } from '../components/Modal'
import { PageShell } from '../components/PageShell'
import { tutarFormatla } from '../lib/format'
import { kdvBol, teklifAraToplamKdvHaric } from '../lib/teklifHesap'

type TeklifSiralama = 'guncel' | 'sicak_once' | 'kapanis_azalan'

function teklifDurumPillClass(d: TeklifDurum): string {
  switch (d) {
    case 'onaylandi':
    case 'satisa_donustu':
      return crmStatusPositive
    case 'onay_bekliyor':
    case 'gonderildi':
      return crmStatusAttention
    default:
      return crmStatusNeutral
  }
}

function teklifleriSirala(liste: Teklif[], mod: TeklifSiralama): Teklif[] {
  const kopya = [...liste]
  const t = (a: Teklif) => new Date(a.updatedAt).getTime()
  const kapanis = (a: Teklif) =>
    Math.max(0, Math.min(100, Math.round(a.kapanisOlasiligiYuzde)))
  if (mod === 'guncel') {
    kopya.sort((a, b) => t(b) - t(a))
    return kopya
  }
  if (mod === 'sicak_once') {
    kopya.sort((a, b) => {
      const sf = Number(b.sicakFirsat) - Number(a.sicakFirsat)
      if (sf !== 0) return sf
      const kp = kapanis(b) - kapanis(a)
      if (kp !== 0) return kp
      return t(b) - t(a)
    })
    return kopya
  }
  kopya.sort((a, b) => {
    const kp = kapanis(b) - kapanis(a)
    if (kp !== 0) return kp
    return t(b) - t(a)
  })
  return kopya
}

export function Teklifler() {
  const navigate = useNavigate()
  const {
    teklifler,
    customers,
    belgeAyar,
    yeniTeklif,
    deleteTeklif,
    addTeklifSablon,
    belgeAyarGuncelle,
  } = useCrm()
  const [musteriSecim, setMusteriSecim] = useState('')
  const [sablModal, setSablModal] = useState(false)
  const [sablonAd, setSablonAd] = useState('')
  const [sablonNot, setSablonNot] = useState('')
  const [ayarModal, setAyarModal] = useState(false)
  const [teklifSiralama, setTeklifSiralama] =
    useState<TeklifSiralama>('guncel')

  const sirali = useMemo(
    () => teklifleriSirala(teklifler, teklifSiralama),
    [teklifler, teklifSiralama],
  )

  function hizliTeklif() {
    if (!musteriSecim) return
    const t = yeniTeklif(musteriSecim)
    navigate(`/teklifler/${t.id}`)
  }

  return (
    <PageShell
      kicker="Satış"
      title="Teklif ve hızlı satış"
      description={
        <>
          Sepet, iskonto ve satışa dönüşüm. Belge no:{' '}
          <button
            type="button"
            className="font-medium text-[#237078] underline"
            onClick={() => setAyarModal(true)}
          >
            {belgeAyar.teklifOnek}-{belgeAyar.yil}-*****
          </button>
        </>
      }
      actions={
        <button
          type="button"
          className="rounded-lg border border-crm-border bg-crm-surface px-3 py-2 text-sm font-medium text-crm-text shadow-sm"
          onClick={() => setSablModal(true)}
        >
          Şablon kaydet…
        </button>
      }
      toolbar={
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <label className={crmLabel}>Müşteri</label>
            <select
              className={crmInput}
              value={musteriSecim}
              onChange={(e) => setMusteriSecim(e.target.value)}
            >
              <option value="">Seçin</option>
              {[...customers]
                .sort((a, b) => a.unvan.localeCompare(b.unvan, 'tr'))
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.unvan}
                  </option>
                ))}
            </select>
          </div>
          <button
            type="button"
            disabled={!musteriSecim}
            onClick={hizliTeklif}
            className={`${crmPrimaryBtn}${musteriSecim ? '' : ' opacity-50'}`}
          >
            Yeni teklif
          </button>
          <div className="min-w-[200px] sm:min-w-[240px]">
            <label className={crmLabel}>Liste sıralaması</label>
            <select
              className={crmInput}
              value={teklifSiralama}
              onChange={(e) =>
                setTeklifSiralama(e.target.value as TeklifSiralama)
              }
            >
              <option value="guncel">Güncel</option>
              <option value="sicak_once">Sıcak önce</option>
              <option value="kapanis_azalan">Kapanış % (yüksek → düşük)</option>
            </select>
          </div>
        </div>
      }
    >
      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">No</th>
              <th className="px-4 py-3">Müşteri</th>
              <th className="px-4 py-3">Temsilci</th>
              <th className="px-4 py-3">Durum</th>
              <th
                className="px-4 py-3 text-center"
                title="Sıcak fırsat rozeti ve tahmini kapanış olasılığı (%)"
              >
                Satış akışı
              </th>
              <th className="px-4 py-3 text-right">Tutar</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {sirali.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Teklif yok. Müşteri seçip hızlı teklif oluşturun.
                </td>
              </tr>
            ) : (
              sirali.map((t) => {
                const m = customers.find((c) => c.id === t.musteriId)
                const ara = teklifAraToplamKdvHaric(t.kalemler, t.genelIskontoYuzde)
                const { genelToplam } = kdvBol(ara, t.kdvOrani)
                return (
                  <tr key={t.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 font-mono font-medium">
                      <Link
                        to={`/teklifler/${t.id}`}
                        className="text-[#237078] hover:underline"
                      >
                        {t.teklifNo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-crm-text">
                      {m?.unvan ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-crm-muted">
                      {t.saticiAdi || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={teklifDurumPillClass(t.durum)}>
                        {TEKLIF_DURUM_LABEL[t.durum]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-crm-muted">
                      <div className="flex flex-col items-center gap-1">
                        {t.sicakFirsat ? (
                          <span className={crmStatusAttention}>Sıcak</span>
                        ) : (
                          <span className="text-crm-muted">—</span>
                        )}
                        <span className="tabular-nums">
                          %{t.kapanisOlasiligiYuzde}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {tutarFormatla(genelToplam)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/teklifler/${t.id}`}
                        className="mr-2 text-sm font-medium text-[#237078]"
                      >
                        Aç
                      </Link>
                      <button
                        type="button"
                        className={crmTextDanger}
                        onClick={() => {
                          if (confirm(`Teklif ${t.teklifNo} silinsin mi?`))
                            deleteTeklif(t.id)
                        }}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={sablModal}
        onClose={() => setSablModal(false)}
        title="Şablon tanımı (kalemsiz)"
      >
        <p className="mb-3 text-xs text-crm-muted">
          Şablon yalnızca ad ve varsayılan not tutar. Kalemli şablonu teklif
          ekranında kaydedebilirsiniz (ileride genişletilebilir).
        </p>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!sablonAd.trim()) return
            addTeklifSablon({
              ad: sablonAd.trim(),
              varsayilanNot: sablonNot.trim(),
              varsayilanKalemler: [],
              varsayilanOnayRolleri: ['Satış müdürü', 'Genel müdür'],
            })
            setSablonAd('')
            setSablonNot('')
            setSablModal(false)
          }}
        >
          <div>
            <label className={crmLabel}>Şablon adı</label>
            <input
              className={crmInput}
              value={sablonAd}
              onChange={(e) => setSablonAd(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={crmLabel}>Varsayılan teklif notu</label>
            <textarea
              className={`${crmInput} min-h-[72px]`}
              value={sablonNot}
              onChange={(e) => setSablonNot(e.target.value)}
            />
          </div>
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
        </form>
      </Modal>

      <Modal
        open={ayarModal}
        onClose={() => setAyarModal(false)}
        title="Belge numaralandırma"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            belgeAyarGuncelle({
              teklifOnek: String(fd.get('tp') || 'TKL'),
              satisOnek: String(fd.get('sp') || 'SAT'),
            })
            setAyarModal(false)
          }}
        >
          <div>
            <label className={crmLabel}>Teklif öneki</label>
            <input
              name="tp"
              className={crmInput}
              defaultValue={belgeAyar.teklifOnek}
            />
          </div>
          <div>
            <label className={crmLabel}>Satış öneki</label>
            <input
              name="sp"
              className={crmInput}
              defaultValue={belgeAyar.satisOnek}
            />
          </div>
          <p className="text-xs text-crm-muted">
            Format: ÖNEK-YIL-SIRA (sıra 5 hane). Yıl değişince sıra sıfırlanır.
          </p>
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
        </form>
      </Modal>
    </PageShell>
  )
}
