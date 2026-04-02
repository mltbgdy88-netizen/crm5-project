import { useMemo, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { musteriWhatsappTelefon, waMeUrl, whatsappSablonDoldur } from '../lib/whatsappLink'
import {
  MUSTERI_TIPI_LABEL,
  WHATSAPP_SABLON_TUR_LABEL,
} from '../types'
import type { MusteriTipi, WhatsappSablon, WhatsappSablonTur } from '../types'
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

type YolHaritasiDurum = 'altyapi' | 'crm' | 'sirada'

const YOL_ETIKET: Record<YolHaritasiDurum, string> = {
  altyapi: 'Köprü hazır',
  crm: 'CRM + kuyruk',
  sirada: 'Entegrasyon sırada',
}

const YOL_RENK: Record<YolHaritasiDurum, string> = {
  altyapi: 'bg-emerald-100 text-emerald-900',
  crm: 'bg-sky-100 text-sky-900',
  sirada: 'bg-amber-100 text-amber-950',
}

const YOL_HARITASI: {
  baslik: string
  aciklama: string
  durum: YolHaritasiDurum
}[] = [
  {
    baslik: 'Node.js whatsapp-web.js köprüsü',
    aciklama:
      'QR ile oturum, yerel kimlik dosyası, HTTP üzerinden mesaj API’si (whatsapp-bridge/).',
    durum: 'altyapi',
  },
  {
    baslik: 'Satış sonrası otomatik fiş gönderimi',
    aciklama:
      'Satış kaydı oluşunca PDF/özet mesajı — köprü kuyruğuna veya doğrudan wa.me.',
    durum: 'crm',
  },
  {
    baslik: 'Tahsilat sonrası otomatik makbuz gönderimi',
    aciklama: 'Onaylı tahsilat sonrası makbuz metni + makbuz no.',
    durum: 'crm',
  },
  {
    baslik: 'Teslim sonrası otomatik belge gönderimi',
    aciklama: 'Depo teslim fişi / teslim özeti şablonu.',
    durum: 'sirada',
  },
  {
    baslik: 'İşlem sonrası ekstre gönderimi',
    aciklama: 'Müşteri ekstresi özeti veya bağlantı.',
    durum: 'crm',
  },
  {
    baslik: 'Stok / fiyat / bakiye sorma',
    aciklama: 'Stok & ürün ve müşteri kartından tek tık wa.me.',
    durum: 'crm',
  },
  {
    baslik: 'Sipariş oluşturma & ödeme linki',
    aciklama: 'Şablon + yönlendirme URL’si yer tutucuları.',
    durum: 'crm',
  },
  {
    baslik: 'Tahsilat hatırlatma & kampanya',
    aciklama: 'Segment seçip toplu mesaj tasası; gönderim köprü veya manuel.',
    durum: 'crm',
  },
  {
    baslik: 'Toplu WhatsApp kampanya modülü',
    aciklama: 'Müşteri tipi / filtre ile liste ve kuyruk.',
    durum: 'crm',
  },
  {
    baslik: 'Mesaj şablon yönetimi',
    aciklama: 'Aşağıda; {{musteri}} {{tutar}} {{belge}} {{link}} {{temsilci}}',
    durum: 'crm',
  },
  {
    baslik: 'Müşteri segmenti & temsilciye göre mesaj',
    aciklama: 'Kampanya bölümünde müşteri tipi filtresi.',
    durum: 'crm',
  },
  {
    baslik: 'Belgeyi tek tıkla WhatsApp’tan paylaşma',
    aciklama: 'Finans / depo ekranlarına wa.me kısayolu (ileride).',
    durum: 'sirada',
  },
  {
    baslik: 'Depo / operasyon ekibine otomatik bildirim',
    aciklama: 'Depo fiş no içeren operasyon şablonu + harici numara.',
    durum: 'sirada',
  },
  {
    baslik: 'Müşteriye işlem durum güncellemesi',
    aciklama: 'Durum şablonu; depo durumu değişince tetik (yol haritası).',
    durum: 'sirada',
  },
  {
    baslik: 'Konuşmadan satışa dönüşüm ölçümü',
    aciklama: 'UTM / kampanya kodu + CRM satış kaynağı alanı (planlı).',
    durum: 'sirada',
  },
]

export function WhatsAppMerkezi() {
  const {
    customers,
    gorevAyar,
    gorevAyarGuncelle,
    whatsappSablonlar,
    whatsappOtomasyon,
    whatsappKuyruk,
    whatsappOtomasyonGuncelle,
    addWhatsappSablon,
    updateWhatsappSablon,
    deleteWhatsappSablon,
    whatsappKuyrugaEkle,
    whatsappKuyrukDurumGuncelle,
  } = useCrm()

  const [sablonModal, setSablonModal] = useState<WhatsappSablon | null>(null)
  const [yeniSablon, setYeniSablon] = useState(false)
  const [segmentTip, setSegmentTip] = useState<MusteriTipi | ''>('')
  const [kampanyaGovde, setKampanyaGovde] = useState(
    'Merhaba {{musteri}}, size özel bilgi: {{temsilci}}',
  )
  const [kampanyaTemsilci, setKampanyaTemsilci] = useState('Satış ekibimiz')

  const segmentMusteriler = useMemo(() => {
    if (!segmentTip) return []
    return customers.filter((c) => c.musteriTipi === segmentTip)
  }, [customers, segmentTip])

  const telOlanSegment = useMemo(
    () => segmentMusteriler.filter((m) => musteriWhatsappTelefon(m)),
    [segmentMusteriler],
  )

  function acYeniSablon() {
    setYeniSablon(true)
    setSablonModal({
      id: '',
      ad: '',
      tur: 'genel',
      govde: 'Merhaba {{musteri}}, ',
      sira: whatsappSablonlar.length,
      aktif: true,
    })
  }

  function sablonKaydet(e: React.FormEvent) {
    e.preventDefault()
    if (!sablonModal) return
    if (!sablonModal.ad.trim() || !sablonModal.govde.trim()) return
    if (yeniSablon) {
      addWhatsappSablon({
        ad: sablonModal.ad.trim(),
        tur: sablonModal.tur,
        govde: sablonModal.govde,
        sira: Number(sablonModal.sira) || 0,
        aktif: sablonModal.aktif,
      })
    } else {
      updateWhatsappSablon(sablonModal.id, {
        ad: sablonModal.ad.trim(),
        tur: sablonModal.tur,
        govde: sablonModal.govde,
        sira: Number(sablonModal.sira) || 0,
        aktif: sablonModal.aktif,
      })
    }
    setSablonModal(null)
    setYeniSablon(false)
  }

  function ornekGonder(s: WhatsappSablon) {
    const metin = whatsappSablonDoldur(s.govde, {
      musteri: 'Örnek A.Ş.',
      tutar: '12.500,00 ₺',
      belge: 'TF-2025-0042',
      link: 'https://crm.ornek/odeme',
      temsilci: kampanyaTemsilci,
    })
    const url = waMeUrl(
      whatsappOtomasyon.sirketWaTelefon || '905551112233',
      metin,
    )
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function kuyrugaOrnekEkle() {
    whatsappKuyrugaEkle({
      musteriId: null,
      hedefTelefon: '905551112233',
      tur: 'genel',
      metin: 'Örnek kuyruk satırı — köprü gönderince “Gönderildi” yapılır.',
      kaynak: 'crm_el',
    })
  }

  const bekleyenAdet = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'bekliyor').length,
    [whatsappKuyruk],
  )
  const gonderildiAdet = useMemo(
    () => whatsappKuyruk.filter((k) => k.durum === 'gonderildi').length,
    [whatsappKuyruk],
  )

  return (
    <div className="space-y-10">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-crm-border bg-crm-surface px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-crm-muted">Gönderim bekleyen</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-crm-text">
            {bekleyenAdet}
          </p>
          <p className="mt-0.5 text-[11px] text-crm-muted">
            Kuyrukta sıradaki mesajlar
          </p>
        </div>
        <div className="rounded-xl border border-crm-border bg-crm-surface px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-crm-muted">Tamamlanan</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-crm-text">
            {gonderildiAdet}
          </p>
          <p className="mt-0.5 text-[11px] text-crm-muted">Gönderildi olarak işaretlenen</p>
        </div>
        <div className="rounded-xl border border-crm-border bg-crm-surface px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-crm-muted">Aktif şablon</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-crm-text">
            {whatsappSablonlar.filter((s) => s.aktif).length}
          </p>
          <p className="mt-0.5 text-[11px] text-crm-muted">Mesaj taslakları</p>
        </div>
      </div>

      <div>
        <h1 className={crmPageTitle}>WhatsApp iletişim & satış omurgası</h1>
        <p className={crmPageDesc}>
          Tarayıcıdaki CRM <strong>wa.me</strong> ile anında paylaşım yapar;
          üretimde <strong>Node.js + whatsapp-web.js</strong> köprüsü
          oturmuş oturumla kuyruktaki mesajları gönderir. Sunumda bu ayrımı
          vurgulayın: istemci = şablon + kuyruk + segment; sunucu = gerçek
          gönderim.
        </p>
      </div>

      <section className="rounded-xl border border-crm-border bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-crm-text">
          Hat ve bildirim tercihleri
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={crmLabel}>Şirket WhatsApp numarası</label>
            <input
              className={crmInput}
              value={whatsappOtomasyon.sirketWaTelefon}
              onChange={(e) =>
                whatsappOtomasyonGuncelle({
                  sirketWaTelefon: e.target.value.replace(/\D/g, ''),
                })
              }
              placeholder="905551112233"
            />
            <p className="mt-1 text-xs text-crm-muted">
              Örnek gönderim ve şablon önizlemelerinde kullanılır; gerçek gönderim
              köprü servisine bağlanınca aynı alan okunur.
            </p>
          </div>
          <div className="space-y-3 rounded-lg border border-crm-border/80 bg-[#fafbfc] p-4">
            <p className="text-sm font-medium text-crm-text">Uygulama içi bildirim</p>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={gorevAyar.durumBildirimi}
                onChange={(e) =>
                  gorevAyarGuncelle({ durumBildirimi: e.target.checked })
                }
              />
              Görev durumu değişince tarayıcı bildirimi (demo)
            </label>
            <p className="text-xs text-crm-muted">
              Fiş, makbuz, ekstre ve belge gönderimi için aşağıdaki otomasyon
              bayrakları ve şablonlar kullanılır.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-crm-border bg-gradient-to-br from-[#e8f5e9] to-white p-6 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-crm-text">
            whatsapp-web.js köprü paketi
          </h2>
          <p className="mt-2 text-sm text-crm-muted leading-relaxed">
            Repo kökünde <code className="rounded bg-white/80 px-1">whatsapp-bridge/</code>{' '}
            klasörü: QR ile oturum, yerel HTTP ile <code className="rounded bg-white/80 px-1">/send</code>{' '}
            çağrısı. CRM şimdilik kuyruğu tarayıcıda tutar; köprü çalışınca aynı
            JSON kuyruk bir servise taşınabilir.
          </p>
          <p className="mt-3 text-xs text-crm-muted">
            Kurulum: <kbd className="rounded border bg-white px-1">cd whatsapp-bridge</kbd> →{' '}
            <kbd className="rounded border bg-white px-1">npm install</kbd> →{' '}
            <kbd className="rounded border bg-white px-1">npm start</kbd>
          </p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-white/90 p-4 text-sm">
          <p className="font-medium text-emerald-900">Bekleyen modül listesi (yol haritası)</p>
          <p className="mt-1 text-crm-muted">
            Aşağıdaki tablo sunumda “neyi teslim ettiğimizi / ne sırada
            olduğunu” net gösterir.
          </p>
        </div>
      </section>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Modül</th>
              <th className="px-4 py-3 hidden md:table-cell">Açıklama</th>
              <th className="px-4 py-3 w-36">Durum</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {YOL_HARITASI.map((row, i) => (
              <tr key={i} className="hover:bg-[#fafbfc]">
                <td className="px-4 py-3 font-medium text-crm-text">{row.baslik}</td>
                <td className="px-4 py-3 hidden md:table-cell text-crm-muted">
                  {row.aciklama}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${YOL_RENK[row.durum]}`}
                  >
                    {YOL_ETIKET[row.durum]}
                  </span>
                </td>
              </tr>
            ))}
            <tr className="bg-[#f0fdf4]">
              <td colSpan={3} className="px-4 py-3 text-xs text-emerald-900">
                <strong>Köprü altyapısı:</strong> Proje içi{' '}
                <span className="font-mono">whatsapp-bridge</span> —{' '}
                <span className="font-mono">whatsapp-web.js</span> bağımlılığı
                kuruludur; ilk çalıştırmada terminalde QR kod ile oturum açılır.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-crm-border bg-white p-6">
        <h2 className="text-base font-semibold text-crm-text">Otomasyon bayrakları</h2>
        <p className="mt-1 text-sm text-crm-muted">
          Köprü aktifken bu seçenekler mesajları kuyruğa ekler (şu an CRM’de
          kayıt; tetikleyiciler satış/tahsilat/depo akışlarına bağlanacak).
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ['satisSonrasiFisKuyruga', 'Satış sonrası fiş özeti'],
              ['tahsilatSonrasiMakbuzKuyruga', 'Tahsilat sonrası makbuz metni'],
              ['teslimSonrasiBelgeKuyruga', 'Teslim sonrası belge özeti'],
              ['islemSonrasiEkstreKuyruga', 'İşlem sonrası ekstre özeti'],
              ['depoOperasyonBildirim', 'Depo / operasyon WhatsApp bildirimi'],
              ['musteriDurumGuncelleme', 'Müşteri durum güncellemesi'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-start gap-2 rounded-lg border border-crm-border p-3 text-sm"
            >
              <input
                type="checkbox"
                className="mt-0.5"
                checked={whatsappOtomasyon[key]}
                onChange={(e) =>
                  whatsappOtomasyonGuncelle({ [key]: e.target.checked })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-crm-border bg-white p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-crm-text">
              Toplu kampanya (segment)
            </h2>
            <p className="mt-1 text-sm text-crm-muted">
              Müşteri tipine göre filtreleyin; telefonu olanlar için mesaj
              üretin ve kuyruğa ekleyin veya wa.me ile sırayla açın.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
          <div className="min-w-[180px]">
            <label className={crmLabel}>Müşteri segmenti (tip)</label>
            <select
              className={crmInput}
              value={segmentTip}
              onChange={(e) => setSegmentTip(e.target.value as MusteriTipi | '')}
            >
              <option value="">Seçin</option>
              {(Object.keys(MUSTERI_TIPI_LABEL) as MusteriTipi[]).map((t) => (
                <option key={t} value={t}>
                  {MUSTERI_TIPI_LABEL[t]}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[200px]">
            <label className={crmLabel}>Temsilci (şablonda)</label>
            <input
              className={crmInput}
              value={kampanyaTemsilci}
              onChange={(e) => setKampanyaTemsilci(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3">
          <label className={crmLabel}>Kampanya metni</label>
          <textarea
            className={`${crmInput} min-h-[88px] py-2`}
            value={kampanyaGovde}
            onChange={(e) => setKampanyaGovde(e.target.value)}
          />
        </div>
        <p className="mt-2 text-xs text-crm-muted">
          Bu segmentte {segmentMusteriler.length} müşteri; telefonlu{' '}
          {telOlanSegment.length} kayıt.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={crmPrimaryBtn}
            disabled={!segmentTip || telOlanSegment.length === 0}
            onClick={() => {
              for (const m of telOlanSegment) {
                const metin = whatsappSablonDoldur(kampanyaGovde, {
                  musteri: m.unvan,
                  tutar: '',
                  belge: '',
                  link: '',
                  temsilci: kampanyaTemsilci,
                })
                whatsappKuyrugaEkle({
                  musteriId: m.id,
                  hedefTelefon: musteriWhatsappTelefon(m),
                  tur: 'kampanya',
                  metin,
                  kaynak: 'crm_el',
                })
              }
            }}
          >
            Seçili segmenti kuyruğa ekle
          </button>
          <button
            type="button"
            className={crmGhostBtn}
            disabled={!segmentTip || telOlanSegment.length === 0}
            onClick={() => {
              const m0 = telOlanSegment[0]
              if (!m0) return
              const metin = whatsappSablonDoldur(kampanyaGovde, {
                musteri: m0.unvan,
                tutar: '',
                belge: '',
                link: '',
                temsilci: kampanyaTemsilci,
              })
              window.open(
                waMeUrl(musteriWhatsappTelefon(m0), metin),
                '_blank',
                'noopener,noreferrer',
              )
            }}
          >
            İlk müşteride wa.me aç (örnek)
          </button>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-crm-text">Mesaj kuyruğu</h2>
        <button type="button" className={crmGhostBtn} onClick={kuyrugaOrnekEkle}>
          Örnek satır ekle
        </button>
      </section>
      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Tarih</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3 hidden sm:table-cell">Tür</th>
              <th className="px-4 py-3 hidden md:table-cell">Önizleme</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {whatsappKuyruk.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-crm-muted">
                  Kuyruk boş. Kampanya veya örnek ekleyin; köprü gönderimini
                  bağladığınızda buradan işlenir.
                </td>
              </tr>
            ) : (
              whatsappKuyruk.map((k) => (
                <tr key={k.id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-crm-muted">
                    {new Date(k.createdAt).toLocaleString('tr-TR')}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{k.hedefTelefon}</td>
                  <td className="px-4 py-3 hidden sm:table-cell text-xs">
                    {k.tur === 'otomatik'
                      ? 'Otomatik'
                      : WHATSAPP_SABLON_TUR_LABEL[k.tur]}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell max-w-[240px] truncate text-xs text-crm-muted">
                    {k.metin}
                  </td>
                  <td className="px-4 py-3 text-xs capitalize">{k.durum}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="mr-2 text-xs font-medium text-[#237078]"
                      onClick={() =>
                        window.open(
                          waMeUrl(k.hedefTelefon, k.metin),
                          '_blank',
                          'noopener,noreferrer',
                        )
                      }
                    >
                      wa.me
                    </button>
                    {k.durum === 'bekliyor' && (
                      <button
                        type="button"
                        className="text-xs text-crm-muted"
                        onClick={() =>
                          whatsappKuyrukDurumGuncelle(k.id, 'gonderildi')
                        }
                      >
                        Gönderildi
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-crm-text">Mesaj şablonları</h2>
        <button type="button" className={crmPrimaryBtn} onClick={acYeniSablon}>
          Şablon ekle
        </button>
      </section>
      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Ad</th>
              <th className="px-4 py-3">Tür</th>
              <th className="px-4 py-3 hidden md:table-cell">Gövde</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {[...whatsappSablonlar]
              .sort((a, b) => a.sira - b.sira)
              .map((s) => (
                <tr key={s.id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3 font-medium">
                    {s.ad}
                    {!s.aktif && (
                      <span className="ml-1 text-xs text-crm-muted">(pasif)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {WHATSAPP_SABLON_TUR_LABEL[s.tur]}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell max-w-md truncate text-crm-muted text-xs">
                    {s.govde}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="mr-2 text-xs font-medium text-[#237078]"
                      onClick={() => ornekGonder(s)}
                    >
                      Örnek wa.me
                    </button>
                    <button
                      type="button"
                      className="mr-2 text-xs font-medium text-crm-text"
                      onClick={() => {
                        setYeniSablon(false)
                        setSablonModal({ ...s })
                      }}
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      className={crmTextDanger + ' text-xs'}
                      onClick={() => {
                        if (confirm('Şablon silinsin mi?')) deleteWhatsappSablon(s.id)
                      }}
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!sablonModal}
        onClose={() => {
          setSablonModal(null)
          setYeniSablon(false)
        }}
        title={yeniSablon ? 'Yeni WhatsApp şablonu' : 'Şablonu düzenle'}
      >
        {sablonModal && (
          <form onSubmit={sablonKaydet} className="space-y-3">
            <div>
              <label className={crmLabel}>Ad</label>
              <input
                className={crmInput}
                value={sablonModal.ad}
                onChange={(e) =>
                  setSablonModal({ ...sablonModal, ad: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className={crmLabel}>Tür</label>
              <select
                className={crmInput}
                value={sablonModal.tur}
                onChange={(e) =>
                  setSablonModal({
                    ...sablonModal,
                    tur: e.target.value as WhatsappSablonTur,
                  })
                }
              >
                {(Object.keys(WHATSAPP_SABLON_TUR_LABEL) as WhatsappSablonTur[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {WHATSAPP_SABLON_TUR_LABEL[t]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <label className={crmLabel}>Gövde (yer tutucular)</label>
              <textarea
                className={`${crmInput} min-h-[120px] py-2`}
                value={sablonModal.govde}
                onChange={(e) =>
                  setSablonModal({ ...sablonModal, govde: e.target.value })
                }
                required
              />
              <p className="mt-1 text-[11px] text-crm-muted">
                {'{{musteri}} {{tutar}} {{belge}} {{link}} {{temsilci}}'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={crmLabel}>Sıra</label>
                <input
                  type="number"
                  className={crmInput}
                  value={sablonModal.sira}
                  onChange={(e) =>
                    setSablonModal({
                      ...sablonModal,
                      sira: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <label className="mt-7 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={sablonModal.aktif}
                  onChange={(e) =>
                    setSablonModal({ ...sablonModal, aktif: e.target.checked })
                  }
                />
                Aktif
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className={crmGhostBtn}
                onClick={() => {
                  setSablonModal(null)
                  setYeniSablon(false)
                }}
              >
                İptal
              </button>
              <button type="submit" className={crmPrimaryBtn}>
                Kaydet
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
