import type { ProjectMeterItem, ProjectMeterPriority } from '../../types/projectMeter'
import { crmCard } from '../../ui/crmUi'

function priorityBadge(priority: ProjectMeterPriority): string {
  if (priority === 'critical') return 'bg-[#fff1f1] text-[#b42318] border-[#ffd5d2]'
  if (priority === 'high') return 'bg-[#fff8eb] text-[#b54708] border-[#ffe3b5]'
  if (priority === 'medium') return 'bg-[#f5f8ff] text-[#175cd3] border-[#dbe7ff]'
  return 'bg-[#f6f7f8] text-[#475467] border-[#e4e7ec]'
}

export function ProjectMeterCriticalTasks({ items }: { items: ProjectMeterItem[] }) {
  return (
    <section className={`${crmCard} p-5`}>
      <h2 className="text-base font-semibold text-crm-text">Siradaki en kritik 5 is</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">Kritik liste su an bos.</p>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-xl border border-crm-border bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${priorityBadge(item.priority)}`}
                >
                  {item.priority}
                </span>
                <span className="rounded-full bg-[#eef7ff] px-2 py-0.5 text-[11px] font-medium text-[#1b5faa]">
                  agirlik {item.weight}
                </span>
                <span className="rounded-full bg-[#eef4f8] px-2 py-0.5 text-[11px] font-medium text-[#355069]">
                  {item.area}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-crm-text">{item.title}</p>
              <p className="mt-1 text-xs text-crm-muted">{item.category}</p>
              {item.note ? <p className="mt-2 text-xs text-[#516074]">{item.note}</p> : null}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
