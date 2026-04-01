import { Link } from 'react-router-dom'
import type { AyarlarModulProfil } from '../lib/ayarlarModulProfil'
import { crmGhostBtn } from '../ui/crmUi'

/** Widget Center tarzı kare kart — üst renk bandı, başlık, kısa metin; modül yalnızca alttaki eylemle açılır */
export function AyarlarModulKareKart({
  to,
  path,
  p,
}: {
  to: string
  path: string
  p: AyarlarModulProfil
}) {
  const gid = `kart-${path.replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <div className="flex aspect-square max-w-full min-h-0 flex-col overflow-hidden rounded-xl border border-crm-border bg-crm-surface shadow-crm-sm transition hover:border-crm-brand/35 hover:shadow-crm-md">
      <div
        className="relative flex min-h-[42%] flex-1 items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${p.gradyanFrom}, ${p.gradyanTo})`,
        }}
      >
        <span
          className="select-none text-5xl drop-shadow-sm sm:text-6xl"
          aria-hidden
        >
          {p.emoji}
        </span>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-25" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${gid})`} />
        </svg>
      </div>
      <div className="flex min-h-0 flex-col gap-1 border-t border-crm-border/80 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-crm-text sm:text-base">
          {p.baslik}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-crm-muted sm:text-[13px]">
          {p.aciklama}
        </p>
      </div>
      <div className="mt-auto border-t border-crm-border/80 bg-crm-sidebar/30 p-3">
        <Link
          to={to}
          draggable={false}
          className={`${crmGhostBtn} flex w-full justify-center text-xs font-semibold hover:bg-crm-brand-soft hover:text-crm-brand`}
        >
          Modülü aç
        </Link>
      </div>
    </div>
  )
}
