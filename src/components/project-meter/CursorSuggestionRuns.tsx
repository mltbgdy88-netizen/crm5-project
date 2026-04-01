import type { SuggestionRun } from '../../types/cursorSuggestions'
import { crmCard } from '../../ui/crmUi'

function formatDate(v: string): string {
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('tr-TR')
}

export function CursorSuggestionRuns({ runs }: { runs: SuggestionRun[] }) {
  return (
    <section className={`${crmCard} p-5`}>
      <h3 className="text-base font-semibold text-crm-text">Tarama Gecmisi</h3>
      <div className="mt-3 space-y-2">
        {runs.map((run) => (
          <article key={run.id} className="rounded-lg border border-crm-border bg-[#fbfdff] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-crm-text">{formatDate(run.triggeredAt)}</p>
              <span className="rounded-full bg-[#eef3f7] px-2 py-0.5 text-[11px] font-medium text-[#475467]">
                {run.runType}
              </span>
            </div>
            <p className="mt-1 text-xs text-crm-muted">Oneri sayisi: {run.suggestionCount}</p>
            <p className="mt-1 text-xs text-[#526176]">{run.summary}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
