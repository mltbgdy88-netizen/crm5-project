import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  kullaniciIslemErisir,
  kullaniciModulErisir,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import type { IslemIzinKodu, ModulKodu } from '../lib/orgYonetimiTipleri'
import { YETKI_YOK_MESAJ } from '../lib/yetkiMesajlari'
import { crmGhostBtn, crmPrimaryBtn } from '../ui/crmUi'

type PaletOge = {
  id: string
  tip: 'sayfa' | 'musteri' | 'urun' | 'firsat' | 'islem'
  baslik: string
  alt: string
  to: string
  modul?: ModulKodu
  modulAny?: ModulKodu[]
  /** Varsa `kullaniciIslemErisir` ile ek süzme */
  islem?: IslemIzinKodu
}

type PaletSatir = { o: PaletOge; erisim: boolean }

function paletOgeErisir(
  org: ReturnType<typeof orgYonetimOku>,
  o: PaletOge,
): boolean {
  if (o.modulAny?.length) {
    if (!o.modulAny.some((k) => kullaniciModulErisir(org, k))) return false
  } else if (o.modul && !kullaniciModulErisir(org, o.modul)) {
    return false
  }
  if (o.islem && !kullaniciIslemErisir(org, o.islem)) return false
  return true
}

const SAYFALAR: PaletOge[] = [
  {
    id: 'p-ozet',
    tip: 'sayfa',
    baslik: 'Ana Sayfa',
    alt: 'Giriş',
    to: '/',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-pano-genis',
    tip: 'sayfa',
    baslik: 'Tasarım panosu',
    alt: 'Özet kartlar ve listeler',
    to: '/tasarim-ornek',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-kesfet',
    tip: 'sayfa',
    baslik: 'Tüm modüller',
    alt: 'Modül haritası ve gruplar',
    to: '/kesfet',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-musteri',
    tip: 'sayfa',
    baslik: 'Müşteriler',
    alt: 'Cari kartlar',
    to: '/musteriler',
    modul: 'musteri',
  },
  {
    id: 'p-gorev',
    tip: 'sayfa',
    baslik: 'Görevler',
    alt: 'İş takibi',
    to: '/gorevler',
    modul: 'gorev',
  },
  {
    id: 'p-teklif',
    tip: 'sayfa',
    baslik: 'Teklifler',
    alt: 'Teklif listesi',
    to: '/teklifler',
    modul: 'teklif',
  },
  {
    id: 'p-satis',
    tip: 'sayfa',
    baslik: 'Satış arşivi',
    alt: 'Siparişler',
    to: '/satis-arsivi',
    modul: 'satis',
  },
  {
    id: 'p-finans',
    tip: 'sayfa',
    baslik: 'Tahsilat & finans',
    alt: 'Ödeme kayıtları',
    to: '/finans',
    modul: 'finans',
  },
  {
    id: 'p-finans-ayar',
    tip: 'sayfa',
    baslik: 'Finans ayarları',
    alt: 'Onay eşiği, vade uyarısı, makbuz',
    to: '/ayarlar/finans-ayarlari',
    modul: 'finans',
    islem: 'finans_ayar',
  },
  {
    id: 'p-depo',
    tip: 'sayfa',
    baslik: 'Depo / teslimat',
    alt: 'İş emirleri',
    to: '/depo',
    modul: 'depo',
  },
  {
    id: 'p-urun',
    tip: 'sayfa',
    baslik: 'Stok & ürün',
    alt: 'Ürün listesi',
    to: '/urunler',
    modul: 'depo',
  },
  {
    id: 'p-deals',
    tip: 'sayfa',
    baslik: 'Fırsatlar',
    alt: 'Satış hunisi',
    to: '/deals',
    modul: 'teklif',
  },
  {
    id: 'p-wa',
    tip: 'sayfa',
    baslik: 'WhatsApp merkezi',
    alt: 'Kuyruk ve şablonlar',
    to: '/ayarlar/bildirim-whatsapp',
    modul: 'whatsapp',
  },
  {
    id: 'p-hedef',
    tip: 'sayfa',
    baslik: 'Satış hedefleri',
    alt: 'Hedef / gerçekleşen',
    to: '/satis-hedefleri',
    modul: 'satis',
  },
  {
    id: 'p-ai',
    tip: 'sayfa',
    baslik: 'Yapay zeka operatör',
    alt: 'Öneriler ve şablonlar',
    to: '/yapay-zeka',
    modul: 'yapay_zeka',
  },
  {
    id: 'p-ent',
    tip: 'sayfa',
    baslik: 'ERP ve entegrasyon',
    alt: 'Wolvox, connector, dış sistem',
    to: '/ayarlar/entegrasyon',
    modul: 'entegrasyon',
  },
  {
    id: 'p-kurumsal',
    tip: 'sayfa',
    baslik: 'Kurumsal yönetim',
    alt: 'Kullanıcı, rol, şirket',
    to: '/ayarlar/kurumsal',
    modul: 'kurumsal',
  },
  {
    id: 'p-kvkk',
    tip: 'sayfa',
    baslik: 'KVKK & güvenlik',
    alt: 'Politika, rıza, denetim, maskeleme',
    to: '/ayarlar/kvkk',
    modul: 'kurumsal',
  },
  {
    id: 'p-belge',
    tip: 'sayfa',
    baslik: 'Belge & çıktılar',
    alt: 'PDF, fiş, makbuz, teslim ve iletim takibi',
    to: '/ayarlar/belge',
    modul: 'kurumsal',
  },
  {
    id: 'p-onb',
    tip: 'sayfa',
    baslik: 'Onboarding',
    alt: 'İlk adımlar, roller, checklist ve kaynaklar',
    to: '/onboarding',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-paz',
    tip: 'sayfa',
    baslik: 'Pazarlama & bağlılık',
    alt: 'Segmentasyon, kampanya ve geri kazanım akışları',
    to: '/pazarlama',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-sektor',
    tip: 'sayfa',
    baslik: 'Dikey sektörler',
    alt: 'Yapı, mobilya, elektrik, tarım, medikal paketler',
    to: '/sektor',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-perakende',
    tip: 'sayfa',
    baslik: 'Mağaza & perakende',
    alt: 'POS, tablet, showroom, mağaza KPI',
    to: '/perakende',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-eticaret',
    tip: 'sayfa',
    baslik: 'E-ticaret',
    alt: 'Web sipariş, stok birliği, click & collect',
    to: '/eticaret',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-saha',
    tip: 'sayfa',
    baslik: 'Pazarlamacı saha süreci',
    alt: 'Ziyaret, rota, çevrimdışı, maps entegrasyonu',
    to: '/saha',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-bayi',
    tip: 'sayfa',
    baslik: 'Bayi yönetimi ve analiz',
    alt: 'Kota, ekstre, hedef, SLA',
    to: '/bayi',
    modul: 'ana_sayfa',
  },
  {
    id: 'p-saas',
    tip: 'sayfa',
    baslik: 'SaaS & kurulum',
    alt: 'Tenant, plan, yedek, sihirbaz',
    to: '/ayarlar/saas-kurulum',
    modul: 'kurumsal',
  },
  {
    id: 'p-meter',
    tip: 'sayfa',
    baslik: 'Proje olcer',
    alt: 'Ic ekip ilerleme ve is akis metresi',
    to: '/project-meter',
    modul: 'ana_sayfa',
  },
]

