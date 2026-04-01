import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  KATEGORI_ETIKET,
  ON_TANIMLI_CONNECTORLER,
  STRATEJI_KAPSAM_OZETI,
  type ConnectorTanimi,
} from '../lib/entegrasyonTipleri'
import {
  entegrasyonOku,
  entegrasyonYaz,
  type EntegrasyonDepo,
} from '../lib/entegrasyonDepolama'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

function ConnectorKarti({ c }: { c: ConnectorTanimi }) {
  const [acik, setAcik] = useState(false)
  return (
    <div className={`${crmCard} overflow-hidden`}>
      <button
        type="button"
        className="flex w-full items-start justify-between gap-2 px-5 py-4 text-left"
        onClick={() => setAcik(!acik)}
      >
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-crm-muted">
            {KATEGORI_ETIKET[c.kategori]}
          </span>
          <h3 className="mt-1 text-base font-semibold text-crm-text">{c.ad}</h3>
          <p className="mt-1 text-xs text-crm-muted line-clamp-2">{c.aciklama}</p>
        </div>
        <span className="shrink-0 text-xs text-[#237078]">{acik ? '▼' : '▶'}</span>
      </button>
      {acik && (
        <div className="border-t border-crm-border bg-[#fafbfc] px-5 py-4">
          <ul className="list-disc space-y-1 pl-5 text-sm text-crm-muted">
            {c.akislar.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-crm-muted">
            {c.genisletilebilir
              ? 'Connector kaydı ile farklı ERP/ERP versiyonlarına genişletilebilir.'
              : ''}
          </p>
        </div>
      )}
    </div>
  )
}

export function EntegrasyonMerkezi() {
  const [depo, setDepo] = useState<EntegrasyonDepo>(() => entegrasyonOku())

  useEffect(() => {
    entegrasyonYaz(depo)
  }, [depo])

  function wolvoxPatch(p: Partial<EntegrasyonDepo['wolvox']>) {
    setDepo((d) => ({ ...d, wolvox: { ...d.wolvox, ...p } }))
  }

  function genelPatch(p: Partial<EntegrasyonDepo['genelErp']>) {
    setDepo((d) => ({ ...d, genelErp: { ...d.genelErp, ...p } }))
  }

  function notKoy(id: string, metin: string) {
    setDepo((d) => ({
      ...d,
      notlar: { ...d.notlar, [id]: metin },
    }))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>ERP &amp; dış sistem entegrasyonları</h1>
        <p className={crmPageDesc}>
          Bu modül, ürününüzün <strong>ticari değerini</strong> yükselten bağlantı
          katmanını sunar: önce <strong>Wolvox 9</strong> ve genel ERP köprüsü,
          ardından tedarik, e-belge, kanal ve iletişim sistemleri.{' '}
          <strong>
            Kritik işlemler (tahsilat, fatura, onay) CRM onay akışında kalır;
          </strong>{' '}
          entegrasyon veri taşır ve durum senkronlar.
        </p>
      </div>

      <div className={`${crmCard} border-l-4 border-[#237078] p-5`}>
        <h2 className="text-sm font-semibold text-crm-text">Connector mimarisi</h2>
        <p className="mt-2 text-sm leading-relaxed text-crm-muted">
          Her dış sistem, aynı <strong>connector</strong> sözleşmesi ile kayıt
          olur: kimlik doğrulama, alan eşlemesi, senkron yönü ve hata
          kuyruğu. Böylece Wolvox dışında Logo, SAP, tedarikçi API veya
          pazaryeri aynı yapıdan genişler.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-[#1e293b] p-4 text-[11px] leading-relaxed text-[#e2e8f0]">
{` [ CRM ]  ←→  [ Köprü / API Gateway ]  ←→  [ Wolvox 9 | ERP | Tedarikçi ]
     │                    │
     ├─ Stok / fiyat      ├─ Zamanlı veya webhook
     ├─ Cari              ├─ İdempotent işlem kimliği
     └─ Sipariş/tahsilat  └─ Denetim günlüğü (kurumsal)`}
        </pre>
      </div>

      <div className={`${crmCard} overflow-hidden`}>
        <div className="border-b border-crm-border bg-[#fafbfc] px-5 py-4">
          <h2 className="text-base font-semibold text-crm-text">
            Ürün stratejisi — kapsam özeti (§11)
          </h2>
          <p className="mt-1 text-xs text-crm-muted">
            ERP entegrasyonu ürünün merkezinde; aşağıdaki satırlar yol haritanızla
            hizalıdır. Ticari sunumda bu tablo doğrudan kullanılabilir.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="border-b border-crm-border bg-white text-left text-xs font-semibold uppercase text-crm-muted">
              <tr>
                <th className="px-4 py-3">Madde</th>
                <th className="px-4 py-3">Üründe karşılığı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {STRATEJI_KAPSAM_OZETI.map((row) => (
                <tr key={row.madde} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-2.5 font-medium text-crm-text">
                    {row.madde}
                  </td>
                  <td className="px-4 py-2.5 text-crm-muted">{row.urunKonumu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-crm-text">
          Wolvox 9 entegrasyonu
        </h2>
        <p className="text-sm text-crm-muted">
          Yerel taslak ayarlar tarayıcıda saklanır; üretimde API anahtarları
          güvenli kasada tutulmalıdır.
        </p>
        <div className={`${crmCard} overflow-hidden`}>
          <div className="border-b border-crm-border bg-[#fafbfc] px-5 py-3">
            <span className="text-xs font-semibold uppercase text-crm-muted">
              Öncelikli hedef
            </span>
            <p className="text-sm font-medium text-crm-text">
              Stok · fiyat · cari eşitleme; sipariş, tahsilat ve fatura kontrollü
              aktarım
            </p>
          </div>
          <div className="grid gap-4 p-5 md:grid-cols-2">
            <div>
              <label className={crmLabel}>Köprü / API temel URL</label>
              <input
                className={crmInput}
                value={depo.wolvox.temelUrl}
                onChange={(e) => wolvoxPatch({ temelUrl: e.target.value })}
                placeholder="https://…"
              />
            </div>
            <div>
              <label className={crmLabel}>Firma kodu</label>
              <input
                className={crmInput}
                value={depo.wolvox.firmaKodu}
                onChange={(e) => wolvoxPatch({ firmaKodu: e.target.value })}
              />
            </div>
            <div>
              <label className={crmLabel}>Kullanıcı kodu</label>
              <input
                className={crmInput}
                value={depo.wolvox.kullaniciKodu}
                onChange={(e) => wolvoxPatch({ kullaniciKodu: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-crm-text">
                <input
                  type="checkbox"
                  checked={depo.wolvox.parolaYerTutucu}
                  onChange={(e) =>
                    wolvoxPatch({ parolaYerTutucu: e.target.checked })
                  }
                />
                Parola (üretimde gizli kasa — burada yalnızca hatırlatma)
              </label>
            </div>
          </div>
          <div className="grid gap-3 border-t border-crm-border p-5 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['stokSenkron', 'Stok eşitleme'],
                ['fiyatSenkron', 'Fiyat eşitleme'],
                ['cariSenkron', 'Cari eşitleme'],
                ['siparisAktarim', 'Sipariş aktarımı'],
                ['tahsilatAktarim', 'Tahsilat aktarımı'],
                ['faturaAktarim', 'Fatura aktarımı'],
                ['belgeSenkron', 'Belge senkronizasyonu'],
              ] as const
            ).map(([k, label]) => (
              <label
                key={k}
                className="flex cursor-pointer items-center gap-2 text-sm text-crm-text"
              >
                <input
                  type="checkbox"
                  checked={depo.wolvox[k]}
                  onChange={(e) => wolvoxPatch({ [k]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-crm-text">
          Genel ERP bağlantı katmanı
        </h2>
        <div className={`${crmCard} p-5`}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={crmLabel}>Sistem adı</label>
              <input
                className={crmInput}
                value={depo.genelErp.sistemAdi}
                onChange={(e) => genelPatch({ sistemAdi: e.target.value })}
                placeholder="Örn. Logo, Mikro, SAP B1"
              />
            </div>
            <div>
              <label className={crmLabel}>Temel URL</label>
              <input
                className={crmInput}
                value={depo.genelErp.temelUrl}
                onChange={(e) => genelPatch({ temelUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={crmLabel}>Kimlik doğrulama</label>
              <select
                className={crmInput}
                value={depo.genelErp.authTipi}
                onChange={(e) =>
                  genelPatch({
                    authTipi: e.target.value as EntegrasyonDepo['genelErp']['authTipi'],
                  })
                }
              >
                <option value="api_key">API anahtarı</option>
                <option value="oauth2">OAuth 2.0</option>
                <option value="basic">Basic</option>
                <option value="ozel">Özel / imza</option>
              </select>
            </div>
            <div>
              <label className={crmLabel}>Webhook (ERP → CRM)</label>
              <input
                className={crmInput}
                value={depo.genelErp.webhookUrl}
                onChange={(e) => genelPatch({ webhookUrl: e.target.value })}
                placeholder="https://…"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className={crmLabel}>Tedarikçi API ve alan eşlemesi notları</label>
            <textarea
              className={`${crmInput} min-h-[80px]`}
              value={depo.genelErp.notlar}
              onChange={(e) => genelPatch({ notlar: e.target.value })}
              placeholder="Örn. stok kodu = barkod, cari kodu = vergi no…"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-crm-text">
          Tüm connector’lar
        </h2>
        <p className="text-sm text-crm-muted">
          Aşağıdaki kartlar ürün yol haritası ve satış sunumu ile uyumludur;
          teknik detay connector modülünde kodlanır.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ON_TANIMLI_CONNECTORLER.map((c) => (
            <div key={c.id} className="space-y-2">
              <ConnectorKarti c={c} />
              <textarea
                className={`${crmInput} min-h-[56px] text-xs`}
                placeholder="Bu connector için not…"
                value={depo.notlar[c.id] ?? ''}
                onChange={(e) => notKoy(c.id, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      <div className={`${crmCard} p-5`}>
        <h2 className="text-base font-semibold text-crm-text">
          e-Fatura / e-Arşiv · e-ticaret · pazaryeri · kargo · ödeme
        </h2>
        <p className="mt-2 text-sm text-crm-muted">
          Bu başlıklar üstteki kartlarda listelenmiştir. Üretimde
          entegratörler (GİB, ödeme kuruluşu, pazaryeri API) ile sözleşmeye
          bağlı uç noktalar ve sertifika yönetimi devreye alınır.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-crm-muted">
          <li>Fatura çıkışı: onay ve muhasebe müşteri politikasına göre.</li>
          <li>Pazaryeri: sipariş ve iade akışları kanal bazlı ayrı connector.</li>
          <li>Ödeme: POS/3DS sonuçları CRM tahsilat kaydı ile eşlenir.</li>
        </ul>
      </div>

      <div className={`${crmCard} p-5`}>
        <h2 className="text-base font-semibold text-crm-text">
          Kurumsal e-posta · SMS · çağrı merkezi
        </h2>
        <p className="mt-2 text-sm text-crm-muted">
          İletişim kanalları müşteri temasını ve KVKK izinlerini CRM’de tutar;
          harici servisler yalnızca iletim katmanıdır.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link to="/" className={crmGhostBtn}>
          Ana Sayfa
        </Link>
        <Link to="/finans" className={crmGhostBtn}>
          Tahsilat (onay akışı)
        </Link>
        <Link to="/urunler" className={crmPrimaryBtn}>
          Stok &amp; ürün
        </Link>
      </div>
    </div>
  )
}
