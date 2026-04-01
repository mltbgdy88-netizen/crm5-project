import { crmCard } from '../../ui/crmUi'

export function ProjectMeterHero({ progress }: { progress: number }) {
  return (
    <section
      className={`${crmCard} relative overflow-hidden border-[#d7eaf1] bg-gradient-to-br from-white via-[#f5fbff] to-[#eef7ff] p-6`}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#8ec5ff]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-[#9fe6d8]/30 blur-3xl" />
      <div className="relative z-10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5c6f86]">Is akis metresi</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-5xl font-semibold tracking-tight text-[#1d2f4a]">{progress.toFixed(1)}%</p>
            <p className="mt-2 text-sm text-[#51657f]">
              Proje yasiyor, ilerliyor ve her sprintte daha somut hale geliyor.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#5f7692]">
            <span>🕯️ Odak</span>
            <span>⏳ Ritim</span>
            <span>💡 Ivmelenme</span>
          </div>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/90 ring-1 ring-[#d5e4ef]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#237078] via-[#4f9dad] to-[#7cb9ff] transition-all"
            style={{ width: `${Math.max(2, progress)}%` }}
          />
        </div>
      </div>
    </section>
  )
}
