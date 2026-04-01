import { crmCard } from '../../ui/crmUi'

type StatItem = { label: string; value: string; tone?: 'default' | 'teal' | 'blue' }

function toneClass(tone: StatItem['tone']) {
  if (tone === 'teal') return 'text-[#1f7a6a]'
  if (tone === 'blue') return 'text-[#1d4f9e]'
  return 'text-crm-text'
}

export function ProjectMeterStats({ items }: { items: StatItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article key={item.label} className={`${crmCard} p-4`}>
          <p className="text-xs uppercase tracking-wide text-crm-muted">{item.label}</p>
          <p className={`mt-2 text-2xl font-semibold ${toneClass(item.tone)}`}>{item.value}</p>
        </article>
      ))}
    </div>
  )
}
