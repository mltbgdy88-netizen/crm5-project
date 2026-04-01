import { Link, Navigate, useParams } from 'react-router-dom'
import { ModulKareKart } from '../components/modulKesfet/ModulKareKart'
import {
  modulKategoriyeGore,
  modulKategoriSlugIle,
  modulTumListe,
} from '../lib/modulRegistry'
import { crmGhostBtn, crmPageDesc } from '../ui/crmUi'

export function ModulKesfetPage() {
  const { slug } = useParams<{ slug?: string }>()

  if (slug) {
    const kat = modulKategoriSlugIle(slug)
    if (!kat) return <Navigate to="/kesfet" replace />
  }

  const kategori = slug ? modulKategoriSlugIle(slug)! : null
  const liste = kategori
    ? modulKategoriyeGore(kategori.id)
    : modulTumListe()

  return (
    <div className="flex min-h-full flex-col bg-crm-canvas">
      <header className="sticky top-0 z-10 border-b border-crm-border bg-crm-surface/95 px-4 py-4 shadow-sm backdrop-blur-sm sm:px-8 sm:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <nav className="text-xs text-crm-muted" aria-label="İç gezinme">
              <Link to="/" className="text-[#237078] hover:underline">
                Ana Sayfa
              </Link>
              <span aria-hidden className="mx-1.5">
                /
              </span>
              <Link to="/kesfet" className="text-[#237078] hover:underline">
                Tüm modüller
              </Link>
              {kategori ? (
                <>
                  <span aria-hidden className="mx-1.5">
                    /
                  </span>
                  <span className="text-crm-text">{kategori.baslik}</span>
                </>
              ) : null}
            </nav>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-crm-text sm:text-3xl">
              {kategori ? kategori.baslik : 'Tüm modüller'}
            </h1>
            <p className={`${crmPageDesc} mt-1 max-w-3xl`}>
              {kategori
                ? kategori.aciklama
                : 'Çalışan, geliştirme aşamasındaki ve iç araçlar dahil kayıtlı modüller. Durum rozetleri bilgilendirme amaçlıdır.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {kategori ? (
              <Link to="/kesfet" className={crmGhostBtn}>
                Tümünü göster
              </Link>
            ) : null}
            <Link to="/" className={crmGhostBtn}>
              Ana Sayfaya dön
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 px-4 py-8 sm:px-8">
        {liste.length === 0 ? (
          <p className="rounded-xl border border-dashed border-crm-border bg-crm-surface px-6 py-12 text-center text-sm text-crm-muted">
            Bu grupta listelenecek modül yok.
          </p>
        ) : (
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns:
                'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
            }}
          >
            {liste.map((m) => (
              <ModulKareKart key={m.id} m={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
