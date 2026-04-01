import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SirketBilgileriFormu } from '../components/SirketBilgileriFormu'
import {
  ISLEM_IZIN_LISTESI,
  MODUL_LISTESI,
  SISTEM_ROL_LABEL,
  STRATEJI_KURUMSAL_KAPSAM,
  type IslemIzinKodu,
  type ModulKodu,
  type OrgKullanici,
  type OrgYonetimDurumu,
  type SistemRolu,
} from '../lib/orgYonetimiTipleri'
import {
  aktiviteEkle,
  orgYonetimOku,
  orgYonetimYaz,
} from '../lib/orgYonetimiDepolama'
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

const ROLLER = (Object.keys(SISTEM_ROL_LABEL) as SistemRolu[])

type Sekme =
  | 'strateji'
  | 'sirket'
  | 'kullanici'
  | 'roller'
  | 'sube'
  | 'aktivite'
  | 'oturum'

const TUM_SEKMELER: Sekme[] = [
  'strateji',
  'sirket',
  'kullanici',
  'roller',
  'sube',
  'aktivite',
  'oturum',
]

export type KurumsalYonetimProps = {
  baslangicSekme?: Sekme
  /** Verilmezse tüm sekmeler görünür */
  gorunurSekmeler?: Sekme[] | null
}

