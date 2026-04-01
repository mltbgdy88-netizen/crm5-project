import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { crmGhostBtn, crmPrimaryBtn } from '../ui/crmUi'

type PaletOge = {
  id: string
  tip: 'sayfa' | 'musteri' | 'urun' | 'firsat' | 'islem'
  baslik: string
  alt: string
  to: string
}

const SAYFALAR: PaletOge[] = [
  {
    id: 'p-ozet',
    tip: 'sayfa',
    baslik: 'Ana Sayfa',
    alt: 'Giriş',
    to: '/',
  },
  {
    id: 'p-kesfet',
    tip: 'sayfa',
    baslik: 'Tüm modüller',
    alt: 'Modül haritası ve gruplar',
    to: '/kesfet',
  },
  {
    id: 'p-musteri',
    tip: 'sayfa',
    baslik: 'Müşteriler',
    alt: 'Cari kartlar',
    to: '/musteriler',
  },
  {
    id: 'p-gorev',
    tip: 'sayfa',
    baslik: 'Görevler',
    alt: 'İş takibi',
    to: '/gorevler',
  },
  {
    id: 'p-teklif',
    tip: 'sayfa',
    baslik: 'Teklifler',
    alt: 'Teklif listesi',
    to: '/teklifler',
  },
  {
    id: 'p-satis',
    tip: 'sayfa',
    baslik: 'Satış arşivi',
    alt: 'Siparişler',
    to: '/satis-arsivi',
  },
  {
    id: 'p-finans',
    tip: 'sayfa',
    baslik: 'Tahsilat & finans',
    alt: 'Ödeme kayıtları',
    to: '/finans',
  },
  {
    id: 'p-depo',
    tip: 'sayfa',
    baslik: 'Depo / teslimat',
    alt: 'İş emirleri',
    to: '/depo',
  },
  {
    id: 'p-urun',
    tip: 'sayfa',
    baslik: 'Stok & ürün',
    alt: 'Ürün listesi',
    to: '/urunler',
  },
  {
    id: 'p-deals',
    tip: 'sayfa',
    baslik: 'Fırsatlar',
    alt: 'Satış hunisi',
    to: '/deals',
  },
  {
    id: 'p-wa',
    tip: 'sayfa',
    baslik: 'WhatsApp merkezi',
    alt: 'Kuyruk ve şablonlar',
    to: '/ayarlar/bildirim-whatsapp',
  },
  {
    id: 'p-hedef',
    tip: 'sayfa',
    baslik: 'Satış hedefleri',
    alt: 'Hedef / gerçekleşen',
    to: '/satis-hedefleri',
  },
  {
    id: 'p-ai',
    tip: 'sayfa',
    baslik: 'Yapay zeka operatör',
    alt: 'Öneriler ve şablonlar',
    to: '/yapay-zeka',
  },
  {
    id: 'p-ent',
    tip: 'sayfa',
    baslik: 'ERP ve entegrasyon',
    alt: 'Wolvox, connector, dış sistem',
    to: '/ayarlar/entegrasyon',
  },
  {
    id: 'p-kurumsal',
    tip: 'sayfa',
    baslik: 'Kurumsal yönetim',
    alt: 'Kullanıcı, rol, şirket',
    to: '/ayarlar/kurumsal',
  },
  {
    id: 'p-kvkk',
    tip: 'sayfa',
    baslik: 'KVKK & güvenlik',
    alt: 'Politika, rıza, denetim, maskeleme',
    to: '/ayarlar/kvkk',
  },
  {
    id: 'p-belge',
    tip: 'sayfa',
    baslik: 'Belge & çıktılar',
    alt: 'PDF, fiş, makbuz, teslim ve iletim takibi',
    to: '/ayarlar/belge',
  },
  {
    id: 'p-onb',
    tip: 'sayfa',
    baslik: 'Onboarding',
    alt: 'İlk adımlar, roller, checklist ve kaynaklar',
    to: '/onboarding',
  },
  {
    id: 'p-paz',
    tip: 'sayfa',
    baslik: 'Pazarlama & bağlılık',
    alt: 'Segmentasyon, kampanya ve geri kazanım akışları',
    to: '/pazarlama',
  },
  {
    id: 'p-sektor',
    tip: 'sayfa',
    baslik: 'Dikey sektörler',
    alt: 'Yapı, mobilya, elektrik, tarım, medikal paketler',
    to: '/sektor',
  },
  {
    id: 'p-perakende',
    tip: 'sayfa',
    baslik: 'Mağaza & perakende',
    alt: 'POS, tablet, showroom, mağaza KPI',
    to: '/perakende',
  },
  {
    id: 'p-eticaret',
    tip: 'sayfa',
    baslik: 'E-ticaret',
    alt: 'Web sipariş, stok birliği, click & collect',
    to: '/eticaret',
  },
  {
    id: 'p-saha',
    tip: 'sayfa',
    baslik: 'Pazarlamacı saha süreci',
    alt: 'Ziyaret, rota, çevrimdışı, maps entegrasyonu',
    to: '/saha',
  },
  {
    id: 'p-bayi',
    tip: 'sayfa',
    baslik: 'Bayi yönetimi ve analiz',
    alt: 'Kota, ekstre, hedef, SLA',
    to: '/bayi',
  },
  {
    id: 'p-saas',
    tip: 'sayfa',
    baslik: 'SaaS & kurulum',
    alt: 'Tenant, plan, yedek, sihirbaz',
    to: '/ayarlar/saas-kurulum',
  },
  {
    id: 'p-meter',
    tip: 'sayfa',
    baslik: 'Proje olcer',
    alt: 'Ic ekip ilerleme ve is akis metresi',
    to: '/project-meter',
  },
]

