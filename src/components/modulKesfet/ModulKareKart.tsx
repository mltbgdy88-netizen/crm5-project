import { Link } from 'react-router-dom'
import type { ModulDurum, ModulKayit } from '../../lib/modulRegistry'
import { durumEtiket } from '../../lib/modulRegistry'

function durumBadgeClass(d: ModulDurum): string {
  switch (d) {
    case 'aktif':
      return 'bg-emerald-50 text-emerald-800 ring-emerald-200'
    case 'gelistirme':
      return 'bg-amber-50 text-amber-900 ring-amber-200'
    case 'yonlendirme':
      return 'bg-sky-50 text-sky-900 ring-sky-200'
    case 'ornek':
      return 'bg-slate-100 text-slate-700 ring-slate-200'
    case 'ic':
      return 'bg-violet-50 text-violet-900 ring-violet-200'
    default:
      return 'bg-crm-canvas text-crm-muted ring-crm-border'
  }
}

export function ModulKareKart({ m }: { m: ModulKayit }) {
  const gid = `mk-${m.id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const icerik = (
    <>
      <div
        className="relative flex min-h-[44%] flex-1 items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${m.gradyanFrom}, ${m.gradyanTo})`,
        }}
      >
        <span
          className="select-none text-5xl drop-shadow-sm transition group-hover:scale-105 sm:text-6xl"
          aria-hidden
        >
          {m.emoji}
        </span>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-20" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${gid})`} />
        </svg>
      </div>
      <div className="flex min-h-0 flex-col gap-1.5 border-t border-crm-border/80 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${durumBadgeClass(m.durum)}`}
          >
            {durumEtiket(m.durum)}
          </span>
        </div>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-crm-text sm:text-base">
          {m.baslik}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-crm-muted sm:text-[13px]">
          {m.aciklama}
        </p>
      </div>
    </>
  )

  const kartSinif =
    'group flex aspect-square max-w-full min-h-0 flex-col overflow-hidden rounded-xl border border-crm-border bg-crm-surface shadow-crm-sm transition hover:border-crm-brand/35 hover:shadow-crm-md focus-within:ring-2 focus-within:ring-crm-brand/25'

  if (m.path) {
    return (
      <Link to={m.path} draggable={false} className={kartSinif}>
        {icerik}
      </Link>
    )
  }

  return (
    <Link
      to={`/kesfet/yakinda/${m.id}`}
      draggable={false}
      className={kartSinif}
    >
      {icerik}
    </Link>
  )
}
