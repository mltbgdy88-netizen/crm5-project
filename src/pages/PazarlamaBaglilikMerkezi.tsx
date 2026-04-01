import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { kampanyaEkle, pazarlamaLogEkle, pazarlamaLogOku, pazarlamaOku, pazarlamaVarsayilan, pazarlamaYaz } from '../lib/pazarlamaDepolama'
import { STRATEJI_M18_KAPSAM, type KampanyaKaydi, type PazarlamaDurum } from '../lib/pazarlamaTipleri'
import { crmCard, crmGhostBtn, crmInput, crmLabel, crmPageDesc, crmPageTitle, crmPrimaryBtn, crmTableHead, crmTableWrap } from '../ui/crmUi'

type Sekme = 'strateji' | 'kampanya' | 'otomasyon' | 'sadakat' | 'takip'
type OtomasyonKey =
  | 'topluWhatsappKampanyaAcik'
  | 'otomatikMemnuniyetMesajiAcik'
  | 'caprazSatisOneriAcik'
  | 'ustPaketSatisOneriAcik'
  | 'terkTeklifTakipAcik'
  | 'geriKazanimAkisiAcik'
  | 'referansIstemeAkisiAcik'
  | 'satisSonrasiBakimHatirlatmaAcik'

function isOldDate(d: string | undefined, days: number): boolean {
  if (!d) return false
  const t = Date.parse(d)
  if (Number.isNaN(t)) return false
  return Date.now() - t > days * 24 * 60 * 60 * 1000
}