const HIZLI_ISLEMLER: PaletOge[] = [
  {
    id: 'i-finans',
    tip: 'islem',
    baslik: 'Tahsilat ekranına git',
    alt: 'Hızlı ödeme kaydı',
    to: '/finans',
  },
  {
    id: 'i-teklif',
    tip: 'islem',
    baslik: 'Teklif listesi (yeni teklif için müşteri seçin)',
    alt: 'Satış öncesi',
    to: '/teklifler',
  },
  {
    id: 'i-gorev',
    tip: 'islem',
    baslik: 'Yeni görev / bugünkü işler',
    alt: 'Operasyon',
    to: '/gorevler',
  },
  {
    id: 'i-depo',
    tip: 'islem',
    baslik: 'Depo kuyruğu',
    alt: 'Teslimat',
    to: '/depo',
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
  const inputRef = useRef<HTMLInputElement>(null)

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
    if (!nq) {
      return {
        sayfa: SAYFALAR,
        islem: HIZLI_ISLEMLER,
        musteri: customers.slice(0, 8).map<PaletOge>((c) => ({
          id: `m-${c.id}`,
          tip: 'musteri',
          baslik: c.unvan,
          alt: 'Müşteri kartı',
          to: `/musteriler/${c.id}`,
        })),
        urun: urunler.filter((u) => u.aktif).slice(0, 8).map<PaletOge>((u) => ({
          id: `u-${u.id}`,
          tip: 'urun',
          baslik: `${u.kod} — ${u.ad}`,
          alt: 'Stok listesi',
          to: '/urunler',
        })),
        firsat: deals.slice(0, 8).map<PaletOge>((d) => ({
          id: `d-${d.id}`,
          tip: 'firsat',
          baslik: d.title,
          alt: 'Fırsatlar listesi',
          to: '/deals',
        })),
      }
    }

    const sayfa = SAYFALAR.filter(
      (s) => norm(s.baslik).includes(nq) || norm(s.alt).includes(nq),
    )
    const islem = HIZLI_ISLEMLER.filter(
      (s) => norm(s.baslik).includes(nq) || norm(s.alt).includes(nq),
    )
    const musteri = customers
      .filter((c) => norm(c.unvan).includes(nq))
      .slice(0, 12)
      .map<PaletOge>((c) => ({
        id: `m-${c.id}`,
        tip: 'musteri',
        baslik: c.unvan,
        alt: 'Müşteri kartı',
        to: `/musteriler/${c.id}`,
      }))
    const urun = urunler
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
    const firsat = deals
      .filter((d) => norm(d.title).includes(nq))
      .slice(0, 12)
      .map<PaletOge>((d) => ({
        id: `d-${d.id}`,
        tip: 'firsat',
        baslik: d.title,
        alt: 'Fırsatlar listesi',
        to: '/deals',
      }))

    return { sayfa, islem, musteri, urun, firsat }
  }, [q, customers, urunler, deals])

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
                {liste.islem.map((o) => (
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
          {liste.sayfa.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
                Sayfalar
              </p>
              <ul className="space-y-0.5">
                {liste.sayfa.map((o) => (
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
