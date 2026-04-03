import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BELGE_TIPI_LABEL, STRATEJI_B16_KAPSAM, type BelgeDurum } from '../lib/belgeTipleri'
import {
  BELGE_GUNCELLENDI,
  belgeKaydiEkle,
  belgeKayitTemizle,
  belgeKayitlariOku,
  belgeOku,
  belgeVarsayilan,
  belgeYaz,
} from '../lib/belgeDepolama'
import { tarihFormatla } from '../lib/format'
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

type Sekme = 'strateji' | 'sablon' | 'cikti' | 'durum'

export function BelgeCiktiMerkezi() {
  const [d, setD] = useState<BelgeDurum>(() => belgeOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')
  const [kayitlar, setKayitlar] = useState(() => belgeKayitlariOku())
  const [tip, setTip] = useState<keyof typeof BELGE_TIPI_LABEL>('pdf')
  const [kanal, setKanal] = useState<'eposta' | 'whatsapp' | 'manuel'>('eposta')

  useEffect(() => {
    belgeYaz(d)
  }, [d])

  useEffect(() => {
    const yenile = () => setKayitlar(belgeKayitlariOku())
    window.addEventListener(BELGE_GUNCELLENDI, yenile)
    return () => window.removeEventListener(BELGE_GUNCELLENDI, yenile)
  }, [])

  function ornekBelgeUret() {
    const no = `${d.numaraSerisi}-${String(d.numaraBaslangic + kayitlar.length).padStart(6, '0')}`
    belgeKaydiEkle({
      no,
      belgeTipi: tip,
      musteri: 'Örnek müşteri',
      durum: kanal === 'manuel' ? 'hazirlandi' : 'gonderildi',
      kanal,
    })
    setKayitlar(belgeKayitlariOku())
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
        <h1 className={crmPageTitle}>Belge, çıktı ve resmi süreçler</h1>
        <p className={crmPageDesc}>
          Saha ve ticari operasyonlarda belge üretimi, iletimi ve durum izleme için tek merkez.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('sablon', 'Şablonlar & standart')}
          {tab('cikti', 'Üretim & iletim')}
          {tab('durum', 'Arşiv & durum takibi')}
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
              {STRATEJI_B16_KAPSAM.map((r, i) => (
                <tr key={i} className="bg-white">
                  <td className="px-4 py-3 text-crm-text">{r.madde}</td>
                  <td className="px-4 py-3 text-crm-muted">{r.urunKonumu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sekme === 'sablon' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={crmCard + ' p-5'}>
            <h2 className="text-base font-semibold text-crm-text">Belge şablonları</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {d.sablonlar.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded border border-crm-border px-3 py-2">
                  <span className="text-crm-text">
                    {s.ad} <span className="text-crm-muted">({BELGE_TIPI_LABEL[s.belgeTipi]})</span>
                  </span>
                  <button
                    type="button"
                    className="text-[#237078] hover:underline"
                    onClick={() =>
                      setD((x) => ({
                        ...x,
                        sablonlar: x.sablonlar.map((k) => (k.id === s.id ? { ...k, aktif: !k.aktif } : k)),
                      }))
                    }
                  >
                    {s.aktif ? 'Pasifleştir' : 'Aktifleştir'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className={crmCard + ' p-5'}>
            <h2 className="text-base font-semibold text-crm-text">Standart ayarlar</h2>
            <label className={`${crmLabel} mt-3`} htmlFor="seri">
              Numaralandırma serisi
            </label>
            <input
              id="seri"
              className={crmInput}
              value={d.numaraSerisi}
              onChange={(e) => setD((x) => ({ ...x, numaraSerisi: e.target.value }))}
            />
            <label className={`${crmLabel} mt-3`} htmlFor="baslangic">
              Başlangıç numarası
            </label>
            <input
              id="baslangic"
              type="number"
              className={crmInput}
              value={d.numaraBaslangic}
              onChange={(e) => setD((x) => ({ ...x, numaraBaslangic: Number(e.target.value) || 1 }))}
            />
            <label className="mt-4 flex items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.firmaLogoluCikti}
                onChange={(e) => setD((x) => ({ ...x, firmaLogoluCikti: e.target.checked }))}
              />
              Firma logolu çıktılar
            </label>
          </section>
        </div>
      )}

      {sekme === 'cikti' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={crmCard + ' p-5'}>
            <h2 className="text-base font-semibold text-crm-text">Belge üretimi</h2>
            <label className={`${crmLabel} mt-3`} htmlFor="tip">
              Belge tipi
            </label>
            <select id="tip" className={crmInput} value={tip} onChange={(e) => setTip(e.target.value as keyof typeof BELGE_TIPI_LABEL)}>
              {Object.entries(BELGE_TIPI_LABEL).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <label className={`${crmLabel} mt-3`} htmlFor="kanal">
              İletim kanalı
            </label>
            <select
              id="kanal"
              className={crmInput}
              value={kanal}
              onChange={(e) => setKanal(e.target.value as 'eposta' | 'whatsapp' | 'manuel')}
            >
              <option value="eposta">E-posta</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="manuel">Manuel / baskı</option>
            </select>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={crmPrimaryBtn} onClick={ornekBelgeUret}>
                Taslak belge oluştur
              </button>
              <button type="button" className={crmGhostBtn} onClick={() => setSekme('durum')}>
                Durum takibine git
              </button>
            </div>
          </section>
          <section className={crmCard + ' p-5'}>
            <h2 className="text-base font-semibold text-crm-text">İletim ve tercih ayarları</h2>
            <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.epostaIletimAcik}
                onChange={(e) => setD((x) => ({ ...x, epostaIletimAcik: e.target.checked }))}
              />
              E-posta ile gönderim açık
            </label>
            <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.whatsappIletimAcik}
                onChange={(e) => setD((x) => ({ ...x, whatsappIletimAcik: e.target.checked }))}
              />
              WhatsApp ile gönderim açık
            </label>
            <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.musteriBazliTercihAcik}
                onChange={(e) => setD((x) => ({ ...x, musteriBazliTercihAcik: e.target.checked }))}
              />
              Müşteri bazlı çıktı tercihi
            </label>
            <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.topluCiktiAcik}
                onChange={(e) => setD((x) => ({ ...x, topluCiktiAcik: e.target.checked }))}
              />
              Toplu çıktı alma
            </label>
            <label className={`${crmLabel} mt-3`} htmlFor="fatura">
              Fatura bağlantıları
            </label>
            <textarea
              id="fatura"
              className={`${crmInput} min-h-[96px] resize-y`}
              value={d.faturaBaglantiNotu}
              onChange={(e) => setD((x) => ({ ...x, faturaBaglantiNotu: e.target.value }))}
            />
          </section>
        </div>
      )}

      {sekme === 'durum' && (
        <div className="space-y-4">
          <section className={crmCard + ' p-5'}>
            <h2 className="text-base font-semibold text-crm-text">Belge durum takibi</h2>
            <p className="mt-1 text-sm text-crm-muted">
              Arşivleme: {d.arsivlemeAcik ? 'Açık' : 'Kapalı'} · toplam kayıt: {kayitlar.length}
            </p>
            <div className={`${crmTableWrap} mt-3`}>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className={crmTableHead}>
                    <th className="px-4 py-3 text-left font-semibold">No</th>
                    <th className="px-4 py-3 text-left font-semibold">Tip</th>
                    <th className="px-4 py-3 text-left font-semibold">Kanal</th>
                    <th className="px-4 py-3 text-left font-semibold">Durum</th>
                    <th className="px-4 py-3 text-left font-semibold">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-crm-border">
                  {kayitlar.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-crm-muted">
                        Henüz belge kaydı yok.
                      </td>
                    </tr>
                  ) : (
                    kayitlar.map((k) => (
                      <tr key={k.id} className="bg-white">
                        <td className="px-4 py-3 font-mono text-xs text-crm-text">{k.no}</td>
                        <td className="px-4 py-3 text-crm-muted">{BELGE_TIPI_LABEL[k.belgeTipi]}</td>
                        <td className="px-4 py-3 text-crm-muted">{k.kanal}</td>
                        <td className="px-4 py-3 text-crm-text">{k.durum}</td>
                        <td className="px-4 py-3 text-crm-muted">{tarihFormatla(k.tarih)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={crmGhostBtn} onClick={() => {
                belgeKayitTemizle()
                setKayitlar([])
              }}>
                Arşiv kaydını temizle
              </button>
              <label className="flex items-center gap-2 text-sm text-crm-text">
                <input
                  type="checkbox"
                  checked={d.arsivlemeAcik}
                  onChange={(e) => setD((x) => ({ ...x, arsivlemeAcik: e.target.checked }))}
                />
                Arşivleme açık
              </label>
            </div>
          </section>
          <section className={crmCard + ' p-5'}>
            <p className="text-sm text-crm-muted">
              PDF/belge üretimi başlangıcı, belge/çıktı ayarları ve otomatik belge iletim akışları
              bu başlığı destekler. Entegrasyon detayları için{' '}
              <Link
                to="/ayarlar/entegrasyon"
                className="text-[#237078] hover:underline"
              >
                ERP & entegrasyon
              </Link>{' '}
              ve{' '}
              <Link
                to="/ayarlar/bildirim-whatsapp"
                className="text-[#237078] hover:underline"
              >
                WhatsApp merkezi
              </Link>
              .
            </p>
          </section>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          className={crmGhostBtn}
          onClick={() => {
            const v = belgeVarsayilan()
            setD(v)
            belgeYaz(v)
          }}
        >
          Belge ayarlarını sıfırla
        </button>
      </div>
    </div>
  )
}
