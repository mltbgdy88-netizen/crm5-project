import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { STRATEJI_KV15_KAPSAM, type KvkkDurum } from '../lib/kvkkTipleri'
import {
  KVKK_GUNCELLENDI,
  kvkkMiniLogEkle,
  kvkkMiniLogOku,
  kvkkMiniLogTemizle,
  kvkkOku,
  kvkkOrnekRizaEkle,
  kvkkVarsayilan,
  kvkkYaz,
} from '../lib/kvkkDepolama'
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
  | 'politika'
  | 'aktarim'
  | 'riza'
  | 'denetim'
  | 'teknik'

const ORNEK_AUDIT = [
  {
    t: '2025-03-27T09:15:00Z',
    kullanici: 'yonetici@demo',
    islem: 'Müşteri güncelleme',
    sonuc: 'Başarılı',
  },
  {
    t: '2025-03-27T09:42:00Z',
    kullanici: 'satis@demo',
    islem: 'Teklif PDF dışa aktarma',
    sonuc: 'Denetim kaydına düştü',
  },
]

const ORNEK_KULLANICI_GECMIS = [
  { t: '2025-03-27T08:00:00Z', u: 'yonetici@demo', a: 'Oturum açma' },
  { t: '2025-03-27T08:05:00Z', u: 'yonetici@demo', a: 'Finans ekranı görüntüleme' },
]

