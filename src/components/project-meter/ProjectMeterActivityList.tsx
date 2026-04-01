import type { ProjectMeterItem } from '../../types/projectMeter'
import { crmCard } from '../../ui/crmUi'

function formatDate(s: string): string {
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('tr-TR')
}

function ListBlock({ title, items }: { title: string; items: ProjectMeterItem[] }) {
  return (
    <section className={`${crmCard} p-5`}>
      <h3 className="text-sm font-semibold text-crm-text">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">Liste su an bos.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-crm-border bg-[#fafcfe] p-3">
              <p className="text-sm font-medium text-crm-text">{item.title}</p>
              <p className="mt-1 text-xs text-crm-muted">
                {item.category} · {formatDate(item.updated_at || item.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ProjectMeterActivityList({
  latestCompleted,
  latestIdeas,
}: {
  latestCompleted: ProjectMeterItem[]
  latestIdeas: ProjectMeterItem[]
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ListBlock title="Son tamamlanan 10 is" items={latestCompleted} />
      <ListBlock title="Son eklenen 10 fikir" items={latestIdeas} />
    </div>
  )
}
