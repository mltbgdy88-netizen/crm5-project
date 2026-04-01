import type {
  ProjectMeterArea,
  ProjectMeterCategoryProgress,
  ProjectMeterItem,
  ProjectMeterPriority,
  ProjectMeterStatus,
  ProjectMeterStatusCounts,
} from '../types/projectMeter'

const PRIORITY_ORDER: Record<ProjectMeterPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

const clampPercent = (v: number): number => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0))

const toTime = (value: string): number => {
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function getTotalWeight(items: ProjectMeterItem[]): number {
  return items.reduce((sum, item) => sum + (item.weight || 0), 0)
}

export function getCompletedWeight(items: ProjectMeterItem[]): number {
  return items.reduce((sum, item) => sum + (item.status === 'done' ? item.weight : 0), 0)
}

export function getOverallProgress(items: ProjectMeterItem[]): number {
  const total = getTotalWeight(items)
  if (total === 0) return 0
  return clampPercent((getCompletedWeight(items) / total) * 100)
}

export function getAreaProgress(items: ProjectMeterItem[], area: ProjectMeterArea): number {
  const scoped = items.filter((item) => item.area === area)
  const total = getTotalWeight(scoped)
  if (total === 0) return 0
  return clampPercent((getCompletedWeight(scoped) / total) * 100)
}

export function getCountsByStatus(items: ProjectMeterItem[]): ProjectMeterStatusCounts {
  const base: ProjectMeterStatusCounts = {
    done: 0,
    in_progress: 0,
    new_idea: 0,
    external_pending: 0,
    eliminated: 0,
  }
  for (const item of items) {
    if (item.status in base) base[item.status as ProjectMeterStatus] += 1
  }
  return base
}

export function getCategoryProgress(items: ProjectMeterItem[]): ProjectMeterCategoryProgress[] {
  const grouped = new Map<string, ProjectMeterCategoryProgress>()
  for (const item of items) {
    const current = grouped.get(item.category) ?? {
      category: item.category || 'Diger',
      totalWeight: 0,
      doneWeight: 0,
      percent: 0,
      totalCount: 0,
      doneCount: 0,
    }
    current.totalWeight += item.weight
    current.totalCount += 1
    if (item.status === 'done') {
      current.doneWeight += item.weight
      current.doneCount += 1
    }
    grouped.set(item.category, current)
  }
  return [...grouped.values()]
    .map((g) => ({
      ...g,
      percent: g.totalWeight === 0 ? 0 : clampPercent((g.doneWeight / g.totalWeight) * 100),
    }))
    .sort((a, b) => b.percent - a.percent || b.totalWeight - a.totalWeight)
}

export function getProjectDurationInDays(projectStartDate: string): number {
  const start = toTime(projectStartDate)
  if (start === 0) return 0
  const now = Date.now()
  const days = Math.floor((now - start) / (1000 * 60 * 60 * 24))
  return Math.max(0, days)
}

export function getLatestCompleted(items: ProjectMeterItem[], limit = 10): ProjectMeterItem[] {
  return items
    .filter((i) => i.status === 'done')
    .sort((a, b) => toTime(b.updated_at) - toTime(a.updated_at))
    .slice(0, Math.max(0, limit))
}

export function getLatestIdeas(items: ProjectMeterItem[], limit = 10): ProjectMeterItem[] {
  return items
    .filter((i) => i.status === 'new_idea')
    .sort((a, b) => toTime(b.created_at) - toTime(a.created_at))
    .slice(0, Math.max(0, limit))
}

export function getTopCriticalTasks(items: ProjectMeterItem[], limit = 5): ProjectMeterItem[] {
  return items
    .filter((i) => i.status === 'in_progress' || i.status === 'external_pending')
    .sort((a, b) => {
      const p = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]
      if (p !== 0) return p
      const w = b.weight - a.weight
      if (w !== 0) return w
      return toTime(b.updated_at) - toTime(a.updated_at)
    })
    .slice(0, Math.max(0, limit))
}

export function getMotivationMessage(items: ProjectMeterItem[]): string {
  const progress = getOverallProgress(items)
  const topCategory = getCategoryProgress(items)[0]
  const topLabel = topCategory ? `${topCategory.category} alani ivme kazandi` : 'temel iskelet olusuyor'
  if (progress < 20) return `Iskelet kuruluyor, temel taslar yerlesiyor. ${topLabel}.`
  if (progress < 50) return `Cekirdek yapi gucleniyor, sistem gorunur hale geliyor. ${topLabel}.`
  if (progress < 75) return `Urun olgunlasiyor, entegrasyon ve detay katmanlari sekilleniyor. ${topLabel}.`
  return `Hedefe yaklasildi, son rotuslar ve dis katmanlar tamamlaniyor. ${topLabel}.`
}
