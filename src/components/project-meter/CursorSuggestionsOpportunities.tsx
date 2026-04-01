import type { CursorSuggestion } from '../../types/cursorSuggestions'
import { crmCard } from '../../ui/crmUi'

function OpportunityBlock({
  title,
  items,
}: {
  title: string
  items: CursorSuggestion[]
}) {
  return (
    <section className={`${crmCard} p-5`}>
      <h3 className="text-base font-semibold text-crm-text">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">Bu alanda oneri yok.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((s) => (
            <li key={s.id} className="rounded-lg border border-crm-border bg-[#f9fcff] p-3">
              <p className="text-sm font-medium text-crm-text">{s.title}</p>
              <p className="mt-1 text-xs text-crm-muted">
                {s.category} · {s.priority} · impact:{s.impact}
              </p>
              <p className="mt-1 text-xs text-[#526176]">{s.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function CursorSuggestionsOpportunities({
  topOpportunities,
  sectorSuggestions,
}: {
  topOpportunities: CursorSuggestion[]
  sectorSuggestions: CursorSuggestion[]
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <OpportunityBlock title="En Guclu Firsatlar" items={topOpportunities} />
      <OpportunityBlock title="Sektorel ve Buyume Firsatlari" items={sectorSuggestions} />
    </div>
  )
}
