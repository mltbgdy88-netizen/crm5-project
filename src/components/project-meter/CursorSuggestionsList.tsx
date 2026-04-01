import type { CursorSuggestion, CursorSuggestionStatus } from '../../types/cursorSuggestions'
import { crmCard, crmGhostBtn } from '../../ui/crmUi'

function statusClass(status: CursorSuggestionStatus): string {
  if (status === 'approved') return 'bg-[#ecfdf3] text-[#027a48] border-[#a6f4c5]'
  if (status === 'rejected') return 'bg-[#fff1f1] text-[#b42318] border-[#ffd5d2]'
  if (status === 'later') return 'bg-[#f4f7ff] text-[#175cd3] border-[#dbe7ff]'
  if (status === 'converted_to_task') return 'bg-[#eefaf6] text-[#0f766e] border-[#b8ece0]'
  return 'bg-[#fff8ea] text-[#9a5b00] border-[#ffe1b3]'
}

function tinyBadge(txt: string) {
  return (
    <span className="rounded-full bg-[#f2f4f7] px-2 py-0.5 text-[11px] font-medium text-[#475467]">
      {txt}
    </span>
  )
}

function formatDate(v: string): string {
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('tr-TR')
}

export function CursorSuggestionsList({
  items,
  onAction,
}: {
  items: CursorSuggestion[]
  onAction: (id: string, nextStatus: CursorSuggestionStatus) => void
}) {
  return (
    <section className={`${crmCard} p-5`}>
      <h3 className="text-base font-semibold text-crm-text">Son oneriler</h3>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {items.map((s) => (
          <article key={s.id} className="rounded-xl border border-crm-border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-crm-text">{s.title}</p>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${statusClass(s.status)}`}
              >
                {s.status}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tinyBadge(s.category)}
              {tinyBadge(s.suggestionType)}
              {tinyBadge(`priority:${s.priority}`)}
              {tinyBadge(`impact:${s.impact}`)}
              {tinyBadge(`effort:${s.effort}`)}
            </div>
            <p className="mt-3 text-sm text-[#475467]">{s.summary}</p>
            <p className="mt-2 text-xs text-crm-muted">
              Onerilen aksiyon: <span className="font-medium">{s.recommendedAction}</span>
            </p>
            <p className="mt-1 text-xs text-crm-muted">Olusturma: {formatDate(s.created_at)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={crmGhostBtn} onClick={() => onAction(s.id, 'approved')}>
                Onayla
              </button>
              <button type="button" className={crmGhostBtn} onClick={() => onAction(s.id, 'rejected')}>
                Reddet
              </button>
              <button type="button" className={crmGhostBtn} onClick={() => onAction(s.id, 'later')}>
                Sonra Bak
              </button>
              <button
                type="button"
                className="rounded-lg bg-[#1f7a6a] px-3 py-2 text-sm font-semibold text-white hover:bg-[#196557]"
                onClick={() => onAction(s.id, 'converted_to_task')}
              >
                Goreve Cevir
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
