import type { CursorSuggestion } from '../../types/cursorSuggestions'
import { crmCard } from '../../ui/crmUi'

const areaLabel = (v?: CursorSuggestion['area']): string => {
  if (v === 'cursor') return 'cursor'
  if (v === 'external') return 'external'
  return 'hybrid'
}

export function CursorCapabilitiesPanel({ items }: { items: CursorSuggestion[] }) {
  return (
    <section className={`${crmCard} p-5`}>
      <h3 className="text-base font-semibold text-crm-text">Cursor&apos;un Yapabilecekleri</h3>
      <p className="mt-1 text-sm text-crm-muted">
        Gelistirilebilir ekranlar, veri modeli duzenleri, otomasyon akislari ve raporlama
        kurulumlari bu panelde gorevlesebilir sekilde listelenir.
      </p>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {items.slice(0, 8).map((s) => (
          <article key={s.id} className="rounded-xl border border-crm-border bg-white p-4">
            <p className="text-sm font-semibold text-crm-text">{s.title}</p>
            <p className="mt-1 text-xs text-crm-muted">{s.category}</p>
            <p className="mt-2 text-xs text-[#4f5f74]">Neden yapilabilir: {s.reason}</p>
            <p className="mt-1 text-xs text-[#4f5f74]">Beklenen cikti: {s.recommendedAction}</p>
            <p className="mt-2 text-xs text-crm-muted">
              Uygulama tipi: {areaLabel(s.area)} · Beklenen etki: {s.impact} · Gorevlesebilir:{' '}
              {s.status === 'rejected' ? 'hayir' : 'evet'}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
