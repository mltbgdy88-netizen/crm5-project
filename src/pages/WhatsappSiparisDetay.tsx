import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import { kalemSatirNet, teklifAraToplamKdvHaric } from '../lib/teklifHesap'
import { WHATSAPP_SIPARIS_DURUM_LABEL, type TeklifKalem } from '../types'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmLink,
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

export function WhatsappSiparisDetay() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    whatsappSiparisTalepleri,
    customers,
    urunler,
    updateWhatsappSiparisTalebi,
    whatsappSiparisOnayla,
    whatsappSiparisReddet,
    whatsappSiparisOdemeIste,
  } = useCrm()

  const talep = useMemo(
    () => whatsappSiparisTalepleri.find((t) => t.id === id),
    [id, whatsappSiparisTalepleri],
  )

  const [musteriId, setMusteriId] = useState('')
  const [hamMetin, setHamMetin] = useState('')
  const [icNot, setIcNot] = useState('')
  const [kalemler, setKalemler] = useState<TeklifKalem[]>([])
  const [urunIdYeni, setUrunIdYeni] = useState('')
  const [miktarYeniStr, setMiktarYeniStr] = useState('1')
  const [hata, setHata] = useState<string | null>(null)
  const [kaydedildi, setKaydedildi] = useState(false)
  const [onayliyor, setOnayliyor] = useState(false)
  const [onaySatisNo, setOnaySatisNo] = useState<string | null>(null)
  const [redGerekce, setRedGerekce] = useState('')
  const [reddediyor, setReddediyor] = useState(false)
  const [odemeNotu, setOdemeNotu] = useState('')
  const [odemeIliyor, setOdemeIliyor] = useState(false)

  useEffect(() => {
    if (!talep) return
    setMusteriId(talep.musteriId ?? '')
    setHamMetin(talep.hamMetin)
    setIcNot(talep.not)
    setKalemler(talep.kalemler.map((k) => ({ ...k })))
    setHata(null)
    setRedGerekce('')
    setOdemeNotu('')
  }, [id, talep])

  useEffect(() => {
    if (id && !talep) {
      navigate('/whatsapp-siparisler', { replace: true })
    }
  }, [id, talep, navigate])

  const musterilerSirali = useMemo(
    () =>
      [...customers].sort((a, b) =>
        (a.unvan || a.id).localeCompare(b.unvan || b.id, 'tr'),
      ),
    [customers],
  )

  const aktifUrunler = useMemo(
    () => [...urunler].filter((u) => u.aktif).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    [urunler],
  )

  const araToplam = useMemo(
    () => teklifAraToplamKdvHaric(kalemler, 0),
    [kalemler],
  )

  if (!talep || !id) {
    return null
  }

  const kilitli = talep.durum !== 'bekliyor'

  function onayla() {
    if (!id || kilitli) return
    setHata(null)
    setOnaySatisNo(null)
    if (!musteriId.trim()) {
      setHata('Onay için müşteri seçmelisiniz.')
      return
    }
    if (kalemler.length === 0) {
      setHata('Onay için en az bir geçerli satır ekleyin.')
      return
    }
    for (const k of kalemler) {
      if (!k.urunId) {
        setHata('Tüm satırlarda ürün seçili olmalı.')
        return
      }
      if (!Number.isFinite(k.miktar) || k.miktar <= 0) {
        setHata('Satırlarda geçerli miktar girin.')
        return
      }
      if (!Number.isFinite(k.birimFiyat) || k.birimFiyat < 0) {
        setHata('Satırlarda geçerli birim fiyat girin.')
        return
      }
    }
    setOnayliyor(true)
    try {
      const s = whatsappSiparisOnayla({
        talepId: id,
        musteriId: musteriId.trim(),
        kalemler: kalemler.map((k) => ({ ...k })),
        hamMetin,
        icNot,
      })
      if (!s) {
        setHata(
          'Onaylanamadı. Talep durumu, müşteri veya satırlar geçerli olmayabilir; kaydedilmiş veriyi kontrol edin.',
        )
        return
      }
      setOnaySatisNo(s.satisNo)
      setKaydedildi(false)
    } finally {
      setOnayliyor(false)
    }
  }

  function reddet() {
    if (!id || kilitli) return
    setHata(null)
    if (
      typeof globalThis.confirm === 'function' &&
      !globalThis.confirm(
        'Bu talebi reddetmek istediğinize emin misiniz? Satış veya depo kaydı oluşturulmaz.',
      )
    ) {
      return
    }
    setReddediyor(true)
    try {
      const tamam = whatsappSiparisReddet({
        talepId: id,
        redNotu: redGerekce.trim() || undefined,
      })
      if (!tamam) {
        setHata(
          'Reddedilemedi. Talep bulunamadı veya artık “Bekliyor” durumunda değil.',
        )
        return
      }
      setOnaySatisNo(null)
      setKaydedildi(false)
      setRedGerekce('')
    } finally {
      setReddediyor(false)
    }
  }

  function odemeIste() {
    if (!id || !talep || kilitli || talep.odemeIstendiAt) return
    setHata(null)
    if (
      typeof globalThis.confirm === 'function' &&
      !globalThis.confirm(
        'Ödeme isteği kayda işlensin mi? (Ödeme linki veya WhatsApp mesajı henüz gönderilmez.)',
      )
    ) {
      return
    }
    setOdemeIliyor(true)
    try {
      const tamam = whatsappSiparisOdemeIste({
        talepId: id,
        odemeNotu: odemeNotu.trim() || undefined,
      })
      if (!tamam) {
        setHata(
          'Ödeme isteği işlenemedi. Talep yalnızca “Bekliyor” iken ve daha önce istenmemişken kullanılabilir.',
        )
        return
      }
      setOdemeNotu('')
      setKaydedildi(false)
    } finally {
      setOdemeIliyor(false)
    }
  }

  function satirEkle() {
    setHata(null)
    const miktar = Number(miktarYeniStr.replace(',', '.'))
    if (!urunIdYeni) {
      setHata('Ürün seçin.')
      return
    }
    if (!Number.isFinite(miktar) || miktar <= 0) {
      setHata('Geçerli bir miktar girin.')
      return
    }
    const u = urunler.find((x) => x.id === urunIdYeni)
    if (!u) return
    setKalemler((prev) => [
      ...prev,
      {
        id: newLineId(),
        urunId: u.id,
        miktar,
        birimFiyat: u.listeFiyati,
        iskontoYuzde: 0,
        manuelFiyat: true,
        satirNotu: '',
      },
    ])
    setMiktarYeniStr('1')
  }

  function satirSil(lineId: string) {
    setKalemler((prev) => prev.filter((k) => k.id !== lineId))
  }

  function satirGuncelle(lineId: string, patch: Partial<TeklifKalem>) {
    setKalemler((prev) =>
      prev.map((k) => (k.id === lineId ? { ...k, ...patch } : k)),
    )
  }

  function urunDegisti(lineId: string, yeniUrunId: string) {
    const u = urunler.find((x) => x.id === yeniUrunId)
    if (!u) return
    satirGuncelle(lineId, {
      urunId: u.id,
      birimFiyat: u.listeFiyati,
    })
  }

  function kaydet() {
    if (!id) return
    setHata(null)
    for (const k of kalemler) {
      if (!k.urunId) {
        setHata('Tüm satırlarda ürün seçili olmalı.')
        return
      }
      if (!Number.isFinite(k.miktar) || k.miktar <= 0) {
        setHata('Satırlarda geçerli miktar girin.')
        return
      }
      if (!Number.isFinite(k.birimFiyat) || k.birimFiyat < 0) {
        setHata('Satırlarda geçerli birim fiyat girin.')
        return
      }
    }
    updateWhatsappSiparisTalebi(id, {
      musteriId: musteriId.trim() ? musteriId : null,
      hamMetin,
      kalemler: kalemler.map((k) => ({ ...k })),
      not: icNot,
    })
    setKaydedildi(true)
  }

  return (
    <div className="p-6">
      <p className="mb-4">
        <Link to="/whatsapp-siparisler" className={crmLink}>
          ← WhatsApp siparişleri
        </Link>
      </p>

      <header className={crmPageHeader}>
        <div>
          <h1 className={crmPageTitle}>Talep detayı</h1>
          <p className={crmPageDesc}>
            Durum: {WHATSAPP_SIPARIS_DURUM_LABEL[talep.durum]} · Kaynak: WhatsApp
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={crmPrimaryBtn}
            disabled={kilitli || onayliyor || reddediyor || odemeIliyor}
            title={
              kilitli
                ? 'Yalnızca “Bekliyor” durumundaki talepler onaylanabilir.'
                : 'Satış ve depo kuyruğu oluşturur.'
            }
            onClick={onayla}
          >
            {onayliyor ? 'Onaylanıyor…' : 'Onayla'}
          </button>
          <button
            type="button"
            className={`${crmGhostBtn} text-red-600 hover:bg-red-50`}
            disabled={kilitli || onayliyor || reddediyor || odemeIliyor}
            title={
              kilitli
                ? 'Yalnızca “Bekliyor” durumundaki talepler reddedilebilir.'
                : 'Talebi reddeder; satış oluşturulmaz.'
            }
            onClick={reddet}
          >
            {reddediyor ? 'Reddediliyor…' : 'Reddet'}
          </button>
        </div>
      </header>

      {!kilitli ? (
        <div className="mt-4 max-w-xl rounded-lg border border-[#e6e9ef] bg-white p-4 shadow-sm">
          <label className={crmLabel} htmlFor="ws-red-gerekce">
            Red gerekçesi (isteğe bağlı)
          </label>
          <textarea
            id="ws-red-gerekce"
            className={`${crmInput} mt-1 min-h-[64px] resize-y`}
            placeholder="Örn. stok yok, müşteri iptal"
            value={redGerekce}
            onChange={(e) => setRedGerekce(e.target.value)}
            rows={2}
          />
        </div>
      ) : null}

      {!kilitli && !talep.odemeIstendiAt ? (
        <div className="mt-4 max-w-xl rounded-lg border border-[#e6e9ef] bg-white p-4 shadow-sm">
          <p className={crmLabel}>Ödeme iste (kayıt)</p>
          <p className="mt-1 text-xs text-[#676879]">
            Talebe ödeme isteği işlenir; gerçek link, IBAN veya WhatsApp mesajı bu sürümde gönderilmez.
          </p>
          <label className={`${crmLabel} mt-3`} htmlFor="ws-odeme-not">
            Ödeme notu (isteğe bağlı)
          </label>
          <textarea
            id="ws-odeme-not"
            className={`${crmInput} mt-1 min-h-[56px] resize-y`}
            placeholder="Örn. kapora, havale bilgisi verilecek"
            value={odemeNotu}
            onChange={(e) => setOdemeNotu(e.target.value)}
            rows={2}
            disabled={odemeIliyor}
          />
          <button
            type="button"
            className={`${crmGhostBtn} mt-3`}
            disabled={odemeIliyor || onayliyor || reddediyor}
            onClick={odemeIste}
          >
            {odemeIliyor ? 'İşleniyor…' : 'Ödeme iste'}
          </button>
        </div>
      ) : null}

      {talep.odemeIstendiAt ? (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-[#323338]">
          <p className="font-medium text-amber-950">Ödeme isteği kayıtlı</p>
          <p className="mt-1 text-amber-950/90">
            İşlem zamanı: {tarihFormatla(talep.odemeIstendiAt)}. Otomatik ödeme linki veya mesaj henüz
            yok.
          </p>
        </div>
      ) : null}

      <div className="mt-6 space-y-6">
        {onaySatisNo ? (
          <div className="rounded-lg border border-[#c5e4e7] bg-[#f0fafb] px-4 py-3 text-sm text-[#323338]">
            <p className="font-medium">Satış oluşturuldu: {onaySatisNo}</p>
            <Link to="/satis-arsivi" className={`${crmLink} mt-1 inline-block`}>
              Siparişler listesine git
            </Link>
          </div>
        ) : null}

        <div className="rounded-xl border border-[#e6e9ef] bg-white p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className={crmLabel}>Telefon</span>
              <p className="mt-1 font-mono text-sm text-[#323338]">
                {talep.hedefTelefon || '—'}
              </p>
            </div>
            <div>
              <label className={crmLabel} htmlFor="ws-musteri">
                Müşteri (eşle)
              </label>
              <select
                id="ws-musteri"
                className={crmInput}
                disabled={kilitli}
                value={musteriId}
                onChange={(e) => setMusteriId(e.target.value)}
              >
                <option value="">Seçilmedi…</option>
                {musterilerSirali.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.unvan || m.id}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className={crmLabel} htmlFor="ws-ham">
              Ham mesaj
            </label>
            <textarea
              id="ws-ham"
              className={`${crmInput} min-h-[100px] resize-y`}
              disabled={kilitli}
              value={hamMetin}
              onChange={(e) => setHamMetin(e.target.value)}
              rows={4}
            />
          </div>
          <div className="mt-4">
            <label className={crmLabel} htmlFor="ws-not">
              İç not
            </label>
            <textarea
              id="ws-not"
              className={`${crmInput} min-h-[72px] resize-y`}
              disabled={kilitli}
              value={icNot}
              onChange={(e) => setIcNot(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <div className={crmTableWrap}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e9ef] px-4 py-3">
            <span className="text-sm font-medium text-[#323338]">Kalemler</span>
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
                  <th className="px-4 py-2 text-right font-medium">Birim fiyat</th>
                  <th className="px-4 py-2 text-right font-medium">Tutar</th>
                  <th className="px-4 py-2 text-right font-medium" />
                </tr>
              </thead>
              <tbody>
                {kalemler.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#676879]">
                      Henüz satır yok.
                    </td>
                  </tr>
                ) : (
                  kalemler.map((k) => {
                    const net = kalemSatirNet(k)
                    return (
                      <tr key={k.id} className="border-b border-[#f0f2f5]">
                        <td className="px-4 py-2">
                          <select
                            className={crmInput}
                            disabled={kilitli}
                            value={k.urunId}
                            onChange={(e) => urunDegisti(k.id, e.target.value)}
                          >
                            <option value="">Seçin…</option>
                            {aktifUrunler.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.kod} — {u.ad}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            className={`${crmInput} text-right tabular-nums`}
                            disabled={kilitli}
                            value={Number.isFinite(k.miktar) ? k.miktar : ''}
                            onChange={(e) => {
                              const v = e.target.valueAsNumber
                              if (Number.isFinite(v)) {
                                satirGuncelle(k.id, { miktar: v })
                              }
                            }}
                          />
                        </td>
                        <td className="px-4 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            className={`${crmInput} text-right tabular-nums`}
                            disabled={kilitli}
                            value={Number.isFinite(k.birimFiyat) ? k.birimFiyat : ''}
                            onChange={(e) => {
                              const v = e.target.valueAsNumber
                              if (Number.isFinite(v)) {
                                satirGuncelle(k.id, { birimFiyat: v })
                              }
                            }}
                          />
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums font-medium text-[#323338]">
                          {tutarFormatla(net)}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            className="text-sm font-medium text-red-600 hover:text-red-700"
                            onClick={() => satirSil(k.id)}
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
          <div className="flex flex-wrap items-end gap-3 border-t border-[#e6e9ef] px-4 py-4">
            <div className="min-w-[200px] flex-1">
              <label className={crmLabel} htmlFor="ws-urun-yeni">
                Ürün ekle
              </label>
              <select
                id="ws-urun-yeni"
                className={crmInput}
                disabled={kilitli}
                value={urunIdYeni}
                onChange={(e) => setUrunIdYeni(e.target.value)}
              >
                <option value="">Seçin…</option>
                {aktifUrunler.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.kod} — {u.ad}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-28">
              <label className={crmLabel} htmlFor="ws-miktar-yeni">
                Miktar
              </label>
              <input
                id="ws-miktar-yeni"
                type="text"
                inputMode="decimal"
                className={crmInput}
                disabled={kilitli}
                value={miktarYeniStr}
                onChange={(e) => setMiktarYeniStr(e.target.value)}
              />
            </div>
            <button
              type="button"
              className={crmGhostBtn}
              disabled={kilitli}
              onClick={satirEkle}
            >
              Satır ekle
            </button>
          </div>
        </div>

        {hata ? <p className="text-sm text-red-600">{hata}</p> : null}
        {kaydedildi ? (
          <p className="text-sm text-[#237078]">Değişiklikler kaydedildi.</p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={crmPrimaryBtn}
            disabled={kilitli}
            onClick={kaydet}
          >
            Kaydet
          </button>
          <Link to="/whatsapp-siparisler" className={crmGhostBtn}>
            Listeye dön
          </Link>
        </div>
      </div>
    </div>
  )
}
