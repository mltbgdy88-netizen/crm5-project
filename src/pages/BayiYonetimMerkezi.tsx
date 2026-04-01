import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bayiYonetimOku, bayiYonetimVarsayilan, bayiYonetimYaz } from '../lib/bayiDepolama'
import { STRATEJI_BAYI_YONETIM, type BayiYonetimDurum } from '../lib/bayiTipleri'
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

type Sekme = 'strateji' | 'ozellikler' | 'analiz' | 'baglanti'

type Bayrak = {
  [K in keyof BayiYonetimDurum]: BayiYonetimDurum[K] extends boolean ? K : never
}[keyof BayiYonetimDurum]

const BAYRAKLAR: { label: string; key: Bayrak }[] = [
  { label: 'Bayi kartı ve segmentasyon', key: 'bayiKartiSegment' },
  { label: 'Bölge ve şube ataması', key: 'bolgeSubeAtama' },
  { label: 'Sipariş kotası ve kredi limiti', key: 'siparisKotasiKredi' },
  { label: 'Stok ve iade oranı', key: 'stokVeIadeOrani' },
  { label: 'Ekstre ve vade takibi', key: 'ekstreVadeTakip' },
  { label: 'Hedef ve prim', key: 'hedefVePrim' },
  { label: 'Kampanya ve bayi fiyat listesi', key: 'kampanyaVeFiyatListesi' },
  { label: 'Yeni bayi onboarding', key: 'yeniBayiOnboarding' },
  { label: 'Karşılaştırmalı performans', key: 'karsilastirmaliPerformans' },
  { label: 'Ürün karması ve penetrasyon', key: 'urunKarmasiPenetrasyon' },
  { label: 'Teslimat SLA', key: 'teslimatSla' },
  { label: 'Tahsilat performansı', key: 'tahsilatPerformans' },
  { label: 'Bayi memnuniyet anketi', key: 'bayiMemnuniyetAnketi' },
]

export function BayiYonetimMerkezi() {
  const [d, setD] = useState<BayiYonetimDurum>(() => bayiYonetimOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')

  useEffect(() => {
    bayiYonetimYaz(d)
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
        <h1 className={crmPageTitle}>Bayi yönetimi ve analiz</h1>
        <p className={crmPageDesc}>
          Dağıtım ağı: kart, hedef, stok, ekstre, teslimat ve tahsilat performansı tek çatı altında
          raporlanır.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Kapsam tablosu')}
          {tab('ozellikler', 'Özellik bayrakları')}
          {tab('analiz', 'Örnek KPI')}
          {tab('baglanti', 'Bağlantılar')}
        </div>
      </div>

      {sekme === 'strateji' && (
        <div className={crmTableWrap}>
          <table className="min-w-full text-sm">
            <thead>
              <tr className={crmTableHead}>
                <th className="px-4 py-3 text-left font-semibold">Alan</th>
                <th className="px-4 py-3 text-left font-semibold">Üründe konum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {STRATEJI_BAYI_YONETIM.map((r, i) => (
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
          <h2 className="text-base font-semibold text-crm-text">Bayi analitiği bayrakları</h2>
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
          <label className={`${crmLabel} mt-6`} htmlFor="rakip">
            Bölge / rakip notu
          </label>
          <textarea
            id="rakip"
            className={`${crmInput} min-h-[72px] resize-y`}
            value={d.rakipBolgeNotu}
            onChange={(e) => setD((x) => ({ ...x, rakipBolgeNotu: e.target.value }))}
          />
        </div>
      )}

      {sekme === 'analiz' && (
        <section className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">Örnek bayi KPI (demo)</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-crm-border p-3">
              <p className="text-xs text-crm-muted">Hedef gerçekleşme (ay)</p>
              <p className="mt-1 text-2xl font-semibold text-crm-text">%87</p>
            </div>
            <div className="rounded-lg border border-crm-border p-3">
              <p className="text-xs text-crm-muted">Ort. teslim süresi</p>
              <p className="mt-1 text-2xl font-semibold text-crm-text">2,3 gün</p>
            </div>
            <div className="rounded-lg border border-crm-border p-3">
              <p className="text-xs text-crm-muted">Tahsilat vadesi aşımı</p>
              <p className="mt-1 text-2xl font-semibold text-crm-text">%9</p>
            </div>
            <div className="rounded-lg border border-crm-border p-3">
              <p className="text-xs text-crm-muted">İade oranı</p>
              <p className="mt-1 text-2xl font-semibold text-crm-text">%1,8</p>
            </div>
          </div>
        </section>
      )}

      {sekme === 'baglanti' && (
        <section className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">İlgili modüller</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/musteriler" className={crmPrimaryBtn}>
              Müşteriler (bayi kartları) →
            </Link>
            <Link to="/satis-hedefleri" className={crmGhostBtn}>
              Satış hedefleri →
            </Link>
            <Link to="/finans" className={crmGhostBtn}>
              Tahsilat &amp; finans →
            </Link>
            <Link to="/depo" className={crmGhostBtn}>
              Depo / teslimat →
            </Link>
            <Link to="/pazarlama" className={crmGhostBtn}>
              Pazarlama →
            </Link>
            <Link to="/saha" className={crmGhostBtn}>
              Saha süreci →
            </Link>
          </div>
        </section>
      )}

      <button
        type="button"
        className={crmGhostBtn}
        onClick={() => {
          const v = bayiYonetimVarsayilan()
          setD(v)
          bayiYonetimYaz(v)
        }}
      >
        Bayi merkezi ayarlarını sıfırla
      </button>
    </div>
  )
}
