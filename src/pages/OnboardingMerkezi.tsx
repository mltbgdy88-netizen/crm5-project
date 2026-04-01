import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  onboardingLogEkle,
  onboardingLogOku,
  onboardingOku,
  onboardingVarsayilan,
  onboardingYaz,
} from '../lib/onboardingDepolama'
import { orgYonetimOku } from '../lib/orgYonetimiDepolama'
import { saasOku } from '../lib/saasDepolama'
import {
  ONBOARDING_PAYDASLAR,
  ONBOARDING_SSS,
  ONBOARDING_ZAMAN_FAZLARI,
} from '../lib/onboardingUiVeri'
import {
  ONBOARDING_ROL_LABEL,
  STRATEJI_O17_KAPSAM,
  type OnboardingDurum,
  type OnboardingRol,
} from '../lib/onboardingTipleri'
import { tarihFormatla } from '../lib/format'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'

type Sekme =
  | 'genel'
  | 'zaman'
  | 'roller'
  | 'katki'
  | 'checklist'
  | 'kaynaklar'

const sekmeBtn = (aktif: boolean) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    aktif
      ? 'bg-[#237078] text-white shadow-sm'
      : 'bg-[#f5f6f8] text-crm-text hover:bg-[#eceef2]'
  }`

export function OnboardingMerkezi() {
  const { customers, urunler, teklifler, satislar, tahsilatlar } = useCrm()
  const [d, setD] = useState<OnboardingDurum>(() => onboardingOku())
  const [sekme, setSekme] = useState<Sekme>('genel')
  const [loglar, setLoglar] = useState(() => onboardingLogOku())

  useEffect(() => {
    onboardingYaz(d)
  }, [d])

  const tamamlanan = useMemo(
    () => d.ilkBesAdim.filter((a) => a.tamam).length,
    [d.ilkBesAdim],
  )
  const ilerlemeYuzde = Math.round((tamamlanan / 5) * 100)

  const rolIcerikleri = useMemo(
    () => d.rolEgitimleri.filter((e) => e.rol === d.aktifRol),
    [d.rolEgitimleri, d.aktifRol],
  )

  useEffect(() => {
    const saas = saasOku()
    const org = orgYonetimOku()
    const otomatikTamam: Record<string, boolean> = {
      'o-1': !!saas.logoDataUrl || saas.tenantAd.trim().toLowerCase() !== 'demo şirket',
      'o-2': customers.length > 0 && urunler.length > 0,
      'o-3': teklifler.length > 0 || satislar.length > 0,
      'o-4': tahsilatlar.length > 0,
      'o-5': (org.kullanicilar?.length ?? 0) > 1,
    }
    setD((prev) => {
      const next = prev.ilkBesAdim.map((a) => ({
        ...a,
        tamam: otomatikTamam[a.id] ?? a.tamam,
      }))
      const degisti = next.some((a, i) => a.tamam !== prev.ilkBesAdim[i]?.tamam)
      return degisti ? { ...prev, ilkBesAdim: next } : prev
    })
  }, [
    customers.length,
    urunler.length,
    teklifler.length,
    satislar.length,
    tahsilatlar.length,
  ])

  function ornekVeriAktifEt() {
    setD((x) => ({ ...x, ornekVeriSetiHazir: true }))
    onboardingLogEkle('ornek_veri', 'Örnek veri seti hazır olarak işaretlendi.')
    setLoglar(onboardingLogOku())
  }

  function adimLink(id: string) {
    if (id === 'o-1') return '/ayarlar/saas-kurulum'
    if (id === 'o-2') return '/musteriler'
    if (id === 'o-3') return '/teklifler'
    if (id === 'o-4') return '/finans'
    return '/ayarlar/kurumsal'
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-crm-border bg-gradient-to-br from-[#f0fdfa] via-crm-surface to-crm-sidebar/40 px-6 py-8 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#237078]">
              Başlangıç ve adoption
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-crm-text sm:text-3xl">
              Onboarding
            </h1>
            <p className={`${crmPageDesc} mt-2 max-w-2xl`}>
              İlk günlerden canlıya geçişe kadar kontrol listeleri, rol eğitimleri ve
              kaynakları tek yerden yönetin. İlerlemeniz tarayıcıda saklanır.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-crm-text shadow-sm ring-1 ring-crm-border/80">
                Aktif rol: {ONBOARDING_ROL_LABEL[d.aktifRol]}
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-crm-text shadow-sm ring-1 ring-crm-border/80">
                Ürün içi yönlendirme: {d.urunIciYonlendirmeAcik ? 'Açık' : 'Kapalı'}
              </span>
            </div>
          </div>
          <aside
            className="w-full shrink-0 rounded-xl border border-crm-border/80 bg-white/90 p-4 shadow-sm lg:max-w-xs"
            aria-label="İlerleme özeti"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">
              İlk 5 adım
            </p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-3xl font-bold tabular-nums text-[#237078]">
                {ilerlemeYuzde}%
              </span>
              <span className="pb-1 text-sm text-crm-muted">
                {tamamlanan}/5 tamamlandı
              </span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-crm-canvas"
              role="progressbar"
              aria-valuenow={ilerlemeYuzde}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#237078] transition-all duration-500"
                style={{ width: `${ilerlemeYuzde}%` }}
              />
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-crm-border/60 pt-4">
              <Link to="/ayarlar/saas-kurulum" className={crmPrimaryBtn + ' text-center text-sm'}>
                SaaS kurulum sihirbazı
              </Link>
              <Link to="/" className={crmGhostBtn + ' text-center text-sm'}>
                Ana Sayfaya dön
              </Link>
            </div>
          </aside>
        </div>

        <nav
          className="mt-8 flex flex-wrap gap-2 border-t border-crm-border/50 pt-6"
          aria-label="Onboarding bölümleri"
        >
          {(
            [
              ['genel', 'Genel bakış'],
              ['zaman', 'İlk gün · hafta · 30 gün'],
              ['roller', 'Rol ve sorumluluklar'],
              ['katki', 'Yönetici · İK · Buddy'],
              ['checklist', 'Görevler ve checklist'],
              ['kaynaklar', 'Kaynaklar ve SSS'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSekme(id)}
              className={sekmeBtn(sekme === id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_minmax(260px,320px)] lg:items-start">
        <div className="min-w-0 space-y-8">
          {sekme === 'genel' && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-crm-text">Strateji özeti</h2>
              <p className="text-sm text-crm-muted">
                Strateji kapsamındaki maddelerin ürün içi karşılıkları; detay için diğer
                sekmelere geçin.
              </p>
              <div className={crmTableWrap}>
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className={crmTableHead}>
                      <th className="px-4 py-3 text-left font-semibold">Madde</th>
                      <th className="px-4 py-3 text-left font-semibold">Üründe konum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-crm-border">
                    {STRATEJI_O17_KAPSAM.map((s, i) => (
                      <tr key={i} className="bg-crm-surface">
                        <td className="px-4 py-3 text-crm-text">{s.madde}</td>
                        <td className="px-4 py-3 text-crm-muted">{s.urunKonumu}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {sekme === 'zaman' && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-crm-text">Zaman çizgisi</h2>
              <p className="text-sm text-crm-muted">
                Şablon fazlar; takvim ve sorumlu atamaları üretimde iş akışına bağlanır.
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {ONBOARDING_ZAMAN_FAZLARI.map((f) => (
                  <article
                    key={f.id}
                    className={`${crmCard} flex flex-col border-crm-border/90 p-5`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#237078]">
                      {f.sure}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-crm-text">{f.baslik}</h3>
                    <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-crm-muted">
                      {f.odak.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                    <p className="mt-4 border-t border-crm-border/60 pt-3 text-xs font-medium text-crm-text">
                      Çıktı: {f.cikti}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {sekme === 'roller' && (
            <section className={`${crmCard} space-y-4 p-5`}>
              <h2 className="text-lg font-semibold text-crm-text">Rol seçimi ve eğitim içerikleri</h2>
              <label className={crmLabel} htmlFor="onb-rol">
                Aktif onboarding rolü
              </label>
              <select
                id="onb-rol"
                className={crmInput}
                value={d.aktifRol}
                onChange={(e) =>
                  setD((x) => ({ ...x, aktifRol: e.target.value as OnboardingRol }))
                }
              >
                {(Object.keys(ONBOARDING_ROL_LABEL) as OnboardingRol[]).map((r) => (
                  <option key={r} value={r}>
                    {ONBOARDING_ROL_LABEL[r]}
                  </option>
                ))}
              </select>
              <p className="text-sm text-crm-muted">
                {ONBOARDING_ROL_LABEL[d.aktifRol]} için {rolIcerikleri.length} kayıt
              </p>
              <button
                type="button"
                className={crmGhostBtn}
                onClick={() => {
                  onboardingLogEkle('aktif_rol', `Aktif onboarding rolü: ${d.aktifRol}`)
                  setLoglar(onboardingLogOku())
                }}
              >
                Rol değişikliğini logla
              </button>
              <div className={crmTableWrap}>
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className={crmTableHead}>
                      <th className="px-4 py-3 text-left font-semibold">Başlık</th>
                      <th className="px-4 py-3 text-left font-semibold">Tip</th>
                      <th className="px-4 py-3 text-left font-semibold">Bağlantı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-crm-border">
                    {rolIcerikleri.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-sm text-crm-muted"
                        >
                          Bu rol için henüz içerik yok.
                        </td>
                      </tr>
                    ) : (
                      rolIcerikleri.map((e) => (
                        <tr key={e.id} className="bg-crm-surface">
                          <td className="px-4 py-3 text-crm-text">{e.baslik}</td>
                          <td className="px-4 py-3 text-crm-muted">{e.tip}</td>
                          <td className="px-4 py-3">
                            <a
                              href={e.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#237078] hover:underline"
                            >
                              Aç
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {sekme === 'katki' && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-crm-text">
                Yönetici, İK ve Buddy katkıları
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                {ONBOARDING_PAYDASLAR.map((p) => (
                  <article key={p.rol} className={`${crmCard} p-5`}>
                    <h3 className="text-base font-semibold text-crm-text">{p.rol}</h3>
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-crm-muted">
                      {p.sorumluluk.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs text-crm-text/90">{p.araclar}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {sekme === 'checklist' && (
            <div className="space-y-6">
              <section className={`${crmCard} p-5`}>
                <h2 className="text-lg font-semibold text-crm-text">İlk 5 adım</h2>
                <p className="mt-1 text-sm text-crm-muted">
                  Veri ve kurulum durumuna göre adımlar otomatik işaretlenebilir; yine de
                  manuel onayınızı ekleyebilirsiniz.
                </p>
                <ul className="mt-4 space-y-2">
                  {d.ilkBesAdim.map((a) => (
                    <li
                      key={a.id}
                      className="rounded-xl border border-crm-border/80 bg-crm-surface/50 px-4 py-3"
                    >
                      <label className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={a.tamam}
                          onChange={(e) =>
                            setD((x) => ({
                              ...x,
                              ilkBesAdim: x.ilkBesAdim.map((k) =>
                                k.id === a.id ? { ...k, tamam: e.target.checked } : k,
                              ),
                            }))
                          }
                        />
                        <span>
                          <strong className="text-crm-text">{a.baslik}</strong>
                          <br />
                          <span className="text-sm text-crm-muted">{a.aciklama}</span>
                          <br />
                          <Link
                            to={adimLink(a.id)}
                            className="mt-1 inline-block text-xs text-[#237078] hover:underline"
                          >
                            İlgili sayfaya git →
                          </Link>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`${crmPrimaryBtn} mt-4`}
                  onClick={() => {
                    onboardingLogEkle(
                      'ilk5',
                      `Checklist güncellendi (${tamamlanan}/5).`,
                    )
                    setLoglar(onboardingLogOku())
                  }}
                >
                  İlerlemeyi kayda geçir
                </button>
              </section>
              <section className={`${crmCard} p-5`}>
                <h2 className="text-lg font-semibold text-crm-text">
                  Müşteri / proje onboarding akışı
                </h2>
                <textarea
                  className={`${crmInput} mt-3 min-h-[100px] resize-y`}
                  value={d.musteriOnboardingAkisi}
                  onChange={(e) =>
                    setD((x) => ({ ...x, musteriOnboardingAkisi: e.target.value }))
                  }
                  placeholder="Kickoff, veri toplama, eğitim, go-live…"
                />
              </section>
            </div>
          )}

          {sekme === 'kaynaklar' && (
            <div className="space-y-6">
              <div className="grid gap-4 lg:grid-cols-2">
                <section className={`${crmCard} p-5`}>
                  <h2 className="text-base font-semibold text-crm-text">Ürün içi rehberlik</h2>
                  <label className="mt-4 flex items-center gap-2 text-sm text-crm-text">
                    <input
                      type="checkbox"
                      checked={d.hizliBaslangicSihirbaziAcik}
                      onChange={(e) =>
                        setD((x) => ({
                          ...x,
                          hizliBaslangicSihirbaziAcik: e.target.checked,
                        }))
                      }
                    />
                    Hızlı başlangıç sihirbazı
                  </label>
                  <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
                    <input
                      type="checkbox"
                      checked={d.urunIciYonlendirmeAcik}
                      onChange={(e) =>
                        setD((x) => ({ ...x, urunIciYonlendirmeAcik: e.target.checked }))
                      }
                    />
                    Ürün içi yönlendirme (ana sayfa önerileri)
                  </label>
                  <label className="mt-3 flex items-center gap-2 text-sm text-crm-text">
                    <input
                      type="checkbox"
                      checked={d.tooltipAcik}
                      onChange={(e) =>
                        setD((x) => ({ ...x, tooltipAcik: e.target.checked }))
                      }
                    />
                    Yardım paneli ipuçları
                  </label>
                </section>
                <section className={`${crmCard} p-5`}>
                  <h2 className="text-base font-semibold text-crm-text">Demo ve örnek veri</h2>
                  <p className="mt-1 text-sm text-crm-muted">
                    Durum: {d.ornekVeriSetiHazir ? 'Hazır' : 'Hazır değil'}
                  </p>
                  <button
                    type="button"
                    className={`${crmGhostBtn} mt-3`}
                    onClick={ornekVeriAktifEt}
                  >
                    Örnek veri setini hazır işaretle
                  </button>
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-crm-text">
                    {d.demoSenaryolari.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </section>
              </div>
              <section className={`${crmCard} p-5`}>
                <h2 className="text-base font-semibold text-crm-text">Dış bağlantılar</h2>
                <label className={`${crmLabel} mt-3`} htmlFor="kilavuz">
                  Kurulum kılavuzu
                </label>
                <input
                  id="kilavuz"
                  className={crmInput}
                  value={d.kurulumKilavuzuLinki}
                  onChange={(e) =>
                    setD((x) => ({ ...x, kurulumKilavuzuLinki: e.target.value }))
                  }
                />
                <label className={`${crmLabel} mt-3`} htmlFor="yardim">
                  Yardım merkezi
                </label>
                <input
                  id="yardim"
                  className={crmInput}
                  value={d.yardimMerkeziLinki}
                  onChange={(e) =>
                    setD((x) => ({ ...x, yardimMerkeziLinki: e.target.value }))
                  }
                />
                <label className={`${crmLabel} mt-3`} htmlFor="video">
                  Eğitim videoları
                </label>
                <input
                  id="video"
                  className={crmInput}
                  value={d.egitimVideolariLinki}
                  onChange={(e) =>
                    setD((x) => ({ ...x, egitimVideolariLinki: e.target.value }))
                  }
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={d.kurulumKilavuzuLinki}
                    target="_blank"
                    rel="noreferrer"
                    className={crmGhostBtn}
                  >
                    Kılavuzu aç
                  </a>
                  <a
                    href={d.yardimMerkeziLinki}
                    target="_blank"
                    rel="noreferrer"
                    className={crmGhostBtn}
                  >
                    Yardım merkezi
                  </a>
                </div>
              </section>
              <section className={`${crmCard} p-5`}>
                <h2 className="text-base font-semibold text-crm-text">Sık sorulan sorular</h2>
                <dl className="mt-4 space-y-4">
                  {ONBOARDING_SSS.map((item, i) => (
                    <div key={i} className="border-b border-crm-border/60 pb-4 last:border-0">
                      <dt className="font-medium text-crm-text">{item.soru}</dt>
                      <dd className="mt-1 text-sm text-crm-muted">{item.cevap}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6" aria-label="Yan özet">
          <div className={`${crmCard} p-4`}>
            <h3 className="text-sm font-semibold text-crm-text">Hızlı işlemler</h3>
            <div className="mt-3 flex flex-col gap-2">
              <Link to="/ayarlar/kurumsal" className={crmGhostBtn + ' justify-center text-sm'}>
                Kurumsal yönetim
              </Link>
              <Link to="/ayarlar/entegrasyon" className={crmGhostBtn + ' justify-center text-sm'}>
                Entegrasyon
              </Link>
              <Link
                to="/ayarlar/bildirim-whatsapp"
                className={crmGhostBtn + ' justify-center text-sm'}
              >
                WhatsApp merkezi
              </Link>
            </div>
          </div>
          <div className={`${crmCard} p-4`}>
            <h3 className="text-sm font-semibold text-crm-text">Son kayıtlar</h3>
            <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto text-xs">
              {loglar.length === 0 ? (
                <li className="text-crm-muted">Henüz log yok.</li>
              ) : (
                loglar.slice(0, 8).map((l, i) => (
                  <li key={i} className="border-b border-crm-border/50 pb-2">
                    <span className="font-mono text-crm-muted">{tarihFormatla(l.t)}</span>
                    <br />
                    <span className="font-medium text-crm-text">{l.olay}</span>{' '}
                    <span className="text-crm-muted">{l.detay}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className="rounded-xl border border-dashed border-crm-border bg-crm-sidebar/20 p-4 text-sm text-crm-muted">
            <strong className="text-crm-text">Not:</strong> Bu ekran demo verisiyle çalışır;
            atamalar ve SLA üretim ortamında iş listesi veya ticket sistemi ile entegre edilir.
          </div>
        </aside>
      </div>

      <footer className="flex flex-wrap gap-2 border-t border-crm-border pt-6">
        <button
          type="button"
          className={crmGhostBtn}
          onClick={() => {
            const v = onboardingVarsayilan()
            setD(v)
            onboardingYaz(v)
            onboardingLogEkle('sifirlama', 'Onboarding varsayılanlara döndürüldü.')
            setLoglar(onboardingLogOku())
          }}
        >
          Ayarları sıfırla
        </button>
      </footer>
    </div>
  )
}
