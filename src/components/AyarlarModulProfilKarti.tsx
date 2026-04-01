import type { AyarlarModulProfil } from '../lib/ayarlarModulProfil'

export function AyarlarModulProfilKarti({
  p,
  gradientId,
}: {
  p: AyarlarModulProfil
  /** Benzersiz SVG gradient id (ör. ayarlar path segmenti) */
  gradientId: string
}) {
  const gid = `ayarlar-grad-${gradientId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl shadow-md ring-2 ring-crm-border/30">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          aria-hidden
        >
          <defs>
            <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={p.gradyanFrom} />
              <stop offset="100%" stopColor={p.gradyanTo} />
            </linearGradient>
          </defs>
          <rect width="100" height="100" rx="22" fill={`url(#${gid})`} />
          <text
            x="50"
            y="58"
            textAnchor="middle"
            fontSize="40"
            dominantBaseline="middle"
          >
            {p.emoji}
          </text>
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold tracking-tight text-crm-text sm:text-xl">
          {p.baslik}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-crm-muted">
          {p.aciklama}
        </p>
      </div>
    </div>
  )
}
