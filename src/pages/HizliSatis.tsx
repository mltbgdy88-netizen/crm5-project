import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tutarFormatla } from '../lib/format'
import { kalemSatirNet, teklifAraToplamKdvHaric } from '../lib/teklifHesap'
import {
  TAHSILAT_KANAL_LABEL,
  type TahsilatKanali,
  type TeklifKalem,
} from '../types'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageHeader,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'

function newLineId(): string {
  return crypto.randomUUID()
}

const ODEME_ACIKLAMA = 'Hızlı satış tahsilatı'

export function HizliSatis() {
  const navigate = useNavigate()
  const {
    customers,
    urunler,
    hizliSatisTamamla,
    tahsilatEkle,
    updateDepoIsEmri,
  } = useCrm()
  const [musteriId, setMusteriId] = useState('')
  const [urunId, setUrunId] = useState('')
  const [miktarStr, setMiktarStr] = useState('1')
  const [satirlar, setSatirlar] = useState<TeklifKalem[]>([])
  const [hata, setHata] = useState<string | null>(null)
  const [bilgi, setBilgi] = useState<string | null>(null)
  const [kaydediyor, setKaydediyor] = useState(false)
  const [odemeKanal, setOdemeKanal] = useState<TahsilatKanali>('nakit')
  const [odemeTutarStr, setOdemeTutarStr] = useState('')
  const [odemeTemsilci, setOdemeTemsilci] = useState('')
  const [hemenTeslim, setHemenTeslim] = useState(false)

  const aktifUrunler = useMemo(
    () => [...urunler].filter((u) => u.aktif).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    [urunler],
  )

  const musterilerSirali = useMemo(
    () =>
      [...customers].sort((a, b) =>
        (a.unvan || a.id).localeCompare(b.unvan || b.id, 'tr'),
      ),
    [customers],
  )

  const araToplam = useMemo(
    () => teklifAraToplamKdvHaric(satirlar, 0),
    [satirlar],
  )

  function urunEkle() {
    setHata(null)
    const miktar = Number(miktarStr.replace(',', '.'))
    if (!musteriId) {
      setHata('Önce müşteri seçin.')
      return
    }
    if (!urunId) {
      setHata('Ürün seçin.')
      return
    }
    if (!Number.isFinite(miktar) || miktar <= 0) {
      setHata('Geçerli bir miktar girin.')
      return
    }
    const u = urunler.find((x) => x.id === urunId)
    if (!u) return
    const birimFiyat = u.listeFiyati
    setSatirlar((prev) => [
      ...prev,
      {
        id: newLineId(),
        urunId: u.id,
        miktar,
        birimFiyat,
        iskontoYuzde: 0,
        manuelFiyat: false,
        satirNotu: '',
      },
    ])
  }

  function satirSil(id: string) {
    setSatirlar((prev) => prev.filter((k) => k.id !== id))
  }

  function satisiOlustur() {
    setHata(null)
    setBilgi(null)
    if (!musteriId) {
      setHata('Müşteri seçin.')
      return
    }
    if (satirlar.length === 0) {
      setHata('En az bir ürün ekleyin.')
      return
    }
    const rawOdeme = odemeTutarStr.trim()
    const tutarOdeme =
      rawOdeme === '' ? 0 : Number(rawOdeme.replace(',', '.'))

    setKaydediyor(true)
    try {
      const paket = hizliSatisTamamla({ musteriId, kalemler: satirlar })
      if (!paket) {
        setHata('Satış oluşturulamadı. Müşteri ve satırları kontrol edin.')
        return
      }
      const { satis: s, depoIsEmriId } = paket

      if (hemenTeslim) {
        updateDepoIsEmri(depoIsEmriId, {
          durum: 'teslim_edildi',
          teslimPersoneli: 'Hızlı satış',
          teslimKanitiNot: 'Hemen teslim (hızlı satış)',
        })
      }

      if (rawOdeme !== '' && (!Number.isFinite(tutarOdeme) || tutarOdeme <= 0)) {
        setBilgi(
          'Satış oluşturuldu. Ödeme tutarı geçersiz olduğu için tahsilat eklenmedi. Siparişler veya Finans üzerinden tahsilat ekleyebilirsiniz.',
        )
        setSatirlar([])
        return
      }

      if (tutarOdeme > 0) {
        const fis = tahsilatEkle({
          musteriId,
          satisId: s.id,
          tutar: tutarOdeme,
          kanal: odemeKanal,
          aciklama: ODEME_ACIKLAMA,
          temsilciAdi: odemeTemsilci.trim() || 'Hızlı satış',
        })
        if (!fis) {
          setBilgi(
            'Satış oluşturuldu ancak tahsilat fişi oluşturulamadı. Finans ekranından tahsilat ekleyebilirsiniz.',
          )
          setSatirlar([])
          return
        }
      }

      navigate('/satis-arsivi')
    } finally {
      setKaydediyor(false)
    }
  }

  return (
    <div className="p-6">
      <header className={crmPageHeader}>
        <div>
          <h1 className={crmPageTitle}>Hızlı satış</h1>
          <p className={crmPageDesc}>
            Müşteri ve ürün seçerek sipariş oluşturun; kayıt siparişler listesine düşer ve depo
            kuyruğuna alınır. İsterseniz hemen teslim veya tahsilatı aynı adımda işleyebilirsiniz.
          </p>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[#e6e9ef] bg-white p-5 shadow-sm">
          <div>
            <label className={crmLabel} htmlFor="hs-musteri">
              Müşteri
            </label>
            <select
              id="hs-musteri"
              className={crmInput}
              value={musteriId}
              onChange={(e) => setMusteriId(e.target.value)}
            >
              <option value="">Seçin…</option>
              {musterilerSirali.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.unvan || m.id}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <div className="sm:col-span-2">
              <label className={crmLabel} htmlFor="hs-urun">
                Ürün
              </label>
              <select
                id="hs-urun"
                className={crmInput}
                value={urunId}
                onChange={(e) => setUrunId(e.target.value)}
              >
                <option value="">Seçin…</option>
                {aktifUrunler.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.kod} — {u.ad} ({tutarFormatla(u.listeFiyati)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={crmLabel} htmlFor="hs-miktar">
                Miktar
              </label>
              <input
                id="hs-miktar"
                type="text"
                inputMode="decimal"
                className={crmInput}
                value={miktarStr}
                onChange={(e) => setMiktarStr(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={crmGhostBtn} onClick={urunEkle}>
              Satıra ekle
            </button>
          </div>

          <div className="border-t border-[#e6e9ef] pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[#676879]">
              Teslim
            </p>
            <label className="mt-2 flex cursor-pointer items-start gap-2 text-sm text-[#323338]">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#e6e9ef]"
                checked={hemenTeslim}
                onChange={(e) => setHemenTeslim(e.target.checked)}
              />
              <span>
                <span className="font-medium">Hemen teslim</span>
                <span className="mt-0.5 block text-xs font-normal text-[#676879]">
                  İşaretlenirse siparişteki tüm satırlar depo omurgasında tek seferde teslim edilmiş sayılır
                  (teslim fişi, rezerv tüketimi, stok çıkışı). Ürün bazlı kısmi teslim bu sürümde yok.
                </span>
              </span>
            </label>
          </div>

          <div className="border-t border-[#e6e9ef] pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[#676879]">
              Opsiyonel ödeme
            </p>
            <p className="mt-1 text-xs text-[#676879]">
              Boş bırakırsanız yalnızca sipariş oluşur; tutar girerseniz aynı anda tahsilat eklenir.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className={crmLabel} htmlFor="hs-odeme-kanal">
                  Ödeme yöntemi
                </label>
                <select
                  id="hs-odeme-kanal"
                  className={crmInput}
                  value={odemeKanal}
                  onChange={(e) => setOdemeKanal(e.target.value as TahsilatKanali)}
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
              <div>
                <label className={crmLabel} htmlFor="hs-odeme-tutar">
                  Ödeme tutarı (₺)
                </label>
                <input
                  id="hs-odeme-tutar"
                  type="text"
                  inputMode="decimal"
                  className={crmInput}
                  placeholder="Boş = tahsilat yok"
                  value={odemeTutarStr}
                  onChange={(e) => setOdemeTutarStr(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-3">
              <label className={crmLabel} htmlFor="hs-odeme-temsilci">
                Temsilci (isteğe bağlı)
              </label>
              <input
                id="hs-odeme-temsilci"
                type="text"
                className={crmInput}
                placeholder="Boş bırakılırsa “Hızlı satış” yazılır"
                value={odemeTemsilci}
                onChange={(e) => setOdemeTemsilci(e.target.value)}
              />
            </div>
          </div>

          {hata ? <p className="text-sm text-red-600">{hata}</p> : null}
          {bilgi ? (
            <div className="rounded-lg border border-[#e6e9ef] bg-[#fafbfc] p-3 text-sm text-[#323338]">
              <p>{bilgi}</p>
              <Link
                to="/satis-arsivi"
                className="mt-2 inline-block text-sm font-medium text-[#237078] hover:underline"
              >
                Siparişlere git
              </Link>
            </div>
          ) : null}
        </div>

        <div className={crmTableWrap}>
          <div className="flex items-center justify-between border-b border-[#e6e9ef] px-4 py-3">
            <span className="text-sm font-medium text-[#323338]">Sepet</span>
            <span className="text-sm tabular-nums text-[#676879]">
              Ara toplam (KDV hariç): {tutarFormatla(araToplam)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className={crmTableHead}>
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Ürün</th>
                  <th className="px-4 py-2 text-right font-medium">Miktar</th>
                  <th className="px-4 py-2 text-right font-medium">Birim</th>
                  <th className="px-4 py-2 text-right font-medium">Tutar</th>
                  <th className="px-4 py-2 text-right font-medium" />
                </tr>
              </thead>
              <tbody>
                {satirlar.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#676879]">
                      Henüz satır yok.
                    </td>
                  </tr>
                ) : (
                  satirlar.map((k) => {
                    const u = urunler.find((x) => x.id === k.urunId)
                    const tutar = kalemSatirNet(k)
                    return (
                      <tr key={k.id} className="border-b border-[#f0f2f5]">
                        <td className="px-4 py-2 text-[#323338]">{u?.ad ?? k.urunId}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{k.miktar}</td>
                        <td className="px-4 py-2 text-right tabular-nums">
                          {tutarFormatla(k.birimFiyat)}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums font-medium">
                          {tutarFormatla(tutar)}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            className="text-sm font-medium text-red-600 hover:text-red-700"
                            onClick={() => satirSil(k.id)}
                          >
                            Kaldır
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end border-t border-[#e6e9ef] px-4 py-4">
            <button
              type="button"
              className={crmPrimaryBtn}
              disabled={kaydediyor}
              onClick={satisiOlustur}
            >
              {kaydediyor ? 'Kaydediliyor…' : 'Satışı oluştur'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
