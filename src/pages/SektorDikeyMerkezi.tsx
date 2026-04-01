import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  sektorOmurgaOku,
  sektorOmurgaVarsayilan,
  sektorOmurgaYaz,
} from '../lib/sektorDepolama'
import {
  DİKEY_SEKTOURLER,
  STRATEJI_M19_KAPSAM,
  type DikeySektor,
  type SektorOmurgaDurum,
} from '../lib/sektorTipleri'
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

type Sekme = 'strateji' | 'dikey' | 'omurga'

export function SektorDikeyMerkezi() {
  const [omurga, setOmurga] = useState<SektorOmurgaDurum>(() => sektorOmurgaOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')
  const [secilen, setSecilen] = useState<DikeySektor | null>(null)

  const aktifDikey = useMemo(() => {
    if (omurga.oneCikanDikeyId === 'karma') return null
    return DİKEY_SEKTOURLER.find((x) => x.id === omurga.oneCikanDikeyId) ?? null
  }, [omurga.oneCikanDikeyId])

  const gosterilenDikey = secilen ?? aktifDikey

  useEffect(() => {
    sektorOmurgaYaz(omurga)
  }, [omurga])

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
        <h1 className={crmPageTitle}>Sektörleşebilir dikey modüller</h1>
        <p className={crmPageDesc}>
          Kuluçka merkezi için stratejik paketleme: sektör omurgası, üçgen ilişkiler ve operasyon
          zinciri tek çatı altında anlatılır.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('dikey', 'Dikey paketler')}
          {tab('omurga', 'Omurga & zincir')}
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
              {STRATEJI_M19_KAPSAM.map((r, i) => (
                <tr key={i} className="bg-white">
                  <td className="px-4 py-3 text-crm-text">{r.madde}</td>
                  <td className="px-4 py-3 text-crm-muted">{r.urunKonumu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sekme === 'dikey' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            {DİKEY_SEKTOURLER.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSecilen(d)
                  setOmurga((o) => ({ ...o, oneCikanDikeyId: d.id }))
                }}
                className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                  omurga.oneCikanDikeyId === d.id
                    ? 'border-[#237078] bg-[#e8f5f6]'
                    : 'border-crm-border bg-white hover:bg-[#fafbfc]'
                }`}
              >
                <span className="text-xs font-semibold text-crm-muted">{d.kisaKod}</span>
                <p className="font-semibold text-crm-text">{d.ad}</p>
                <p className="mt-1 text-sm text-crm-muted">{d.vurgu}</p>
              </button>
            ))}
            <button
              type="button"
              className={crmGhostBtn}
              onClick={() => {
                setSecilen(null)
                setOmurga((o) => ({ ...o, oneCikanDikeyId: 'karma' }))
              }}
            >
              Çok sektörlü (karma) öne çıkar
            </button>
          </div>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Seçili paket detayı</h2>
            {gosterilenDikey ? (
              <>
                <p className="mt-2 text-sm text-crm-muted">{gosterilenDikey.vurgu}</p>
                <p className="mt-4 text-xs font-medium text-crm-text">Baskın ürün alanları</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
                  {gosterilenDikey.baskinAlanlar.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 text-sm text-crm-muted">
                Karma mod: tek ürün, çok sektör; paketleme satış ve entegrasyon katmanında
                yapılandırılır.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-crm-border pt-4">
              <Link to="/ayarlar/entegrasyon" className={crmPrimaryBtn}>
                ERP &amp; entegrasyon →
              </Link>
              <Link to="/pazarlama" className={crmGhostBtn}>
                Pazarlama &amp; bağlılık →
              </Link>
            </div>
          </section>
        </div>
      )}

      {sekme === 'omurga' && (
        <div className="space-y-4">
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Tedarikçi — bayi — müşteri üçgeni
            </h2>
            <textarea
              className={`${crmInput} mt-3 min-h-[88px] resize-y`}
              value={omurga.tedarikciBayiMusteriNotu}
              onChange={(e) =>
                setOmurga((x) => ({ ...x, tedarikciBayiMusteriNotu: e.target.value }))
              }
            />
          </section>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Emanet katalog takibi</h2>
            <textarea
              className={`${crmInput} mt-3 min-h-[72px] resize-y`}
              value={omurga.emanetKatalogNotu}
              onChange={(e) => setOmurga((x) => ({ ...x, emanetKatalogNotu: e.target.value }))}
            />
          </section>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">Proje bazlı satış</h2>
            <textarea
              className={`${crmInput} mt-3 min-h-[72px] resize-y`}
              value={omurga.projeBazliSatisNotu}
              onChange={(e) =>
                setOmurga((x) => ({ ...x, projeBazliSatisNotu: e.target.value }))
              }
            />
          </section>
          <section className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Sipariş + teslim + tahsilat zinciri
            </h2>
            <label className={`${crmLabel} mt-2`} htmlFor="zincir-ozet">
              Omurga özeti
            </label>
            <textarea
              id="zincir-ozet"
              className={`${crmInput} min-h-[88px] resize-y`}
              value={omurga.siparisTeslimTahsilatNotu}
              onChange={(e) =>
                setOmurga((x) => ({ ...x, siparisTeslimTahsilatNotu: e.target.value }))
              }
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/satis-arsivi" className={crmPrimaryBtn}>
                Satış arşivi →
              </Link>
              <Link to="/depo" className={crmGhostBtn}>
                Depo / teslimat →
              </Link>
              <Link to="/finans" className={crmGhostBtn}>
                Tahsilat &amp; finans →
              </Link>
            </div>
          </section>
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => {
              const v = sektorOmurgaVarsayilan()
              setOmurga(v)
              sektorOmurgaYaz(v)
            }}
          >
            Omurga notlarını sıfırla
          </button>
        </div>
      )}
    </div>
  )
}
