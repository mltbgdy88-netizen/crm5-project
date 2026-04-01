import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { crmDisaAktarJson, crmIceAktarJson } from '../lib/persistence'
import {
  PAKET_MODUL_LISTESI,
  SAAS_PLAN_LABEL,
  SAAS_TEMA_LABEL,
  STRATEJI_SAAS_KAPSAM,
  type SaasPlan,
  type SaasTema,
  type SaaSDurum,
} from '../lib/saasTipleri'
import {
  planaGoreKota,
  planaGoreModuller,
  saasOku,
  saasVarsayilan,
  saasYaz,
} from '../lib/saasDepolama'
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

type Sekme =
  | 'strateji'
  | 'mimari'
  | 'tenant'
  | 'paket'
  | 'sihirbaz'
  | 'veri'
  | 'izleme'

const ORNEK_LOG = [
  { t: '2025-03-27T10:00:00Z', m: 'auth', d: 'tenant demo · oturum açıldı' },
  { t: '2025-03-27T10:02:00Z', m: 'sync', d: 'stok çekme job tamam (demo)' },
]

export function SaasMerkezi() {
  const [s, setS] = useState<SaaSDurum>(() => saasOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')

  useEffect(() => {
    saasYaz(s)
  }, [s])

  const kotaOran = useMemo(() => {
    const k = s.kotlar
    return {
      kullanici: Math.min(100, (3 / Math.max(1, k.maxKullanici)) * 100),
      kayit: Math.min(100, (4.2 / Math.max(1, k.maxKayitBin)) * 100),
    }
  }, [s.kotlar])

  function planDegistir(plan: SaasPlan) {
    setS((d) => ({
      ...d,
      plan,
      kotlar: planaGoreKota(plan),
      modulAcik: planaGoreModuller(plan),
    }))
  }

  function disaAktar() {
    const blob = new Blob([crmDisaAktarJson()], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `crm5-yedek-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function iceAktarDosya(f: File) {
    const text = await f.text()
    let ham: unknown
    try {
      ham = JSON.parse(text)
    } catch {
      alert('Geçersiz JSON.')
      return
    }
    if (
      !window.confirm(
        'Mevcut CRM verisi bu dosyayla değiştirilecek. Devam edilsin mi?',
      )
    ) {
      return
    }
    const r = crmIceAktarJson(ham)
    if (r.ok) window.location.reload()
    else alert(`İçe aktarılamadı: ${r.hata ?? ''}`)
  }

  const tab = (id: Sekme, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setSekme(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        sekme === id
          ? 'bg-[#237078] text-white'
          : 'bg-[#f5f6f8] text-crm-text hover:bg-[#eceef2]'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>SaaS, kurulum ve ölçeklenebilirlik</h1>
        <p className={crmPageDesc}>
          Yatırımcı perspektifinde <strong>çok kiracılı SaaS</strong>, paketler,
          kotalar ve kurulum deneyimi. Bu sürüm <strong>yerel demo</strong>{' '}
          gösterir; üretimde barındırma, veritabanı ve faturalama entegrasyonu
          devreye alınır.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tab('strateji', 'Strateji §14')}
        {tab('mimari', 'Mimari')}
        {tab('tenant', 'Tenant & plan')}
        {tab('paket', 'Modül & kota')}
        {tab('sihirbaz', 'Kurulum sihirbazı')}
        {tab('veri', 'İçe / dışa aktar')}
        {tab('izleme', 'Log & performans')}
      </div>

      {sekme === 'strateji' && (
        <div className={`${crmCard} overflow-hidden`}>
          <div className="border-b border-crm-border bg-[#fafbfc] px-5 py-4">
            <h2 className="text-base font-semibold text-crm-text">
              §14 Kapsam özeti
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className={crmTableHead}>
                <tr>
                  <th className="px-4 py-3 text-left">Madde</th>
                  <th className="px-4 py-3 text-left">Üründe karşılığı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {STRATEJI_SAAS_KAPSAM.map((r) => (
                  <tr key={r.madde} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-2.5 font-medium text-crm-text">
                      {r.madde}
                    </td>
                    <td className="px-4 py-2.5 text-crm-muted">{r.urunKonumu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sekme === 'mimari' && (
        <div className="space-y-4">
          <div className={`${crmCard} border-l-4 border-[#5c67f2] p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Çok kiracılı mimari (özet)
            </h2>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-[#1e293b] p-4 text-[11px] leading-relaxed text-[#e2e8f0]">
{` [ CDN / Edge ]  →  [ Uygulama katmanı ]
        │
        ├─ Tenant A  →  şema veya DB (izolasyon)
        ├─ Tenant B  →  ayrı bağlantı dizesi (dedicated opsiyon)
        └─ Ortak      →  kimlik, faturalama, log hattı`}
            </pre>
            <p className="mt-3 text-sm text-crm-muted">
              <strong>Dedicated DB:</strong> kurumsal müşteride tek kiracı —
              yüksek izolasyon. <strong>Yedekleme:</strong> otomatik anlık
              görüntü + bölgesel çoğaltma (politika SLA ile).
            </p>
          </div>
        </div>
      )}

      {sekme === 'tenant' && (
        <div className={`${crmCard} space-y-4 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">
            Tenant ve abonelik
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={crmLabel}>Tenant ID</label>
              <input className={crmInput} readOnly value={s.tenantId} />
            </div>
            <div>
              <label className={crmLabel}>Şirket / tenant adı</label>
              <input
                className={crmInput}
                value={s.tenantAd}
                onChange={(e) =>
                  setS((d) => ({ ...d, tenantAd: e.target.value }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Alt domain (marka)</label>
              <input
                className={crmInput}
                value={s.altDomain}
                onChange={(e) =>
                  setS((d) => ({ ...d, altDomain: e.target.value }))
                }
                placeholder="ornek"
              />
              <p className="mt-1 text-xs text-crm-muted">
                Üretimde:{' '}
                <strong>
                  {s.altDomain || 'tenant'}.app.sizin-domain.com
                </strong>
              </p>
            </div>
            <div>
              <label className={crmLabel}>Deneme bitişi (ISO)</label>
              <input
                className={crmInput}
                type="datetime-local"
                value={
                  s.denemeBitis
                    ? s.denemeBitis.slice(0, 16)
                    : ''
                }
                onChange={(e) =>
                  setS((d) => ({
                    ...d,
                    denemeBitis: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  }))
                }
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.dedicatedVeritabani}
                onChange={(e) =>
                  setS((d) => ({
                    ...d,
                    dedicatedVeritabani: e.target.checked,
                  }))
                }
              />
              Dedicated veritabanı (kurumsal teklif)
            </label>
            <div>
              <label className={crmLabel}>Tenant izolasyonu</label>
              <select
                className={crmInput}
                value={s.tenantIzolasyonu}
                onChange={(e) =>
                  setS((d) => ({
                    ...d,
                    tenantIzolasyonu: e.target.value as SaaSDurum['tenantIzolasyonu'],
                  }))
                }
              >
                <option value="paylasimli">Paylaşımlı şema</option>
              <option value="semDedicated">Şema başına kiracı</option>
              <option value="dedicated">Dedicated cluster</option>
              </select>
            </div>
          </div>
          <div>
            <label className={crmLabel}>Abonelik notu (CRM içi)</label>
            <textarea
              className={`${crmInput} min-h-[72px]`}
              value={s.abonelikNotu}
              onChange={(e) =>
                setS((d) => ({ ...d, abonelikNotu: e.target.value }))
              }
              placeholder="Örn. Stripe abonelik id — üretimde"
            />
          </div>
          <div>
            <label className={crmLabel}>Plan</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {(['ucretsiz', 'profesyonel', 'kurumsal'] as SaasPlan[]).map(
                (p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => planDegistir(p)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${
                      s.plan === p
                        ? 'bg-[#237078] text-white'
                        : 'border border-crm-border bg-white text-crm-text hover:bg-[#fafbfc]'
                    }`}
                  >
                    {SAAS_PLAN_LABEL[p]}
                  </button>
                ),
              )}
            </div>
            <p className="mt-2 text-xs text-crm-muted">
              Ücretsiz: temel modüller ve düşük kota. Profesyonel: seçili premium
              modüller. Kurumsal: tüm modüller + dedicated seçenekleri.
            </p>
          </div>
        </div>
      )}

      {sekme === 'paket' && (
        <div className="space-y-6">
          <div className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Kullanım kotaları (örnek doluluk)
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs text-crm-muted">Kullanıcı</p>
                <p className="text-lg font-semibold tabular-nums">
                  ~3 / {s.kotlar.maxKullanici}
                </p>
                <div className="mt-1 h-2 rounded-full bg-[#e6e9ef]">
                  <div
                    className="h-2 rounded-full bg-[#237078]"
                    style={{ width: `${kotaOran.kullanici}%` }}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted">Kayıt (bin)</p>
                <p className="text-lg font-semibold tabular-nums">
                  ~4.2 / {s.kotlar.maxKayitBin}
                </p>
                <div className="mt-1 h-2 rounded-full bg-[#e6e9ef]">
                  <div
                    className="h-2 rounded-full bg-[#237078]"
                    style={{ width: `${kotaOran.kayit}%` }}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted">Depolama (MB)</p>
                <p className="text-lg font-semibold tabular-nums">
                  ~12 / {s.kotlar.maxDepolamaMb}
                </p>
              </div>
            </div>
          </div>
          <div className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Paket modülleri (premium)
            </h2>
            <div className="mt-4 space-y-2">
              {PAKET_MODUL_LISTESI.map((m) => (
                <label
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-crm-border px-3 py-2 text-sm"
                >
                  <span>
                    {m.label}
                    {m.premium && (
                      <span className="ml-2 text-[10px] font-semibold uppercase text-[#5c67f2]">
                        Premium
                      </span>
                    )}
                  </span>
                  <input
                    type="checkbox"
                    checked={s.modulAcik[m.id] ?? false}
                    onChange={(e) =>
                      setS((d) => ({
                        ...d,
                        modulAcik: {
                          ...d.modulAcik,
                          [m.id]: e.target.checked,
                        },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {sekme === 'sihirbaz' && (
        <div className={`${crmCard} space-y-6 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">
            İlk kurulum sihirbazı
          </h2>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4, 5].map((adim) => (
              <button
                key={adim}
                type="button"
                onClick={() => setS((d) => ({ ...d, sihirbazAdim: adim }))}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  s.sihirbazAdim === adim
                    ? 'bg-[#237078] text-white'
                    : 'bg-[#f0f2f5] text-crm-muted'
                }`}
              >
                {adim + 1}
              </button>
            ))}
          </div>
          {s.sihirbazAdim === 0 && (
            <p className="text-sm text-crm-muted">
              Hoş geldiniz. Tenant adı ve plan üstteki “Tenant” sekmesinde.
              Sonraki adımlarda tema, logo ve bağlantılar.
            </p>
          )}
          {s.sihirbazAdim === 1 && (
            <div>
              <label className={crmLabel}>Tema</label>
              <select
                className={crmInput}
                value={s.tema}
                onChange={(e) =>
                  setS((d) => ({
                    ...d,
                    tema: e.target.value as SaasTema,
                  }))
                }
              >
                {(Object.keys(SAAS_TEMA_LABEL) as SaasTema[]).map((t) => (
                  <option key={t} value={t}>
                    {SAAS_TEMA_LABEL[t]}
                  </option>
                ))}
              </select>
            </div>
          )}
          {s.sihirbazAdim === 2 && (
            <div>
              <label className={crmLabel}>Logo (PNG, küçük dosya)</label>
              <input
                type="file"
                accept="image/*"
                className={crmInput}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  const r = new FileReader()
                  r.onload = () =>
                    setS((d) => ({
                      ...d,
                      logoDataUrl: typeof r.result === 'string' ? r.result : null,
                    }))
                  r.readAsDataURL(f)
                }}
              />
              {s.logoDataUrl && (
                <img
                  src={s.logoDataUrl}
                  alt="Logo"
                  className="mt-2 h-12 object-contain"
                />
              )}
            </div>
          )}
          {s.sihirbazAdim === 3 && (
            <p className="text-sm text-crm-muted">
              <strong>Belge formatı:</strong>{' '}
              <Link className="text-[#237078] hover:underline" to="/finans">
                Finans
              </Link>{' '}
              ve teklif/satış belge önekleri sistemde.
            </p>
          )}
          {s.sihirbazAdim === 4 && (
            <p className="text-sm text-crm-muted">
              <strong>Fiyat tipleri:</strong>{' '}
              <Link className="text-[#237078] hover:underline" to="/urunler">
                Stok &amp; ürün
              </Link>{' '}
              ekranından tanımlanır.
            </p>
          )}
          {s.sihirbazAdim === 5 && (
            <p className="text-sm text-crm-muted">
              <strong>WhatsApp:</strong>{' '}
              <Link
                className="text-[#237078] hover:underline"
                to="/ayarlar/bildirim-whatsapp"
              >
                WhatsApp merkezi
              </Link>{' '}
              kurulum ve şablonlar.
            </p>
          )}
          <button
            type="button"
            className={crmPrimaryBtn}
            onClick={() =>
              setS((d) => ({ ...d, sihirbazTamam: true, sihirbazAdim: 5 }))
            }
          >
            Sihirbazı tamamla
          </button>
          {s.sihirbazTamam && (
            <p className="text-sm font-medium text-[#2e7d52]">
              Kurulum tamamlandı (demo).
            </p>
          )}
        </div>
      )}

      {sekme === 'veri' && (
        <div className={`${crmCard} space-y-4 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">
            Veri dışa / içe aktarma merkezi
          </h2>
          <p className="text-sm text-crm-muted">
            Tüm CRM verisi tek JSON dosyasında (normalize). Üretimde tenant
            bazlı şifreli yedek ve zamanlanmış export.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={crmPrimaryBtn} onClick={disaAktar}>
              Tam yedeği indir (JSON)
            </button>
            <label className={`${crmGhostBtn} cursor-pointer`}>
              Yedek yükle
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) iceAktarDosya(f)
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <p className="text-xs text-crm-muted">
            <strong>Yedekleme durumu (demo):</strong> son yedek = manuel indirme;
            bulutta otomatik yedek üretim ortamında etkinleştirilir.
          </p>
        </div>
      )}

      {sekme === 'izleme' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={crmTableWrap}>
            <div className={`${crmTableHead} px-4 py-2 text-sm font-semibold`}>
              Tenant bazlı log (örnek)
            </div>
            <table className="w-full text-xs">
              <tbody>
                {ORNEK_LOG.map((l, i) => (
                  <tr key={i} className="border-b border-crm-border">
                    <td className="px-4 py-2 text-crm-muted">{l.t}</td>
                    <td className="px-4 py-2">{l.m}</td>
                    <td className="px-4 py-2 text-crm-muted">{l.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`${crmCard} p-5`}>
            <h3 className="text-sm font-semibold text-crm-text">
              Performans (örnek)
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-crm-muted">
              <li>API p95 gecikme: 120 ms (demo)</li>
              <li>İş kuyruğu derinliği: 0</li>
              <li>Hata oranı (24s): %0.01</li>
            </ul>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Link to="/ayarlar/kurumsal" className={crmGhostBtn}>
          Kurumsal yönetim
        </Link>
        <Link to="/" className={crmGhostBtn}>
          Ana Sayfa
        </Link>
        <button
          type="button"
          className={crmGhostBtn}
          onClick={() => {
            saasYaz(saasVarsayilan())
            setS(saasVarsayilan())
          }}
        >
          SaaS ayarlarını sıfırla (demo)
        </button>
      </div>
    </div>
  )
}