const HIZLI_ISLEMLER: PaletOge[] = [
  {
    id: 'i-finans',
    tip: 'islem',
    baslik: 'Tahsilat ekranına git',
    alt: 'Hızlı ödeme kaydı',
    to: '/finans',
    modul: 'finans',
    islem: 'tahsilat_kayit',
  },
  {
    id: 'i-teklif',
    tip: 'islem',
    baslik: 'Teklif listesi (yeni teklif için müşteri seçin)',
    alt: 'Satış öncesi',
    to: '/teklifler',
    modul: 'teklif',
  },
  {
    id: 'i-gorev',
    tip: 'islem',
    baslik: 'Yeni görev / bugünkü işler',
    alt: 'Operasyon',
    to: '/gorevler',
    modul: 'gorev',
  },
  {
    id: 'i-depo',
    tip: 'islem',
    baslik: 'Depo kuyruğu',
    alt: 'Teslimat',
    to: '/depo',
    modul: 'depo',
  },
]

function norm(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const { customers, urunler, deals } = useCrm()
  const [q, setQ] = useState('')
  const [orgV, setOrgV] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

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

  useEffect(() => {
    if (!open) {
      setQ('')
      return
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 50)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const liste = useMemo(() => {
    const nq = norm(q.trim())
    const sayfaHavuzu: PaletSatir[] = SAYFALAR.map((o) => ({
      o,
      erisim: paletOgeErisir(org, o),
    }))
    const islemHavuzu: PaletSatir[] = HIZLI_ISLEMLER.map((o) => ({
      o,
      erisim: paletOgeErisir(org, o),
    }))

    if (!nq) {
      return {
        sayfa: sayfaHavuzu,
        islem: islemHavuzu,
        musteri: kullaniciModulErisir(org, 'musteri')
          ? customers.slice(0, 8).map<PaletOge>((c) => ({
              id: `m-${c.id}`,
              tip: 'musteri',
              baslik: c.unvan,
              alt: 'Müşteri kartı',
              to: `/musteriler/${c.id}`,
            }))
          : [],
        urun: kullaniciModulErisir(org, 'depo')
          ? urunler
              .filter((u) => u.aktif)
              .slice(0, 8)
              .map<PaletOge>((u) => ({
                id: `u-${u.id}`,
                tip: 'urun',
                baslik: `${u.kod} — ${u.ad}`,
                alt: 'Stok listesi',
                to: '/urunler',
              }))
          : [],
        firsat: kullaniciModulErisir(org, 'teklif')
          ? deals.slice(0, 8).map<PaletOge>((d) => ({
              id: `d-${d.id}`,
              tip: 'firsat',
              baslik: d.title,
              alt: 'Fırsatlar listesi',
              to: '/deals',
            }))
          : [],
      }
    }

    const sayfa = sayfaHavuzu.filter(
      ({ o }) =>
        norm(o.baslik).includes(nq) || norm(o.alt).includes(nq),
    )
    const islem = islemHavuzu.filter(
      ({ o }) =>
        norm(o.baslik).includes(nq) || norm(o.alt).includes(nq),
    )
    const musteri = kullaniciModulErisir(org, 'musteri')
      ? customers
          .filter((c) => norm(c.unvan).includes(nq))
          .slice(0, 12)
          .map<PaletOge>((c) => ({
            id: `m-${c.id}`,
            tip: 'musteri',
            baslik: c.unvan,
            alt: 'Müşteri kartı',
            to: `/musteriler/${c.id}`,
          }))
      : []
    const urun = kullaniciModulErisir(org, 'depo')
      ? urunler
          .filter(
            (u) =>
              norm(u.ad).includes(nq) ||
              norm(u.kod).includes(nq) ||
              norm(u.barkod).includes(nq),
          )
          .slice(0, 12)
          .map<PaletOge>((u) => ({
            id: `u-${u.id}`,
            tip: 'urun',
            baslik: `${u.kod} — ${u.ad}`,
            alt: 'Stok listesi',
            to: '/urunler',
          }))
      : []
    const firsat = kullaniciModulErisir(org, 'teklif')
      ? deals
          .filter((d) => norm(d.title).includes(nq))
          .slice(0, 12)
          .map<PaletOge>((d) => ({
            id: `d-${d.id}`,
            tip: 'firsat',
            baslik: d.title,
            alt: 'Fırsatlar listesi',
            to: '/deals',
          }))
      : []

    return { sayfa, islem, musteri, urun, firsat }
  }, [q, customers, urunler, deals, org])

  if (!open) return null

  function git(to: string) {
    navigate(to)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-[#323338]/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı arama"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Kapat"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[min(76vh,640px)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#e6e9ef] bg-white shadow-2xl">
        <div className="border-b border-[#e6e9ef] p-4">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              className="w-full rounded-lg border border-[#e6e9ef] bg-white px-3 py-2 text-sm text-[#323338] shadow-sm placeholder:text-[#676879]/80 focus:border-[#c5e4e7] focus:outline-none focus:ring-2 focus:ring-[#c5e4e7]/60"
              placeholder="Sayfa, müşteri, ürün veya fırsat ara…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-autocomplete="list"
            />
            <button type="button" className={crmGhostBtn} onClick={onClose}>
              Esc
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#676879]">
            <kbd className="rounded border border-[#e6e9ef] bg-[#fafbfc] px-1">
              Ctrl
            </kbd>{' '}
            +{' '}
            <kbd className="rounded border border-[#e6e9ef] bg-[#fafbfc] px-1">
              K
            </kbd>{' '}
            ile açılır. Müşteri satırına tıklayınca karta gidersiniz.
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {liste.islem.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Hızlı işlem
              </p>
              <ul className="space-y-0.5">
                {liste.islem.map(({ o, erisim }) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      disabled={!erisim}
                      title={!erisim ? YETKI_YOK_MESAJ : undefined}
                      className={`flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm transition ${
                        erisim
                          ? 'hover:bg-[#f5f6f8]'
                          : 'cursor-not-allowed opacity-60'
                      }`}
                      onClick={() => erisim && git(o.to)}
                    >
                      <span className="font-medium text-[#323338]">
                        {o.baslik}
                      </span>
                      <span className="text-xs text-[#676879]">{o.alt}</span>
                      {!erisim ? (
                        <span className="mt-0.5 text-[11px] text-amber-800">
                          {YETKI_YOK_MESAJ}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {liste.sayfa.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Sayfalar
              </p>
              <ul className="space-y-0.5">
                {liste.sayfa.map(({ o, erisim }) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      disabled={!erisim}
                      title={!erisim ? YETKI_YOK_MESAJ : undefined}
                      className={`flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm transition ${
                        erisim
                          ? 'hover:bg-[#f5f6f8]'
                          : 'cursor-not-allowed opacity-60'
                      }`}
                      onClick={() => erisim && git(o.to)}
                    >
                      <span className="font-medium text-[#323338]">
                        {o.baslik}
                      </span>
                      <span className="text-xs text-[#676879]">{o.alt}</span>
                      {!erisim ? (
                        <span className="mt-0.5 text-[11px] text-amber-800">
                          {YETKI_YOK_MESAJ}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {liste.musteri.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Müşteriler
              </p>
              <ul className="space-y-0.5">
                {liste.musteri.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className="flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm transition hover:bg-[#e8f5f6]"
                      onClick={() => git(o.to)}
                    >
                      <span className="font-medium text-[#237078]">
                        {o.baslik}
                      </span>
                      <span className="text-xs text-[#676879]">{o.alt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {liste.urun.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Ürünler
              </p>
              <ul className="space-y-0.5">
                {liste.urun.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className="flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm transition hover:bg-[#f5f6f8]"
                      onClick={() => git(o.to)}
                    >
                      <span className="font-medium text-[#323338]">
                        {o.baslik}
                      </span>
                      <span className="text-xs text-[#676879]">{o.alt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {liste.firsat.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Fırsatlar
              </p>
              <ul className="space-y-0.5">
                {liste.firsat.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className="flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm transition hover:bg-[#f5f6f8]"
                      onClick={() => git(o.to)}
                    >
                      <span className="font-medium text-[#323338]">
                        {o.baslik}
                      </span>
                      <span className="text-xs text-[#676879]">{o.alt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {q.trim() &&
            liste.sayfa.length === 0 &&
            liste.islem.length === 0 &&
            liste.musteri.length === 0 &&
            liste.urun.length === 0 &&
            liste.firsat.length === 0 && (
              <p className="py-8 text-center text-sm text-[#676879]">
                Sonuç yok. Farklı bir anahtar kelime deneyin.
              </p>
            )}
        </div>
        <div className="flex justify-end border-t border-[#e6e9ef] p-3">
          <button type="button" className={crmPrimaryBtn} onClick={onClose}>
            Kapat
          </button>
        </div>
      </div>
    </div>
  )
}