export function KurumsalYonetim({
  baslangicSekme,
  gorunurSekmeler = null,
}: KurumsalYonetimProps) {
  const gorunur = useMemo(
    () => gorunurSekmeler?.length ? gorunurSekmeler : TUM_SEKMELER,
    [gorunurSekmeler],
  )

  const ilkSekme = useMemo(() => {
    if (baslangicSekme && gorunur.includes(baslangicSekme)) {
      return baslangicSekme
    }
    return gorunur[0] ?? 'strateji'
  }, [baslangicSekme, gorunur])

  const [sekme, setSekme] = useState<Sekme>(ilkSekme)

  useEffect(() => {
    setSekme(ilkSekme)
  }, [ilkSekme])
  const [org, setOrg] = useState<OrgYonetimDurumu>(() => orgYonetimOku())
  const [yeniAd, setYeniAd] = useState('')
  const [yeniEmail, setYeniEmail] = useState('')
  const [yeniRol, setYeniRol] = useState<SistemRolu>('personel')
  const [yeniSube, setYeniSube] = useState('')

  useEffect(() => {
    orgYonetimYaz(org)
  }, [org])

  function log(eylem: string, detay: string) {
    const uid = org.oturum.aktifKullaniciId ?? 'u-admin'
    setOrg((d) => aktiviteEkle(d, uid, eylem, detay))
  }

  function kullaniciEkle(e: React.FormEvent) {
    e.preventDefault()
    const ad = yeniAd.trim()
    if (!ad) return
    const k: OrgKullanici = {
      id: crypto.randomUUID(),
      ad,
      email: yeniEmail.trim() || `${ad.replace(/\s+/g, '.').toLowerCase()}@sirket.local`,
      rol: yeniRol,
      subeId: yeniSube || null,
      aktif: true,
      olusturma: new Date().toISOString(),
    }
    setOrg((d) => ({ ...d, kullanicilar: [...d.kullanicilar, k] }))
    log('kullanici_ekle', ad)
    setYeniAd('')
    setYeniEmail('')
  }

  function modulToggle(kod: ModulKodu, v: boolean) {
    setOrg((d) => ({
      ...d,
      modulGorunur: { ...d.modulGorunur, [kod]: v },
    }))
    log('modul', `${kod}=${v}`)
  }

  function rolModulToggle(rol: SistemRolu, kod: ModulKodu, v: boolean) {
    setOrg((d) => ({
      ...d,
      rolModul: {
        ...d.rolModul,
        [rol]: { ...d.rolModul[rol], [kod]: v },
      },
    }))
  }

  function rolIslemToggle(
    rol: SistemRolu,
    kod: IslemIzinKodu,
    v: boolean,
  ) {
    setOrg((d) => ({
      ...d,
      rolIslem: {
        ...d.rolIslem,
        [rol]: { ...d.rolIslem[rol], [kod]: v },
      },
    }))
  }

  useEffect(() => {
    if (!gorunur.includes(sekme)) setSekme(gorunur[0] ?? 'strateji')
  }, [gorunur, sekme])

  const sekmeBtn = (id: Sekme, label: string) => {
    if (!gorunur.includes(id)) return null
    return (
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
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>
          {gorunurSekmeler?.length ? 'Kullanıcı ve yetki' : 'Kurumsal yönetim'}
        </h1>
        <p className={crmPageDesc}>
          {gorunurSekmeler?.length ? (
            <>
              Kullanıcı listesi, rol ataması ve izin matrisi. Tam kurumsal profil
              için{' '}
              <Link className="text-[#237078] hover:underline" to="/ayarlar/kurumsal">
                Kurumsal yönetim
              </Link>{' '}
              ekranına geçebilirsiniz.
            </>
          ) : (
            <>
              Kuluçka ve yatırım sunumunda <strong>ölçeklenebilir kurumsal</strong>{' '}
              yapı: kullanıcı, rol, şube, modül ve işlem izinleri. Bu sürümde ayarlar
              tarayıcıda saklanır; üretimde merkezi kimlik ve denetim günlüğü ile
              değiştirilir.
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {sekmeBtn('strateji', 'Strateji özeti')}
        {sekmeBtn('sirket', 'Şirket')}
        {sekmeBtn('kullanici', 'Kullanıcılar')}
        {sekmeBtn('roller', 'Rol & izin')}
        {sekmeBtn('sube', 'Şubeler')}
        {sekmeBtn('aktivite', 'Aktivite')}
        {sekmeBtn('oturum', 'Oturum / cihaz')}
      </div>

      {sekme === 'strateji' && (
        <div className={`${crmCard} overflow-hidden`}>
          <div className="border-b border-crm-border bg-[#fafbfc] px-5 py-4">
            <h2 className="text-base font-semibold text-crm-text">
              §13 Kapsam — kurumsal ölçeklenebilirlik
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
                {STRATEJI_KURUMSAL_KAPSAM.map((r) => (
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

      {sekme === 'sirket' && (
        <div className={`${crmCard} space-y-4 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">
            Şirket bilgileri
          </h2>
          <SirketBilgileriFormu
            sirket={org.sirket}
            onPatch={(p) =>
              setOrg((d) => ({ ...d, sirket: { ...d.sirket, ...p } }))
            }
          />
        </div>
      )}

      {sekme === 'kullanici' && (
        <div className="space-y-6">
          <form
            className={`${crmCard} flex flex-wrap items-end gap-3 p-5`}
            onSubmit={kullaniciEkle}
          >
            <div className="min-w-[160px] flex-1">
              <label className={crmLabel}>Ad soyad</label>
              <input
                className={crmInput}
                value={yeniAd}
                onChange={(e) => setYeniAd(e.target.value)}
              />
            </div>
            <div className="min-w-[180px] flex-1">
              <label className={crmLabel}>E-posta</label>
              <input
                className={crmInput}
                type="email"
                value={yeniEmail}
                onChange={(e) => setYeniEmail(e.target.value)}
              />
            </div>
            <div className="min-w-[140px]">
              <label className={crmLabel}>Rol</label>
              <select
                className={crmInput}
                value={yeniRol}
                onChange={(e) =>
                  setYeniRol(e.target.value as SistemRolu)
                }
              >
                {ROLLER.map((r) => (
                  <option key={r} value={r}>
                    {SISTEM_ROL_LABEL[r]}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[120px]">
              <label className={crmLabel}>Şube</label>
              <select
                className={crmInput}
                value={yeniSube}
                onChange={(e) => setYeniSube(e.target.value)}
              >
                <option value="">Tümü / merkez</option>
                {org.subeler.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.ad}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={crmPrimaryBtn}>
              Kullanıcı ekle
            </button>
          </form>

          <div className={crmTableWrap}>
            <table className="w-full text-sm">
              <thead className={crmTableHead}>
                <tr>
                  <th className="px-4 py-2 text-left">Ad</th>
                  <th className="px-4 py-2 text-left">E-posta</th>
                  <th className="px-4 py-2 text-left">Rol</th>
                  <th className="px-4 py-2 text-left">Şube</th>
                  <th className="px-4 py-2 text-left">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {org.kullanicilar.map((u) => (
                  <tr key={u.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-2 font-medium">{u.ad}</td>
                    <td className="px-4 py-2 text-crm-muted">{u.email}</td>
                    <td className="px-4 py-2">{SISTEM_ROL_LABEL[u.rol]}</td>
                    <td className="px-4 py-2 text-crm-muted">
                      {u.subeId
                        ? org.subeler.find((s) => s.id === u.subeId)?.ad ?? '—'
                        : '—'}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        className="text-xs text-[#237078]"
                        onClick={() => {
                          setOrg((d) => ({
                            ...d,
                            kullanicilar: d.kullanicilar.map((x) =>
                              x.id === u.id ? { ...x, aktif: !x.aktif } : x,
                            ),
                          }))
                          log('kullanici_aktif', u.ad)
                        }}
                      >
                        {u.aktif ? 'Aktif' : 'Pasif'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sekme === 'roller' && (
        <div className="space-y-8">
          <div className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Modül bazlı görünürlük (global)
            </h2>
            <p className="mt-1 text-xs text-crm-muted">
              Kapalı modül menüde gizlenir (rol matrisi ile birlikte değerlendirilir).
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {MODUL_LISTESI.map((m) => (
                <label
                  key={m.kod}
                  className="flex items-center gap-2 text-sm text-crm-text"
                >
                  <input
                    type="checkbox"
                    checked={org.modulGorunur[m.kod] ?? true}
                    onChange={(e) => modulToggle(m.kod, e.target.checked)}
                  />
                  {m.label}
                </label>
              ))}
            </div>
          </div>

          <div className={`${crmCard} overflow-x-auto p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Rol → modül (okuma / erişim)
            </h2>
            <table className="mt-4 w-full min-w-[640px] text-xs">
              <thead>
                <tr className="border-b border-crm-border text-left text-crm-muted">
                  <th className="py-2 pr-2">Modül</th>
                  {ROLLER.map((r) => (
                    <th key={r} className="px-1 py-2 text-center">
                      {SISTEM_ROL_LABEL[r]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODUL_LISTESI.map((m) => (
                  <tr key={m.kod} className="border-b border-crm-border/80">
                    <td className="py-2 pr-2 font-medium text-crm-text">
                      {m.label}
                    </td>
                    {ROLLER.map((r) => (
                      <td key={r} className="px-1 text-center">
                        <input
                          type="checkbox"
                          checked={org.rolModul[r]?.[m.kod] ?? false}
                          onChange={(e) =>
                            rolModulToggle(r, m.kod, e.target.checked)
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={`${crmCard} overflow-x-auto p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              İşlem bazlı izinler
            </h2>
            <table className="mt-4 w-full min-w-[560px] text-xs">
              <thead>
                <tr className="border-b border-crm-border text-left text-crm-muted">
                  <th className="py-2 pr-2">İşlem</th>
                  {ROLLER.map((r) => (
                    <th key={r} className="px-1 py-2 text-center">
                      {SISTEM_ROL_LABEL[r]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ISLEM_IZIN_LISTESI.map((row) => (
                  <tr key={row.kod} className="border-b border-crm-border/80">
                    <td className="py-2 pr-2 text-crm-text">{row.label}</td>
                    {ROLLER.map((r) => (
                      <td key={r} className="px-1 text-center">
                        <input
                          type="checkbox"
                          checked={!!org.rolIslem[r]?.[row.kod]}
                          onChange={(e) =>
                            rolIslemToggle(r, row.kod, e.target.checked)
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={`${crmCard} p-5`}>
            <h2 className="text-base font-semibold text-crm-text">
              Onay mekanizmaları
            </h2>
            <p className="mt-2 text-sm text-crm-muted">
              <strong>Tahsilat:</strong> finans ayarındaki onay eşiği yüksek
              tutarları “finans onayı”na düşürür.{' '}
              <Link className="text-[#237078] hover:underline" to="/finans">
                Tahsilat ayarları →
              </Link>
            </p>
            <p className="mt-2 text-sm text-crm-muted">
              <strong>Teklif:</strong> çok adımlı onay akışı teklif düzenleme
              ekranında.{' '}
              <Link className="text-[#237078] hover:underline" to="/teklifler">
                Teklifler →
              </Link>
            </p>
          </div>
        </div>
      )}

      {sekme === 'sube' && (
        <div className={`${crmCard} space-y-4 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">Şubeler</h2>
          <p className="text-sm text-crm-muted">
            Kullanıcıya şube atayınca şube bazlı yetki modeli devreye girer
            (veri filtrelemesi üretimde sunucu tarafında yapılmalıdır).
          </p>
          <ul className="space-y-2">
            {org.subeler.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-crm-border px-4 py-2 text-sm"
              >
                <span>
                  <span className="font-mono text-crm-muted">{s.kod}</span>{' '}
                  {s.ad}
                </span>
              </li>
            ))}
          </ul>
          <form
            className="flex flex-wrap items-end gap-2 border-t border-crm-border pt-4"
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData(e.currentTarget)
              const kod = String(fd.get('kod') ?? '').trim()
              const ad = String(fd.get('ad') ?? '').trim()
              if (!kod || !ad) return
              setOrg((d) => ({
                ...d,
                subeler: [
                  ...d.subeler,
                  { id: crypto.randomUUID(), kod, ad },
                ],
              }))
              log('sube_ekle', `${kod} ${ad}`)
              e.currentTarget.reset()
            }}
          >
            <div>
              <label className={crmLabel}>Şube kodu</label>
              <input name="kod" className={crmInput} placeholder="Örn. ANK" />
            </div>
            <div>
              <label className={crmLabel}>Ad</label>
              <input name="ad" className={crmInput} placeholder="Ankara" />
            </div>
            <button type="submit" className={crmPrimaryBtn}>
              Şube ekle
            </button>
          </form>
        </div>
      )}

      {sekme === 'aktivite' && (
        <div className={crmTableWrap}>
          <div className={`${crmTableHead} px-5 py-3`}>
            <h2 className="text-base font-semibold normal-case text-crm-text">
              Kullanıcı aktivite geçmişi (yerel demo)
            </h2>
          </div>
          <div className="max-h-[480px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className={crmTableHead}>
                <tr>
                  <th className="px-4 py-2 text-left">Zaman</th>
                  <th className="px-4 py-2 text-left">Kullanıcı</th>
                  <th className="px-4 py-2 text-left">Eylem</th>
                  <th className="px-4 py-2 text-left">Detay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {org.aktivite.map((a) => (
                  <tr key={a.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-2 whitespace-nowrap text-crm-muted">
                      {a.zaman.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="px-4 py-2">
                      {org.kullanicilar.find((u) => u.id === a.kullaniciId)
                        ?.ad ?? a.kullaniciId}
                    </td>
                    <td className="px-4 py-2">{a.eylem}</td>
                    <td className="px-4 py-2 text-crm-muted">{a.detay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sekme === 'oturum' && (
        <div className={`${crmCard} space-y-4 p-5`}>
          <h2 className="text-base font-semibold text-crm-text">
            Oturum ve cihaz
          </h2>
          <p className="text-sm text-crm-muted">
            <strong>Aktif kullanıcı (demo):</strong>{' '}
            {org.kullanicilar.find(
              (u) => u.id === org.oturum.aktifKullaniciId,
            )?.ad ?? '—'}
          </p>
          <p className="text-sm text-crm-muted">
            <strong>Cihaz etiketi:</strong> {org.oturum.cihazEtiketi}
          </p>
          <label className={crmLabel}>Oturumu bu kullanıcıya ata</label>
          <select
            className={crmInput}
            value={org.oturum.aktifKullaniciId ?? ''}
            onChange={(e) => {
              const id = e.target.value || null
              setOrg((d) => ({
                ...d,
                oturum: { ...d.oturum, aktifKullaniciId: id },
              }))
              log('oturum_degisti', id ?? '')
            }}
          >
            {org.kullanicilar.map((u) => (
              <option key={u.id} value={u.id}>
                {u.ad} ({SISTEM_ROL_LABEL[u.rol]})
              </option>
            ))}
          </select>
          <p className="text-xs text-crm-muted">
            Üretimde: SSO, MFA, oturum süresi, cihaz parmak izi ve uzaktan oturum
            sonlandırma.
          </p>
        </div>
      )}

      <div className={`${crmCard} p-5`}>
        <h2 className="text-base font-semibold text-crm-text">
          Modül ayarları (CRM verisi)
        </h2>
        <p className="mt-1 text-sm text-crm-muted">
          Satış, tahsilat, stok-depo, WhatsApp, belge numaraları ilgili ekranlarda.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/finans" className={crmGhostBtn}>
            Tahsilat ayarları
          </Link>
          <Link to="/depo" className={crmGhostBtn}>
            Depo ayarları
          </Link>
          <Link to="/ayarlar/bildirim-whatsapp" className={crmGhostBtn}>
            WhatsApp
          </Link>
          <Link to="/gorevler" className={crmGhostBtn}>
            Görev bildirimleri
          </Link>
          <Link to="/satis-hedefleri" className={crmGhostBtn}>
            Satış hedefi
          </Link>
          <Link to="/ayarlar/entegrasyon" className={crmPrimaryBtn}>
            ERP / belge entegrasyonu
          </Link>
        </div>
      </div>
    </div>
  )
}
