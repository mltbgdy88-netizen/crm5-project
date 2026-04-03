import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  aktifOrgKullanicisi,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import {
  bugunYapilacaklar,
  GOREV_FILTRE_ATANAN_STATE_KEY,
  gorevAcik,
  gorevTamamlanmaOrani,
  isoSadeceGun,
  kullaniciBekleyenSayisi,
} from '../lib/gorevYardim'
import {
  GOREV_DURUM_LABEL,
  GOREV_ONCELIK_LABEL,
  GOREV_TUR_LABEL,
} from '../types'
import type {
  Gorev,
  GorevDurum,
  GorevOnceligi,
  GorevTur,
} from '../types'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
  crmTextDanger,
} from '../ui/crmUi'
import { Modal } from '../components/Modal'

function bosGorevForm(
  sonTarih: string,
  hatirlatma: string,
): Omit<Gorev, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    baslik: '',
    aciklama: '',
    atananKisi: '',
    olusturanKisi: 'Ben',
    oncelik: 'normal',
    durum: 'bekliyor',
    sonTarih,
    hatirlatmaTarihi: hatirlatma,
    tur: 'genel',
    musteriId: null,
    satisId: null,
    teklifId: null,
    depoIsEmriId: null,
    tahsilatId: null,
    checkpointEtiket: '',
    checkpointSira: 1,
    checkpointToplam: 0,
    tamamlanmaTarihi: null,
    ekipNotlari: [],
  }
}

