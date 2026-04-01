import type { CursorSuggestionStats } from '../../types/cursorSuggestions'
import { crmCard } from '../../ui/crmUi'

function formatDateTime(v: string | null): string {
  if (!v) return '-'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('tr-TR')
}

export function CursorSuggestionsStats({ stats }: { stats: CursorSuggestionStats }) {
  const cards = [
    { label: 'Bekleyen oneriler', value: `${stats.pendingCount}` },
    { label: 'Onaylanan oneriler', value: `${stats.approvedCount}` },
    { label: 'Goreve cevrilen', value: `${stats.convertedCount}` },
    { label: 'Son tarama', value: formatDateTime(stats.lastRunAt) },
    { label: 'Yuksek oncelik', value: `${stats.highPriorityCount}` },
    { label: 'Yuksek etki', value: `${stats.highImpactCount}` },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <article key={card.label} className={`${crmCard} p-4`}>
          <p className="text-xs uppercase tracking-wide text-crm-muted">{card.label}</p>
          <p className="mt-2 text-xl font-semibold text-crm-text">{card.value}</p>
        </article>
      ))}
    </div>
  )
}
