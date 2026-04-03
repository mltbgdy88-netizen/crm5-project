import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  eticaretOmurgaOku,
  eticaretOmurgaVarsayilan,
  eticaretOmurgaYaz,
} from '../lib/eticaretDepolama'
import { STRATEJI_ETICARET, type EticaretOmurgaDurum } from '../lib/eticaretTipleri'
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

type Sekme = 'strateji' | 'ozellikler' | 'analitik' | 'entegrasyon'

type Bayrak = {
  [K in keyof EticaretOmurgaDurum]: EticaretOmurgaDurum[K] extends boolean ? K : never
}[keyof EticaretOmurgaDurum]

const BAYRAKLAR: { label: string; key: Bayrak }[] = [
  { label: 'Web siparişlerini CRM’e düşürme', key: 'webSiparisCrmDusur' },
  { label: 'Web müşteri kayıtlarını otomatik açma', key: 'webMusteriOtomatikKart' },
  { label: 'Mağaza + web stok senkronu', key: 'magazaWebStokSenkron' },
  { label: 'Click & collect', key: 'clickCollect' },
  { label: 'Mağazadan teslim al (BOPIS)', key: 'magazadanTeslimAl' },
  { label: 'Sepet terk akışları', key: 'sepetTerkAkisi' },
  { label: 'Tekrar satın alma hatırlatmaları', key: 'tekrarSatinAlmaHatirlatma' },
  { label: 'Katalogdan sepete geçiş', key: 'katalogdanSepet' },
  { label: 'Kampanya segmentasyonu', key: 'kampanyaSegmentasyonu' },
  { label: 'Ürün bazlı dönüşüm analizi', key: 'urunBazliDonusumAnalizi' },
  { label: 'Şehre göre satış analizi', key: 'sehireGoreSatisAnalizi' },
  { label: 'İade nedeni analizi', key: 'iadeNedeniAnalizi' },
  { label: 'Kargo entegrasyonu', key: 'kargoEntegrasyonu' },
  { label: 'Ödeme sağlayıcı entegrasyonu', key: 'odemeSaglayiciEntegrasyonu' },
  { label: 'Müşteri yaşam döngüsü takibi', key: 'musteriYasamDongusuTakip' },
  { label: 'İlk / ikinci / tekrar sipariş takibi', key: 'ilkIkinciTekrarSiparisTakip' },
  { label: 'VIP müşteri kurgusu', key: 'vipMusteriKurgusu' },
  { label: 'Ürün tavsiye motoru', key: 'urunTavsiyeMotoru' },
  { label: 'Benzer desen önerileri', key: 'benzerDesenOnerileri' },
  { label: 'Mağaza stoğundan gönderim', key: 'magazaStogundanGonderim' },
]

export function EticaretMerkezi() {
  const [d, setD] = useState<EticaretOmurgaDurum>(() => eticaretOmurgaOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')

  useEffect(() => {
    eticaretOmurgaYaz(d)
  }, [d])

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
        <h1 className={crmPageTitle}>E-ticaret &amp; sipariş sonrası veri merkezi</h1>
        <p className={crmPageDesc}>
          Web kanalı CRM’e düşer; stok, lojistik, ödeme ve müşteri yaşam döngüsü tek akışta
          ölçülür.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('ozellikler', 'Özellik bayrakları')}
          {tab('analitik', 'Analitik özeti')}
          {tab('entegrasyon', 'Bağlantılar')}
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
              {STRATEJI_ETICARET.map((r, i) => (
                <tr key={i} className="bg-white">
                  <td className="px-4 py-3 text-crm-text">{r.madde}</td>
                  <td className="px-4 py-3 text-crm-muted">{r.urunKonumu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sekme === 'ozellikler' && (
        <div className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">E-ticaret modülü bayrakları</h2>
          <p className="mt-1 text-sm text-crm-muted">
            Bu sürüm yerelde çalışır; üretimde kanal kimliği, webhook ve mağaza şubesi ile bağlanır.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {BAYRAKLAR.map(({ label, key }) => (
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
          <label className={`${crmLabel} mt-6`} htmlFor="vizyon">
            Sipariş sonrası veri merkezi — vizyon notu
          </label>
          <textarea
            id="vizyon"
            className={`${crmInput} min-h-[88px] resize-y`}
            value={d.vizyonNotu}
            onChange={(e) => setD((x) => ({ ...x, vizyonNotu: e.target.value }))}
          />
        </div>
      )}

      {sekme === 'analitik' && (
        <div className="space-y-4">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">E-ticaret metrikleri</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Sepet → sipariş dönüşümü</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">%3,2</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Tekrar sipariş oranı</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">%18</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">VIP segment payı</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">%7</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">İade (nedenli)</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">%2,1</p>
              </div>
            </div>
          </section>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className={crmPrimaryBtn}>
              Ana Sayfa →
            </Link>
            <Link to="/pazarlama" className={crmGhostBtn}>
              Pazarlama &amp; segment →
            </Link>
            <Link to="/yapay-zeka" className={crmGhostBtn}>
              Tavsiye motoru (YZ) →
            </Link>
          </div>
        </div>
      )}

      {sekme === 'entegrasyon' && (
        <section className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">Kanal ve sistem bağlantıları</h2>
          <p className="mt-2 text-sm text-crm-muted">
            Webhook, ödeme ve kargo; tek omurgada Entegrasyon ve Finans ile kesişir.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/ayarlar/entegrasyon" className={crmPrimaryBtn}>
              ERP &amp; entegrasyon →
            </Link>
            <Link to="/finans" className={crmGhostBtn}>
              Tahsilat &amp; finans →
            </Link>
            <Link to="/depo" className={crmGhostBtn}>
              Depo / teslimat →
            </Link>
            <Link to="/perakende" className={crmGhostBtn}>
              Mağaza &amp; perakende →
            </Link>
            <Link to="/musteriler" className={crmGhostBtn}>
              Müşteriler →
            </Link>
          </div>
        </section>
      )}

      <button
        type="button"
        className={crmGhostBtn}
        onClick={() => {
          const v = eticaretOmurgaVarsayilan()
          setD(v)
          eticaretOmurgaYaz(v)
        }}
      >
        E-ticaret ayarlarını sıfırla
      </button>
    </div>
  )
}