export function Gorevler() {
  const navigate = useNavigate()
  const { state: locState } = useLocation() as {
    state: Partial<Record<typeof GOREV_FILTRE_ATANAN_STATE_KEY, string>> | null
  }
  const {
    gorevler,
    gorevAyar,
    customers: customersCrm,
    teklifler,
    satislar,
    addGorev,
    updateGorev,
    deleteGorev,
    gorevNotEkle,
    gorevAyarGuncelle,
    customerById,
  } = useCrm()

  const [orgV, setOrgV] = useState(0)
  useEffect(() => {
    const fn = () => setOrgV((x) => x + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, fn)
    window.addEventListener('storage', fn)
    return () => {
      window.removeEventListener(ORG_YONETIM_GUNCELLENDI, fn)
      window.removeEventListener('storage', fn)
    }
  }, [])
  const org = useMemo(() => orgYonetimOku(), [orgV])

  const baslangicFiltreAtanan = locState?.[GOREV_FILTRE_ATANAN_STATE_KEY]

  const orgKullaniciSecenekleri = useMemo(
    () =>
      [...org.kullanicilar]
        .filter((u) => u.aktif)
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    [org.kullanicilar],
  )

  const bugun = isoSadeceGun(new Date().toISOString())
  const [filtreAtanan, setFiltreAtanan] = useState('')
  const [filtreDurum, setFiltreDurum] = useState<GorevDurum | ''>('')
  const [modal, setModal] = useState<Gorev | 'yeni' | null>(null)
  const [form, setForm] = useState(() => bosGorevForm(bugun, bugun))
  const [notMetin, setNotMetin] = useState('')
  const [notYazar, setNotYazar] = useState('Ekip')
  const [detayId, setDetayId] = useState<string | null>(null)

  useEffect(() => {
    const s = baslangicFiltreAtanan?.trim()
    if (!s) return
    setFiltreAtanan(s)
    navigate('/gorevler', { replace: true, state: {} })
  }, [baslangicFiltreAtanan, navigate])

  const bugunListe = useMemo(() => bugunYapilacaklar(gorevler), [gorevler])
  const oran = useMemo(() => gorevTamamlanmaOrani(gorevler), [gorevler])
  const bekleyenKullanici = kullaniciBekleyenSayisi(
    gorevler,
    filtreAtanan.trim(),
  )

  const customers = customersCrm

  const filtreli = useMemo(() => {
    return gorevler.filter((g) => {
      if (filtreDurum && g.durum !== filtreDurum) return false
      if (
        filtreAtanan.trim() &&
        g.atananKisi.trim() !== filtreAtanan.trim()
      )
        return false
      return true
    })
  }, [gorevler, filtreAtanan, filtreDurum])

  const sirali = [...filtreli].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )

  function acYeni() {
    const ku = aktifOrgKullanicisi(org)
    setForm({
      ...bosGorevForm(bugun, bugun),
      atananKisi: ku?.ad ?? '',
    })
    setModal('yeni')
  }

  function acDuzenle(g: Gorev) {
    setForm({
      baslik: g.baslik,
      aciklama: g.aciklama,
      atananKisi: g.atananKisi,
      olusturanKisi: g.olusturanKisi,
      oncelik: g.oncelik,
      durum: g.durum,
      sonTarih: isoSadeceGun(g.sonTarih),
      hatirlatmaTarihi: isoSadeceGun(g.hatirlatmaTarihi),
      tur: g.tur,
      musteriId: g.musteriId,
      satisId: g.satisId,
      teklifId: g.teklifId,
      depoIsEmriId: g.depoIsEmriId,
      tahsilatId: g.tahsilatId,
      checkpointEtiket: g.checkpointEtiket,
      checkpointSira: g.checkpointSira,
      checkpointToplam: g.checkpointToplam,
      tamamlanmaTarihi: g.tamamlanmaTarihi,
      ekipNotlari: g.ekipNotlari,
    })
    setModal(g)
  }

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    if (!form.baslik.trim()) return
    if (modal === 'yeni') {
      addGorev({
        ...form,
        baslik: form.baslik.trim(),
        aciklama: form.aciklama.trim(),
        atananKisi: form.atananKisi.trim(),
        olusturanKisi: form.olusturanKisi.trim() || 'Ben',
      })
    } else if (modal && typeof modal === 'object') {
      const eskiAtanan = modal.atananKisi.trim()
      const yeniAtanan = form.atananKisi.trim()
      updateGorev(modal.id, {
        ...form,
        baslik: form.baslik.trim(),
        aciklama: form.aciklama.trim(),
        atananKisi: yeniAtanan,
      })
      if (eskiAtanan !== yeniAtanan) {
        const devreden = aktifOrgKullanicisi(org)?.ad ?? 'Sistem'
        const metin = eskiAtanan
          ? `Devretme: "${eskiAtanan}" → "${yeniAtanan || '—'}"`
          : `Atama: "${yeniAtanan || '—'}"`
        gorevNotEkle(modal.id, { yazar: devreden, metin })
      }
    }
    setModal(null)
  }

  const detayGorev = detayId ? gorevler.find((g) => g.id === detayId) : undefined

  return (
    <div className="space-y-8">
      <div>
        <h1 className={crmPageTitle}>Görev & iş takibi</h1>
        <p className={crmPageDesc}>
          Günlük operasyon panosu, öncelik ve son tarih, müşteri–satış–teklif
          bağlantıları, ekip notları ve otomatik görevler (vade, teklif
          takibi, teslim memnuniyeti).
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-crm-border bg-white p-4">
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Tamamlanma oranı
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#237078]">
            {(oran * 100).toFixed(0)}%
          </p>
          <p className="mt-1 text-xs text-crm-muted">
            Tüm görevler (tamamlanan / toplam)
          </p>
        </div>
        <div className="rounded-xl border border-crm-border bg-white p-4">
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Bugün / geciken
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-crm-text">
            {bugunListe.length}
          </p>
          <p className="mt-1 text-xs text-crm-muted">
            Bugün yapılacaklar kutusu (son tarih veya hatırlatma)
          </p>
        </div>
        <div className="rounded-xl border border-crm-border bg-white p-4">
          <p className="text-xs font-semibold uppercase text-crm-muted">
            Açık iş (filtre)
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-crm-text">
            {filtreAtanan.trim() ? bekleyenKullanici : gorevler.filter(gorevAcik).length}
          </p>
          <p className="mt-1 text-xs text-crm-muted">
            Atanan adına göre veya tüm açık görevler
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[#c5e4e7] bg-[#f5fbfc] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-crm-text">
            Bugün yapılacaklar
          </h2>
          <button type="button" className={crmPrimaryBtn} onClick={acYeni}>
            Yeni görev
          </button>
        </div>
        {bugunListe.length === 0 ? (
          <p className="mt-4 text-sm text-crm-muted">Bugün için acil satır yok.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {bugunListe.map((g) => (
              <li
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-crm-border bg-white px-3 py-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-medium text-crm-text">{g.baslik}</span>
                  <span className="ml-2 text-xs text-crm-muted">
                    {GOREV_ONCELIK_LABEL[g.oncelik]}
                  </span>
                  {g.atananKisi && (
                    <span className="ml-2 text-xs text-crm-muted">
                      → {g.atananKisi}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="text-xs font-medium text-[#237078]"
                    onClick={() => acDuzenle(g)}
                  >
                    Aç
                  </button>
                  <button
                    type="button"
                    className="text-xs text-crm-muted"
                    onClick={() => updateGorev(g.id, { durum: 'tamamlandi' })}
                  >
                    Tamam
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-crm-border bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold text-crm-text">
          Otomatik görevler & bildirim
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={gorevAyar.vadeGecikmeOtomatik}
              onChange={(e) =>
                gorevAyarGuncelle({ vadeGecikmeOtomatik: e.target.checked })
              }
            />
            Vadesi geçen satış için tahsilat görevi (tahsilat/satış
            güncellenince yenilenir)
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={gorevAyar.durumBildirimi}
              onChange={(e) => {
                gorevAyarGuncelle({ durumBildirimi: e.target.checked })
                if (e.target.checked && typeof Notification !== 'undefined') {
                  void Notification.requestPermission()
                }
              }}
            />
            Görev durumu değişince tarayıcı bildirimi
          </label>
          <div>
            <label className={crmLabel}>Teklif sonrası arama (+ gün, −1 kapalı)</label>
            <input
              type="number"
              className={`${crmInput} w-28`}
              value={gorevAyar.teklifSonrasiAramaGun}
              onChange={(e) =>
                gorevAyarGuncelle({
                  teklifSonrasiAramaGun: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className={crmLabel}>Teslim sonrası memnuniyet (+ gün)</label>
            <input
              type="number"
              className={`${crmInput} w-28`}
              value={gorevAyar.teslimSonrasiMemnuniyetGun}
              onChange={(e) =>
                gorevAyarGuncelle({
                  teslimSonrasiMemnuniyetGun: Number(e.target.value),
                })
              }
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[160px]">
          <label className={crmLabel}>Atanan filtresi</label>
          <input
            className={crmInput}
            placeholder="Ad soyad"
            value={filtreAtanan}
            onChange={(e) => setFiltreAtanan(e.target.value)}
          />
        </div>
        <div>
          <label className={crmLabel}>Durum</label>
          <select
            className={crmInput}
            value={filtreDurum}
            onChange={(e) => setFiltreDurum(e.target.value as GorevDurum | '')}
          >
            <option value="">Tümü</option>
            {(Object.keys(GOREV_DURUM_LABEL) as GorevDurum[]).map((k) => (
              <option key={k} value={k}>
                {GOREV_DURUM_LABEL[k]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Başlık</th>
              <th className="px-4 py-3 hidden lg:table-cell">Tür</th>
              <th className="px-4 py-3">Öncelik</th>
              <th className="px-4 py-3">Son tarih</th>
              <th className="px-4 py-3 hidden md:table-cell">İlişki</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {sirali.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-crm-muted">
                  Görev yok veya filtreye uymuyor.
                </td>
              </tr>
            ) : (
              sirali.map((g) => {
                const m = g.musteriId ? customerById(g.musteriId) : undefined
                const tf = g.teklifId
                  ? teklifler.find((t) => t.id === g.teklifId)
                  : undefined
                const st = g.satisId
                  ? satislar.find((s) => s.id === g.satisId)
                  : undefined
                return (
                  <tr key={g.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3">
                      <div className="font-medium">{g.baslik}</div>
                      {g.checkpointToplam > 0 && (
                        <div className="text-xs text-crm-muted">
                          Checkpoint: {g.checkpointSira}/{g.checkpointToplam}{' '}
                          “{g.checkpointEtiket}”
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs">
                      {GOREV_TUR_LABEL[g.tur]}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {GOREV_ONCELIK_LABEL[g.oncelik]}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {isoSadeceGun(g.sonTarih)}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-xs text-crm-muted">
                      {m && (
                        <Link
                          to={`/musteriler/${m.id}`}
                          className="text-[#237078] hover:underline"
                        >
                          {m.unvan.slice(0, 22)}
                        </Link>
                      )}
                      {tf && (
                        <Link
                          to={`/teklifler/${tf.id}`}
                          className="ml-1 text-[#237078] hover:underline"
                        >
                          · {tf.teklifNo}
                        </Link>
                      )}
                      {st && (
                        <span className="ml-1" title={st.satisNo}>
                          · {st.satisNo}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {GOREV_DURUM_LABEL[g.durum]}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="mr-2 text-xs font-medium text-[#237078]"
                        onClick={() =>
                          setDetayId(detayId === g.id ? null : g.id)
                        }
                      >
                        Not
                      </button>
                      {g.checkpointToplam > 0 &&
                        g.checkpointSira < g.checkpointToplam && (
                          <button
                            type="button"
                            className="mr-2 text-xs text-crm-muted"
                            onClick={() =>
                              updateGorev(g.id, {
                                checkpointSira: g.checkpointSira + 1,
                              })
                            }
                          >
                            İlerlet
                          </button>
                        )}
                      <button
                        type="button"
                        className="mr-2 text-xs font-medium text-crm-text"
                        onClick={() => acDuzenle(g)}
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        className={`text-xs ${crmTextDanger}`}
                        onClick={() => {
                          if (confirm('Görev silinsin mi?')) deleteGorev(g.id)
                        }}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {detayGorev && (
        <div className="rounded-xl border border-crm-border bg-white p-4">
          <h3 className="text-sm font-semibold">{detayGorev.baslik} — ekip notları</h3>
          <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto text-xs">
            {detayGorev.ekipNotlari.length === 0 ? (
              <li className="text-crm-muted">Not yok.</li>
            ) : (
              detayGorev.ekipNotlari.map((n) => (
                <li key={n.id} className="border-b border-crm-border pb-1">
                  <span className="text-crm-muted">
                    {n.yazar} ·{' '}
                    {new Date(n.createdAt).toLocaleString('tr-TR')}
                  </span>
                  <div>{n.metin}</div>
                </li>
              ))
            )}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              className={`${crmInput} max-w-[120px]`}
              placeholder="Yazar"
              value={notYazar}
              onChange={(e) => setNotYazar(e.target.value)}
            />
            <input
              className={`${crmInput} min-w-[200px] flex-1`}
              placeholder="Not yazın…"
              value={notMetin}
              onChange={(e) => setNotMetin(e.target.value)}
            />
            <button
              type="button"
              className={crmPrimaryBtn}
              onClick={() => {
                if (!notMetin.trim()) return
                gorevNotEkle(detayGorev.id, {
                  yazar: notYazar.trim() || 'Ekip',
                  metin: notMetin.trim(),
                })
                setNotMetin('')
              }}
            >
              Ekle
            </button>
          </div>
        </div>
      )}

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={
          modal === 'yeni'
            ? 'Yeni görev'
            : modal && typeof modal === 'object'
              ? 'Görevi düzenle'
              : ''
        }
      >
        <form onSubmit={kaydet} className="space-y-3">
          <div>
            <label className={crmLabel}>Başlık *</label>
            <input
              className={crmInput}
              value={form.baslik}
              onChange={(e) => setForm((f) => ({ ...f, baslik: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className={crmLabel}>Açıklama</label>
            <textarea
              className={`${crmInput} min-h-[72px] py-2`}
              value={form.aciklama}
              onChange={(e) =>
                setForm((f) => ({ ...f, aciklama: e.target.value }))
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className={crmLabel}>Org kullanıcısı (hızlı seçim)</label>
              <select
                className={crmInput}
                value={
                  orgKullaniciSecenekleri.find(
                    (u) =>
                      u.ad.trim().toLocaleLowerCase('tr') ===
                      form.atananKisi.trim().toLocaleLowerCase('tr'),
                  )?.ad ?? ''
                }
                onChange={(e) =>
                  setForm((f) => ({ ...f, atananKisi: e.target.value }))
                }
              >
                <option value="">— Elle yazın (liste dışı)</option>
                {orgKullaniciSecenekleri.map((u) => (
                  <option key={u.id} value={u.ad}>
                    {u.ad}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Atanan adı (serbest metin)</label>
              <input
                className={crmInput}
                value={form.atananKisi}
                onChange={(e) =>
                  setForm((f) => ({ ...f, atananKisi: e.target.value }))
                }
                placeholder="Liste dışı isim veya seçimi düzenleyin"
              />
            </div>
            <div>
              <label className={crmLabel}>Oluşturan</label>
              <input
                className={crmInput}
                value={form.olusturanKisi}
                onChange={(e) =>
                  setForm((f) => ({ ...f, olusturanKisi: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <div>
              <label className={crmLabel}>Öncelik</label>
              <select
                className={crmInput}
                value={form.oncelik}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    oncelik: e.target.value as GorevOnceligi,
                  }))
                }
              >
                {(Object.keys(GOREV_ONCELIK_LABEL) as GorevOnceligi[]).map(
                  (k) => (
                    <option key={k} value={k}>
                      {GOREV_ONCELIK_LABEL[k]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Durum</label>
              <select
                className={crmInput}
                value={form.durum}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    durum: e.target.value as GorevDurum,
                  }))
                }
              >
                {(Object.keys(GOREV_DURUM_LABEL) as GorevDurum[]).map((k) => (
                  <option key={k} value={k}>
                    {GOREV_DURUM_LABEL[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Son tarih</label>
              <input
                type="date"
                className={crmInput}
                value={form.sonTarih.slice(0, 10)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sonTarih: e.target.value }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Hatırlatma</label>
              <input
                type="date"
                className={crmInput}
                value={form.hatirlatmaTarihi.slice(0, 10)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, hatirlatmaTarihi: e.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label className={crmLabel}>Tür</label>
            <select
              className={crmInput}
              value={form.tur}
              onChange={(e) =>
                setForm((f) => ({ ...f, tur: e.target.value as GorevTur }))
              }
            >
              {(Object.keys(GOREV_TUR_LABEL) as GorevTur[]).map((k) => (
                <option key={k} value={k}>
                  {GOREV_TUR_LABEL[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <div>
              <label className={crmLabel}>Müşteri</label>
              <select
                className={crmInput}
                value={form.musteriId ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    musteriId: e.target.value || null,
                  }))
                }
              >
                <option value="">—</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.unvan}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Teklif</label>
              <select
                className={crmInput}
                value={form.teklifId ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    teklifId: e.target.value || null,
                  }))
                }
              >
                <option value="">—</option>
                {teklifler
                  .filter(
                    (t) =>
                      !form.musteriId || t.musteriId === form.musteriId,
                  )
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.teklifNo}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Satış</label>
              <select
                className={crmInput}
                value={form.satisId ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    satisId: e.target.value || null,
                  }))
                }
              >
                <option value="">—</option>
                {satislar
                  .filter(
                    (s) =>
                      !form.musteriId || s.musteriId === form.musteriId,
                  )
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.satisNo}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={crmLabel}>Checkpoint (toplam)</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={form.checkpointToplam}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    checkpointToplam: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Adım</label>
              <input
                type="number"
                min={1}
                className={crmInput}
                value={form.checkpointSira}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    checkpointSira: Number(e.target.value) || 1,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Etiket</label>
              <input
                className={crmInput}
                value={form.checkpointEtiket}
                onChange={(e) =>
                  setForm((f) => ({ ...f, checkpointEtiket: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={crmGhostBtn} onClick={() => setModal(null)}>
              İptal
            </button>
            <button type="submit" className={crmPrimaryBtn}>
              Kaydet
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
