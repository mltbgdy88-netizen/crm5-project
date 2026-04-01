import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sahaSatisOku, sahaSatisVarsayilan, sahaSatisYaz } from '../lib/sahaDepolama'
import { STRATEJI_SAHA_PAZARLAMA, type SahaSatisDurum } from '../lib/sahaTipleri'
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

type Sekme = 'strateji' | 'ozellikler' | 'harita' | 'baglanti'

type Bayrak = {
  [K in keyof SahaSatisDurum]: SahaSatisDurum[K] extends boolean ? K : never
}[keyof SahaSatisDurum]

const BAYRAKLAR: { label: string; key: Bayrak }[] = [
  { label: 'Ziyaret planı', key: 'ziyaretPlani' },
  { label: 'Rota optimizasyonu', key: 'rotaOptimizasyonu' },
  { label: 'Gün içi ziyaret listesi', key: 'gunIciZiyaretListesi' },
  { label: 'Check-in / check-out', key: 'checkInCheckOut' },
  { label: 'Konum doğrulama', key: 'konumDogrulama' },
  { label: 'Müşteri ziyareti notu', key: 'musteriZiyaretNotu' },
  { label: 'Fotoğraf yükleme', key: 'fotografYukleme' },
  { label: 'Raf / teşhir fotoğrafı', key: 'rafTeshirFotografi' },
  { label: 'Rakip fiyat kaydı', key: 'rakipFiyatKaydi' },
  { label: 'Numune bırakıldı kaydı', key: 'numuneBirakildiKaydi' },
  { label: 'Sipariş toplama', key: 'siparisToplama' },
  { label: 'Tahsilat kaydı', key: 'tahsilatKaydi' },
  { label: 'Ziyaret sonrası görev', key: 'ziyaretSonrasiGorev' },
  { label: 'Yeni bayi adayı kaydı', key: 'yeniBayiAdayi' },
  { label: 'Sıcak potansiyel işaretleme', key: 'sicakPotansiyel' },
  { label: 'Mobil imza', key: 'mobilImza' },
  { label: 'Sesli not', key: 'sesliNot' },
  { label: 'Çevrimdışı taslak', key: 'cevrimdisiTaslak' },
  { label: 'Ağ gelince senkronizasyon', key: 'agGelinceSenkron' },
  { label: 'Performans paneli', key: 'performansPaneli' },
]

export function SahaPazarlamaciMerkezi() {
  const [d, setD] = useState<SahaSatisDurum>(() => sahaSatisOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')

  useEffect(() => {
    sahaSatisYaz(d)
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
        <h1 className={crmPageTitle}>Pazarlamacı saha süreci</h1>
        <p className={crmPageDesc}>
          Saha tarafı kritik: satış verisi çoğu zaman ilk burada doğar. Mobil, çevrimdışı ve konum
          doğrulamalı akışlar tek merkezde özetlenir.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('ozellikler', 'Saha özellikleri')}
          {tab('harita', 'Harita & rota')}
          {tab('baglanti', 'Modül bağlantıları')}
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
              {STRATEJI_SAHA_PAZARLAMA.map((r, i) => (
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
          <h2 className="text-base font-semibold text-crm-text">Saha modülü bayrakları</h2>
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
        </div>
      )}

      {sekme === 'harita' && (
        <div className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">Google Maps Platform</h2>
          <p className="mt-2 text-sm text-crm-muted">
            Rota, çok duraklı optimizasyon, yer arama ve adres çözümleme saha planına değer katar.
          </p>
          <label className={`${crmLabel} mt-4`} htmlFor="gmp-not">
            Entegrasyon notu
          </label>
          <textarea
            id="gmp-not"
            className={`${crmInput} min-h-[120px] resize-y`}
            value={d.googleMapsPlatformNotu}
            onChange={(e) => setD((x) => ({ ...x, googleMapsPlatformNotu: e.target.value }))}
          />
        </div>
      )}

      {sekme === 'baglanti' && (
        <section className={`${crmCard} p-5`}>
          <h2 className="text-base font-semibold text-crm-text">İlgili modüller</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/gorevler" className={crmPrimaryBtn}>
              Görevler →
            </Link>
            <Link to="/musteriler" className={crmGhostBtn}>
              Müşteriler →
            </Link>
            <Link to="/deals" className={crmGhostBtn}>
              Fırsatlar →
            </Link>
            <Link to="/finans" className={crmGhostBtn}>
              Tahsilat →
            </Link>
            <Link to="/satis-arsivi" className={crmGhostBtn}>
              Satış arşivi →
            </Link>
            <Link to="/ayarlar/entegrasyon" className={crmGhostBtn}>
              Entegrasyon →
            </Link>
          </div>
        </section>
      )}

      <button
        type="button"
        className={crmGhostBtn}
        onClick={() => {
          const v = sahaSatisVarsayilan()
          setD(v)
          sahaSatisYaz(v)
        }}
      >
        Saha ayarlarını sıfırla
      </button>
    </div>
  )
}