export function KvkkGuvenMerkezi() {
  const [d, setD] = useState<KvkkDurum>(() => kvkkOku())
  const [sekme, setSekme] = useState<Sekme>('strateji')
  const [miniLog, setMiniLog] = useState(() => kvkkMiniLogOku())

  useEffect(() => {
    kvkkYaz(d)
  }, [d])

  useEffect(() => {
    function yenile() {
      setMiniLog(kvkkMiniLogOku())
    }
    window.addEventListener(KVKK_GUNCELLENDI, yenile)
    return () => window.removeEventListener(KVKK_GUNCELLENDI, yenile)
  }, [])

  const kotaOzeti = useMemo(
    () => ({
      riza: d.rizaKayitlari.filter((r) => r.durum === 'aktif').length,
      maske: d.maskelemeEtkin ? 'Açık' : 'Kapalı',
    }),
    [d],
  )

  function denetimKaydi() {
    kvkkMiniLogEkle('kvkk_politika', 'KVKK ayarları kullanıcı tarafından güncellendi (demo).')
    setMiniLog(kvkkMiniLogOku())
  }

  function rizaEkle() {
    setD((x) => ({
      ...x,
      rizaKayitlari: [kvkkOrnekRizaEkle(), ...x.rizaKayitlari],
    }))
    kvkkMiniLogEkle('acik_riza', 'Örnek açık rıza satırı eklendi.')
    setMiniLog(kvkkMiniLogOku())
  }

  function sifirla() {
    if (!window.confirm('KVKK taslakları varsayılana dönsün mü? Mini log da silinir.')) {
      return
    }
    const v = kvkkVarsayilan()
    setD(v)
    kvkkYaz(v)
    kvkkMiniLogTemizle()
    setMiniLog([])
  }

  const tab = (id: Sekme, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setSekme(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        sekme === id
          ? 'bg-[#1e3a5f] text-white'
          : 'bg-[#f5f6f8] text-crm-text hover:bg-[#eceef2]'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>KVKK &amp; kurumsal güven</h1>
        <p className={crmPageDesc}>
          Sunum katmanı: politikalar, rıza, denetim ve teknik kontroller. Üretimde
          immutable log, DPO iş akışı ve hukuk onayı ile tamamlanır.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tab('strateji', 'Strateji tablosu')}
          {tab('politika', 'Saklama & silme')}
          {tab('aktarim', 'Aktarım & yurt dışı')}
          {tab('riza', 'Açık rıza')}
          {tab('denetim', 'Log & audit')}
          {tab('teknik', 'Maskeleme & API')}
        </div>
      </div>

      {sekme === 'strateji' && (
        <div className={`${crmCard} overflow-hidden`}>
          <div className="border-b border-crm-border px-5 py-4">
            <h2 className="text-base font-semibold text-crm-text">
              §15 Yatırımcı özeti — madde eşlemesi
            </h2>
            <p className="mt-1 text-sm text-crm-muted">
              Her satır ürün vizyonunda karşılık bulur; demo yerelde metin ve bayraklar.
            </p>
          </div>
          <div className={crmTableWrap}>
            <table className="min-w-full text-sm">
              <thead>
                <tr className={crmTableHead}>
                  <th className="px-4 py-3 text-left font-semibold">Madde</th>
                  <th className="px-4 py-3 text-left font-semibold">Üründe konum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {STRATEJI_KV15_KAPSAM.map((row, i) => (
                  <tr key={i} className="bg-white">
                    <td className="px-4 py-3 text-crm-text">{row.madde}</td>
                    <td className="px-4 py-3 text-crm-muted">{row.urunKonumu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sekme === 'politika' && (
        <div className="space-y-4">
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">Veri saklama</h2>
            <p className="mt-1 text-sm text-crm-muted">
              Yasal dayanak ve saklama süresi üst yönetim / hukuk ile onaylanır.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={crmLabel} htmlFor="sk-yil">
                  Varsayılan saklama süresi (yıl)
                </label>
                <input
                  id="sk-yil"
                  type="number"
                  min={0}
                  className={crmInput}
                  value={d.saklamaSuresiYil}
                  onChange={(e) =>
                    setD((x) => ({
                      ...x,
                      saklamaSuresiYil: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                />
              </div>
            </div>
            <label className={`${crmLabel} mt-4 block`} htmlFor="sk-ozet">
              Saklama politikası özeti
            </label>
            <textarea
              id="sk-ozet"
              className={`${crmInput} min-h-[100px] resize-y`}
              value={d.veriSaklamaOzeti}
              onChange={(e) => setD((x) => ({ ...x, veriSaklamaOzeti: e.target.value }))}
            />
          </div>
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">Veri silme</h2>
            <label className={`${crmLabel} mt-2 block`} htmlFor="sil-pol">
              Silme / anonimleştirme politikası
            </label>
            <textarea
              id="sil-pol"
              className={`${crmInput} min-h-[120px] resize-y`}
              value={d.veriSilmePolitikasi}
              onChange={(e) =>
                setD((x) => ({ ...x, veriSilmePolitikasi: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={crmPrimaryBtn} onClick={denetimKaydi}>
              Denetim günlüğüne kaydet
            </button>
          </div>
        </div>
      )}

      {sekme === 'aktarim' && (
        <div className="space-y-4">
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">Veri aktarım yönetimi</h2>
            <label className={`${crmLabel} mt-2 block`} htmlFor="akt-metin">
              Aktarım kuralları
            </label>
            <textarea
              id="akt-metin"
              className={`${crmInput} min-h-[100px] resize-y`}
              value={d.veriAktarimYonetimi}
              onChange={(e) =>
                setD((x) => ({ ...x, veriAktarimYonetimi: e.target.value }))
              }
            />
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-crm-text">
              <input
                type="checkbox"
                checked={d.aktarimIcinAcikRizaZorunlu}
                onChange={(e) =>
                  setD((x) => ({ ...x, aktarimIcinAcikRizaZorunlu: e.target.checked }))
                }
              />
              Aktarım için açık rıza zorunlu
            </label>
          </div>
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">
              Yurt dışı veri aktarımı planı
            </h2>
            <label className={`${crmLabel} mt-2 block`} htmlFor="yurt">
              KVKK m.9 ve idari / teknik önlemler
            </label>
            <textarea
              id="yurt"
              className={`${crmInput} min-h-[120px] resize-y`}
              value={d.yurtDisiAktarimPlani}
              onChange={(e) =>
                setD((x) => ({ ...x, yurtDisiAktarimPlani: e.target.value }))
              }
            />
          </div>
        </div>
      )}

      {sekme === 'riza' && (
        <div className="space-y-4">
          <div className={`${crmCard} flex flex-wrap items-center justify-between gap-2`}>
            <div>
              <h2 className="text-base font-semibold text-crm-text">Açık rıza kayıtları</h2>
              <p className="text-sm text-crm-muted">
                Aktif rıza sayısı: {kotaOzeti.riza} (demo liste)
              </p>
            </div>
            <button type="button" className={crmGhostBtn} onClick={rizaEkle}>
              Örnek rıza satırı ekle
            </button>
          </div>
          <div className={crmTableWrap}>
            <table className="min-w-full text-sm">
              <thead>
                <tr className={crmTableHead}>
                  <th className="px-4 py-3 text-left font-semibold">Konu</th>
                  <th className="px-4 py-3 text-left font-semibold">Tarih</th>
                  <th className="px-4 py-3 text-left font-semibold">Kanal</th>
                  <th className="px-4 py-3 text-left font-semibold">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {d.rizaKayitlari.map((r) => (
                  <tr key={r.id} className="bg-white">
                    <td className="px-4 py-3 text-crm-text">{r.konu}</td>
                    <td className="px-4 py-3 text-crm-muted">{r.tarih}</td>
                    <td className="px-4 py-3 text-crm-muted">{r.kanal}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-[#237078] hover:underline"
                        onClick={() =>
                          setD((x) => ({
                            ...x,
                            rizaKayitlari: x.rizaKayitlari.map((k) =>
                              k.id === r.id
                                ? {
                                    ...k,
                                    durum: k.durum === 'aktif' ? 'iptal' : 'aktif',
                                  }
                                : k,
                            ),
                          }))
                        }
                      >
                        {r.durum === 'aktif' ? 'İptal et' : 'Aktifleştir'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sekme === 'denetim' && (
        <div className="space-y-4">
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">Audit trail (örnek)</h2>
            <p className="mt-1 text-sm text-crm-muted">
              Üretimde değiştirilemez zaman damgalı kayıtlar; kullanıcı ve kaynak IP ile.
            </p>
            <div className={`${crmTableWrap} mt-3`}>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className={crmTableHead}>
                    <th className="px-4 py-3 text-left font-semibold">Zaman (UTC)</th>
                    <th className="px-4 py-3 text-left font-semibold">Kullanıcı</th>
                    <th className="px-4 py-3 text-left font-semibold">İşlem</th>
                    <th className="px-4 py-3 text-left font-semibold">Sonuç</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-crm-border">
                  {ORNEK_AUDIT.map((row, i) => (
                    <tr key={i} className="bg-white">
                      <td className="px-4 py-3 font-mono text-xs text-crm-muted">{row.t}</td>
                      <td className="px-4 py-3 text-crm-text">{row.kullanici}</td>
                      <td className="px-4 py-3 text-crm-text">{row.islem}</td>
                      <td className="px-4 py-3 text-crm-muted">{row.sonuc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">
              Kullanıcı işlem geçmişi (örnek)
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-crm-muted">
              {ORNEK_KULLANICI_GECMIS.map((row, i) => (
                <li key={i}>
                  <span className="font-mono text-xs">{row.t}</span> — {row.u}: {row.a}
                </li>
              ))}
            </ul>
          </div>
          <div className={crmCard}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-crm-text">Mini sistem logları</h2>
                <p className="text-sm text-crm-muted">
                  Bu tarayıcıda son olaylar ({miniLog.length} kayıt)
                </p>
              </div>
              <button type="button" className={crmGhostBtn} onClick={() => {
                kvkkMiniLogTemizle()
                setMiniLog([])
              }}>
                Logu temizle
              </button>
            </div>
            <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto font-mono text-xs text-crm-text">
              {miniLog.length === 0 ? (
                <li className="text-crm-muted">Henüz yerel denetim kaydı yok.</li>
              ) : (
                miniLog.map((l, i) => (
                  <li key={i} className="border-b border-crm-border/60 pb-2">
                    <span className="text-crm-muted">{l.t}</span>
                    <br />
                    <span className="font-semibold">{l.olay}</span> — {l.detay}
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className={`${crmCard} border-l-4 border-[#237078]`}>
            <h2 className="text-base font-semibold text-crm-text">Yedekleme görünürlüğü</h2>
            <p className="mt-2 text-sm text-crm-muted">{d.yedekGorunurlukNotu}</p>
            <Link to="/ayarlar/saas-kurulum" className="mt-3 inline-block text-sm font-medium text-[#237078] hover:underline">
              SaaS &amp; kurulum — yedek ve içe/dışa aktarma →
            </Link>
          </div>
        </div>
      )}

      {sekme === 'teknik' && (
        <div className="space-y-4">
          <div className={crmCard}>
            <h2 className="text-base font-semibold text-crm-text">Teknik kontroller</h2>
            <ul className="mt-4 space-y-3 text-sm text-crm-text">
              <li className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={d.maskelemeEtkin}
                  onChange={(e) =>
                    setD((x) => ({ ...x, maskelemeEtkin: e.target.checked }))
                  }
                />
                <span>
                  <strong>Maskeleme:</strong> listelerde telefon / e-posta kısmi gizleme (
                  {kotaOzeti.maske})
                </span>
              </li>
              <li className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={d.hassasAlanKontrolu}
                  onChange={(e) =>
                    setD((x) => ({ ...x, hassasAlanKontrolu: e.target.checked }))
                  }
                />
                <span>
                  <strong>Hassas veri alan kontrolü:</strong> TC, IBAN vb. alanlar için uyarı ve
                  maskeleme politikası
                </span>
              </li>
              <li className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={d.disaAktarDenetimKaydi}
                  onChange={(e) =>
                    setD((x) => ({ ...x, disaAktarDenetimKaydi: e.target.checked }))
                  }
                />
                <span>
                  <strong>Veri dışa aktarma denetimi:</strong> CSV/JSON indirmelerinin loglanması
                </span>
              </li>
              <li className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={d.softDeleteIzlenebilir}
                  onChange={(e) =>
                    setD((x) => ({ ...x, softDeleteIzlenebilir: e.target.checked }))
                  }
                />
                <span>
                  <strong>Silinen kayıtların izlenebilirliği:</strong> soft delete + silinme
                  zamanı
                </span>
              </li>
            </ul>
          </div>
          <div className={crmCard}>
            <label className={crmLabel} htmlFor="yetki">
              Yetki bazlı veri erişimi
            </label>
            <textarea
              id="yetki"
              className={`${crmInput} min-h-[72px] resize-y`}
              value={d.yetkiBazliErisimNotu}
              onChange={(e) =>
                setD((x) => ({ ...x, yetkiBazliErisimNotu: e.target.value }))
              }
            />
            <label className={`${crmLabel} mt-4 block`} htmlFor="tenant">
              Tenant bazlı veri ayrımı
            </label>
            <textarea
              id="tenant"
              className={`${crmInput} min-h-[72px] resize-y`}
              value={d.tenantVeriAyrimiNotu}
              onChange={(e) =>
                setD((x) => ({ ...x, tenantVeriAyrimiNotu: e.target.value }))
              }
            />
            <label className={`${crmLabel} mt-4 block`} htmlFor="api">
              Güvenli API erişimi
            </label>
            <textarea
              id="api"
              className={`${crmInput} min-h-[88px] resize-y`}
              value={d.apiGuvenlikOzeti}
              onChange={(e) =>
                setD((x) => ({ ...x, apiGuvenlikOzeti: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={crmGhostBtn} onClick={sifirla}>
              KVKK taslaklarını sıfırla
            </button>
          </div>
        </div>
      )}

      <p className="text-xs text-crm-muted">
        Bu ekran hukuki danışmanlık yerine geçmez; canlı ortamda KVKK metinleri ve süreçler
        uzman onayı ile yayınlanır.
      </p>
    </div>
  )
}
