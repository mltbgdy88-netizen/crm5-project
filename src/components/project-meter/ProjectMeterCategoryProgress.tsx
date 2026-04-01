import type { ProjectMeterCategoryProgress } from '../../types/projectMeter'
import { crmCard } from '../../ui/crmUi'

export function ProjectMeterCategoryProgressList({
  categories,
}: {
  categories: ProjectMeterCategoryProgress[]
}) {
  return (
    <section className={`${crmCard} p-5`}>
      <h2 className="text-base font-semibold text-crm-text">Kategori ilerleme alani</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {categories.map((c) => (
          <article key={c.category} className="rounded-xl border border-crm-border bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-crm-text">{c.category}</p>
              <p className="text-sm font-semibold text-[#1f6f78]">{c.percent.toFixed(0)}%</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eef3f7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2a7f88] to-[#7cb9ff]"
                style={{ width: `${Math.max(2, c.percent)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-crm-muted">
              {c.doneWeight} / {c.totalWeight} agirlik · {c.doneCount} / {c.totalCount} is
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