export function PazarlamaBaglilikMerkezi() {
  const { customers, teklifler, satislar } = useCrm()
  const [d, setD] = useState<PazarlamaDurum>(() => pazarlamaOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')
  const [loglar, setLoglar] = useState(() => pazarlamaLogOku())

  const [kampanyaAd, setKampanyaAd] = useState('')
  const [kampanyaSegment, setKampanyaSegment] = useState('')
  const [kampanyaKanal, setKampanyaKanal] = useState<'whatsapp' | 'eposta' | 'karma'>('whatsapp')

  useEffect(() => {
    pazarlamaYaz(d)
  }, [d])

  const terkTeklifSayisi = useMemo(() => {
    const arr = teklifler as Array<Record<string, unknown>>
    return arr.filter((t) => {
      const st = String(t.durum ?? t.status ?? '').toLowerCase()
      const tarih = (t.guncellemeTarihi as string | undefined) ?? (t.tarih as string | undefined)
      return (st.includes('taslak') || st.includes('bekle') || st.includes('acik')) && isOldDate(tarih, 14)
    }).length
  }, [teklifler])

  const inaktifMusteriSayisi = useMemo(() => {
    const lastSaleByCustomer = new Map<string, string>()
    for (const s of satislar as Array<Record<string, unknown>>) {
      const cid = String(s.musteriId ?? s.customerId ?? '')
      if (!cid) continue
      const tarih = String(s.tarih ?? s.date ?? '')
      if (!lastSaleByCustomer.has(cid) || Date.parse(tarih) > Date.parse(lastSaleByCustomer.get(cid)!)) {
        lastSaleByCustomer.set(cid, tarih)
      }
    }
    return (customers as Array<Record<string, unknown>>).filter((c) => {
      const cid = String(c.id ?? '')
      const son = lastSaleByCustomer.get(cid)
      return !son || isOldDate(son, 90)
    }).length
  }, [customers, satislar])

  function yeniKampanyaEkle() {
    if (!kampanyaAd.trim()) return
    const kayit: KampanyaKaydi = kampanyaEkle({
      ad: kampanyaAd.trim(),
      kanal: kampanyaKanal,
      hedefSegment: kampanyaSegment.trim() || 'Genel segment',
      durum: 'taslak',
      not: '',
    })
    setD((x) => ({ ...x, kampanyalar: [kayit, ...x.kampanyalar] }))
    pazarlamaLogEkle('kampanya_olustur', `${kayit.ad} (${kayit.kanal}) kampanyası oluşturuldu.`)
    setLoglar(pazarlamaLogOku())
    setKampanyaAd('')
    setKampanyaSegment('')
  }

  const tab = (id: Sekme, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setSekme(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        sekme === id ? 'bg-[#237078] text-white' : 'bg-[#f5f6f8] text-crm-text'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>Pazarlama ve müşteri bağlılığı</h1>
        <p className={crmPageDesc}>
          CRM'in gelir büyüten tarafı: segmentasyon, kampanya otomasyonu ve yeniden kazanım akışları.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('kampanya', 'Kampanyalar')}
          {tab('otomasyon', 'Otomasyon akışları')}
          {tab('sadakat', 'Sadakat & öneriler')}
          {tab('takip', 'Takip & geri kazanım')}
        </div>
      </div>

      {sekme === 'strateji' && (
        <div className={crmTableWrap}>
          <table className="min-w-full text-sm">
            <thead>
              <tr className={crmTableHead}>
                <th className="px-4 py-3 text-left font-semibold">Madde</th>
                <th className="px-4 py-3 text-left font-semibold">Üründe konum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {STRATEJI_M18_KAPSAM.map((m, i) => (
                <tr key={i} className="bg-white">
                  <td className="px-4 py-3 text-crm-text">{m.madde}</td>
                  <td className="px-4 py-3 text-crm-muted">{m.urunKonumu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sekme === 'kampanya' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Yeni kampanya</h2>
            <label className={`${crmLabel} mt-3`} htmlFor="k-ad">
              Kampanya adı
            </label>
            <input id="k-ad" className={crmInput} value={kampanyaAd} onChange={(e) => setKampanyaAd(e.target.value)} />
            <label className={`${crmLabel} mt-3`} htmlFor="k-seg">
              Hedef segment
            </label>
            <input id="k-seg" className={crmInput} value={kampanyaSegment} onChange={(e) => setKampanyaSegment(e.target.value)} />
            <label className={`${crmLabel} mt-3`} htmlFor="k-kanal">
              Kanal
            </label>
            <select id="k-kanal" className={crmInput} value={kampanyaKanal} onChange={(e) => setKampanyaKanal(e.target.value as 'whatsapp' | 'eposta' | 'karma')}>
              <option value="whatsapp">Toplu WhatsApp</option>
              <option value="eposta">E-posta</option>
              <option value="karma">Karma</option>
            </select>
            <button type="button" className={`${crmPrimaryBtn} mt-4`} onClick={yeniKampanyaEkle}>
              Kampanya oluştur
            </button>
          </section>
          <section className={crmTableWrap}>
            <table className="min-w-full text-sm">
              <thead>
                <tr className={crmTableHead}>
                  <th className="px-4 py-3 text-left font-semibold">Kampanya</th>
                  <th className="px-4 py-3 text-left font-semibold">Segment</th>
                  <th className="px-4 py-3 text-left font-semibold">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {d.kampanyalar.map((k) => (
                  <tr key={k.id} className="bg-white">
                    <td className="px-4 py-3 text-crm-text">{k.ad}</td>
                    <td className="px-4 py-3 text-crm-muted">{k.hedefSegment}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-[#237078] hover:underline"
                        onClick={() =>
                          setD((x) => ({
                            ...x,
                            kampanyalar: x.kampanyalar.map((z) =>
                              z.id === k.id
                                ? { ...z, durum: z.durum === 'taslak' ? 'yayinda' : z.durum === 'yayinda' ? 'tamamlandi' : 'taslak' }
                                : z,
                            ),
                          }))
                        }
                      >
                        {k.durum}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {sekme === 'otomasyon' && (
        <div className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">Otomatik akışlar</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([
              ['Toplu WhatsApp kampanyası', 'topluWhatsappKampanyaAcik'],
              ['Otomatik memnuniyet mesajı', 'otomatikMemnuniyetMesajiAcik'],
              ['Çapraz satış önerileri', 'caprazSatisOneriAcik'],
              ['Üst paket satış önerileri', 'ustPaketSatisOneriAcik'],
              ['Terk teklif takibi', 'terkTeklifTakipAcik'],
              ['Müşteri geri kazanım akışları', 'geriKazanimAkisiAcik'],
              ['Referans isteme akışı', 'referansIstemeAkisiAcik'],
              ['Satış sonrası bakım/hatırlatma', 'satisSonrasiBakimHatirlatmaAcik'],
            ] as [string, OtomasyonKey][]).map(([label, key]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-crm-text">
                <input
                  type="checkbox"
                  checked={d[key]}
                  onChange={(e) => setD((x) => ({ ...x, [key]: e.target.checked }))}
                />
                {label}
              </label>
            ))}
          </div>
          <label className={`${crmLabel} mt-4`} htmlFor="sezon">
            Sezonluk kampanya planı
          </label>
          <textarea id="sezon" className={`${crmInput} min-h-[86px] resize-y`} value={d.sezonlukKampanyaNotu} onChange={(e) => setD((x) => ({ ...x, sezonlukKampanyaNotu: e.target.value }))} />
        </div>
      )}

      {sekme === 'sadakat' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Sadakat segmentleri</h2>
            {(['bronze', 'silver', 'gold', 'platinum'] as const).map((s) => (
              <div key={s} className="mt-3">
                <label className={crmLabel}>{s.toUpperCase()}</label>
                <input
                  className={crmInput}
                  value={d.sadakatSegmentNotu[s]}
                  onChange={(e) =>
                    setD((x) => ({
                      ...x,
                      sadakatSegmentNotu: { ...x.sadakatSegmentNotu, [s]: e.target.value },
                    }))
                  }
                />
              </div>
            ))}
          </section>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Memnuniyet ve referans</h2>
            <label className={`${crmLabel} mt-3`} htmlFor="anket">
              Memnuniyet anketi bağlantısı
            </label>
            <input id="anket" className={crmInput} value={d.memnuniyetAnketLinki} onChange={(e) => setD((x) => ({ ...x, memnuniyetAnketLinki: e.target.value }))} />
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={d.memnuniyetAnketLinki} target="_blank" rel="noreferrer" className={crmGhostBtn}>
                Anket bağlantısını aç
              </a>
              <Link to="/ayarlar/bildirim-whatsapp" className={crmPrimaryBtn}>
                WhatsApp kampanya merkezi →
              </Link>
            </div>
          </section>
        </div>
      )}

      {sekme === 'takip' && (
        <div className="space-y-4">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Gelir büyütme takip kartları</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Terk edilmiş teklif</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">{terkTeklifSayisi}</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Uzun süredir alışveriş yapmayan</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">{inaktifMusteriSayisi}</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Planlı kampanya</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">
                  {d.kampanyalar.filter((k) => k.durum === 'planli').length}
                </p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Yayında kampanya</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">
                  {d.kampanyalar.filter((k) => k.durum === 'yayinda').length}
                </p>
              </div>
            </div>
          </section>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Kampanya logları</h2>
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs">
              {loglar.length === 0 ? (
                <li className="text-crm-muted">Henüz pazarlama log kaydı yok.</li>
              ) : (
                loglar.map((l, i) => (
                  <li key={i} className="border-b border-crm-border/60 pb-2">
                    <span className="font-mono text-crm-muted">{l.t}</span>
                    <br />
                    <span className="font-semibold text-crm-text">{l.olay}</span> <span className="text-crm-muted">{l.detay}</span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={crmGhostBtn}
          onClick={() => {
            const v = pazarlamaVarsayilan()
            setD(v)
            pazarlamaYaz(v)
            pazarlamaLogEkle('sifirlama', 'Pazarlama merkezi varsayılanlara döndürüldü.')
            setLoglar(pazarlamaLogOku())
          }}
        >
          Pazarlama ayarlarını sıfırla
        </button>
        <Link to="/onboarding" className={crmGhostBtn}>
          Onboarding ve eğitim akışına git →
        </Link>
      </div>
    </div>
  )
}
