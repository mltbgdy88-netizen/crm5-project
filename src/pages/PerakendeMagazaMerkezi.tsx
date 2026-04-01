import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  magazaDeneyimOku,
  magazaDeneyimVarsayilan,
  magazaDeneyimYaz,
} from '../lib/perakendeDepolama'
import {
  STRATEJI_PERAKENDE_MAGAZA,
  type MagazaDeneyimDurum,
} from '../lib/perakendeTipleri'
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

type Sekme = 'strateji' | 'ozellikler' | 'performans' | 'baglam'

type BayrakAnahtari = {
  [K in keyof MagazaDeneyimDurum]: MagazaDeneyimDurum[K] extends boolean ? K : never
}[keyof MagazaDeneyimDurum]

const BAYRAKLAR: { label: string; key: BayrakAnahtari }[] = [
  { label: 'Hızlı POS ekranı', key: 'hizliPosEkrani' },
  { label: 'Tablet satış modu', key: 'tabletSatisModu' },
  { label: 'Müşteri gelmeden hazır sepet', key: 'hazirSepet' },
  { label: 'Beğenilen ürünleri kaydet', key: 'begenilenUrunKaydi' },
  { label: 'Mağaza içi teklif oluştur', key: 'magazaIciTeklif' },
  { label: 'QR ile ürün bilgisi göster', key: 'qrUrunBilgisi' },
  { label: 'Mağaza içi kampanya tetikleme', key: 'magazaKampanyaTetik' },
  { label: 'Ürün karşılaştırma ekranı', key: 'urunKarsilastirma' },
  { label: 'Showroom favori ürün listesi', key: 'showroomFavoriListe' },
  { label: 'Müşteri ölçü notları', key: 'musteriOlcuNotlari' },
  { label: 'Fotoğraflı satış notu', key: 'fotografliSatisNotu' },
  { label: '“Son baktığı ürünler” kartı', key: 'sonBaktigiUrunlerKarti' },
  { label: 'Satın almadan çıkana takip mesajı', key: 'satinAlmadanCikanaTakipMesaji' },
  { label: 'Mağaza bazlı satış hedefleri', key: 'magazaBazliHedef' },
  { label: 'Mağaza dönüşüm oranı', key: 'magazaDonusumOrani' },
  { label: 'Yoğun saat analizi', key: 'yogunSaatAnalizi' },
  { label: 'Personel bazlı satış kapanışı', key: 'personelBazliKapanis' },
  { label: 'Mağaza içi iade nedeni analizi', key: 'magazaIadeNedeniAnalizi' },
  { label: 'Sipariş / teslim bekleyen pano', key: 'siparisTeslimBekleyenPanosu' },
]

export function PerakendeMagazaMerkezi() {
  const [d, setD] = useState<MagazaDeneyimDurum>(() => magazaDeneyimOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')

  useEffect(() => {
    magazaDeneyimYaz(d)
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
        <h1 className={crmPageTitle}>Mağaza perakende &amp; mağaza deneyimi</h1>
        <p className={crmPageDesc}>
          Amaç kasayı değil, mağaza içi müşteri yolculuğunu dijitalleştirmek; stok, teklif,
          lojistik ve iletişim tek akışta birleşir.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('ozellikler', 'Deneyim özellikleri')}
          {tab('performans', 'Mağaza performansı')}
          {tab('baglam', 'Kanal birliği')}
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
              {STRATEJI_PERAKENDE_MAGAZA.map((r, i) => (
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
          <h2 className="text-base font-semibold text-crm-text">Deneyim modülü bayrakları</h2>
          <p className="mt-1 text-sm text-crm-muted">
            Demo: üretimde mağaza şubesi, kullanıcı ve POS oturumu ile bağlanır.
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
        </div>
      )}

      {sekme === 'performans' && (
        <div className="space-y-4">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Örnek mağaza KPI (demo)</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Dönüşüm (teklif → satış)</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">%24</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Yoğun saat (örnek)</p>
                <p className="mt-1 text-lg font-semibold text-crm-text">14:00–17:00</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Bugün kapanan satış</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">12</p>
              </div>
              <div className="rounded-lg border border-crm-border p-3">
                <p className="text-xs text-crm-muted">Teslim bekleyen sipariş</p>
                <p className="mt-1 text-2xl font-semibold text-crm-text">5</p>
              </div>
            </div>
          </section>
          <div className="flex flex-wrap gap-2">
            <Link to="/satis-hedefleri" className={crmPrimaryBtn}>
              Satış hedefleri →
            </Link>
            <Link to="/depo" className={crmGhostBtn}>
              Depo / teslimat →
            </Link>
            <Link to="/ayarlar/kurumsal" className={crmGhostBtn}>
              Personel &amp; roller →
            </Link>
          </div>
        </div>
      )}

      {sekme === 'baglam' && (
        <div className="space-y-4">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Online + mağaza + lojistik birliği
            </h2>
            <label className={`${crmLabel} mt-3`} htmlFor="shopify-not">
              Piyasa referansı (Shopify POS dersi)
            </label>
            <textarea
              id="shopify-not"
              className={`${crmInput} min-h-[120px] resize-y`}
              value={d.shopifyPosDersiNotu}
              onChange={(e) => setD((x) => ({ ...x, shopifyPosDersiNotu: e.target.value }))}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/ayarlar/entegrasyon" className={crmPrimaryBtn}>
                ERP &amp; entegrasyon →
              </Link>
              <Link to="/pazarlama" className={crmGhostBtn}>
                Pazarlama &amp; kampanya →
              </Link>
              <Link to="/ayarlar/bildirim-whatsapp" className={crmGhostBtn}>
                WhatsApp iletişim →
              </Link>
              <Link to="/urunler" className={crmGhostBtn}>
                Stok &amp; ürün →
              </Link>
              <Link to="/teklifler" className={crmGhostBtn}>
                Teklifler →
              </Link>
            </div>
          </section>
        </div>
      )}

      <button
        type="button"
        className={crmGhostBtn}
        onClick={() => {
          const v = magazaDeneyimVarsayilan()
          setD(v)
          magazaDeneyimYaz(v)
        }}
      >
        Mağaza deneyimi ayarlarını sıfırla
      </button>
    </div>
  )
}
