import type { ProjectMeterItem } from '../types/projectMeter'
import type {
  CursorSuggestion,
  CursorSuggestionPriority,
  CursorSuggestionStats,
  CursorSuggestionStatus,
  SuggestionRun,
} from '../types/cursorSuggestions'
import { getCategoryProgress } from './projectMeter'

const PRIORITY_ORDER: Record<CursorSuggestionPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

const toTime = (v: string): number => {
  const t = Date.parse(v)
  return Number.isNaN(t) ? 0 : t
}

export const getPendingSuggestionsCount = (suggestions: CursorSuggestion[]): number =>
  suggestions.filter((s) => s.status === 'pending_review').length

export const getApprovedSuggestionsCount = (suggestions: CursorSuggestion[]): number =>
  suggestions.filter((s) => s.status === 'approved').length

export const getConvertedSuggestionsCount = (suggestions: CursorSuggestion[]): number =>
  suggestions.filter((s) => s.status === 'converted_to_task').length

export const getHighPrioritySuggestions = (suggestions: CursorSuggestion[]): CursorSuggestion[] =>
  suggestions.filter((s) => s.priority === 'high' || s.priority === 'critical')

export const getHighImpactSuggestions = (suggestions: CursorSuggestion[]): CursorSuggestion[] =>
  suggestions.filter((s) => s.impact === 'high')

export const getLatestSuggestions = (
  suggestions: CursorSuggestion[],
  limit = 10,
): CursorSuggestion[] =>
  [...suggestions]
    .sort((a, b) => toTime(b.created_at) - toTime(a.created_at))
    .slice(0, Math.max(limit, 0))

export const getTopImpactSuggestions = (
  suggestions: CursorSuggestion[],
  limit = 6,
): CursorSuggestion[] =>
  [...suggestions]
    .filter((s) => s.impact === 'high')
    .sort((a, b) => {
      const p = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]
      if (p !== 0) return p
      return toTime(b.updated_at) - toTime(a.updated_at)
    })
    .slice(0, Math.max(limit, 0))

export const getTopOpportunities = (
  suggestions: CursorSuggestion[],
  limit = 6,
): CursorSuggestion[] =>
  getTopImpactSuggestions(suggestions, limit).filter((s) => s.status !== 'rejected')

export const getSuggestionsByStatus = (
  suggestions: CursorSuggestion[],
  status: CursorSuggestionStatus,
): CursorSuggestion[] => suggestions.filter((s) => s.status === status)

export const getSuggestionsByPriority = (
  suggestions: CursorSuggestion[],
  priority: CursorSuggestionPriority,
): CursorSuggestion[] => suggestions.filter((s) => s.priority === priority)

export const getSuggestionsGroupedByType = (
  suggestions: CursorSuggestion[],
): Record<string, CursorSuggestion[]> =>
  suggestions.reduce<Record<string, CursorSuggestion[]>>((acc, s) => {
    acc[s.suggestionType] ??= []
    acc[s.suggestionType].push(s)
    return acc
  }, {})

export const getSuggestionsGroupedByCategory = (
  suggestions: CursorSuggestion[],
): Record<string, CursorSuggestion[]> =>
  suggestions.reduce<Record<string, CursorSuggestion[]>>((acc, s) => {
    acc[s.category] ??= []
    acc[s.category].push(s)
    return acc
  }, {})

export const getSectorSuggestions = (suggestions: CursorSuggestion[]): CursorSuggestion[] =>
  suggestions.filter((s) => s.suggestionType === 'sector' || s.suggestionType === 'growth')

export const getCursorCapabilitiesSuggestions = (suggestions: CursorSuggestion[]): CursorSuggestion[] =>
  suggestions.filter((s) =>
    ['feature', 'integration', 'ux', 'operations', 'automation', 'research'].includes(
      s.suggestionType,
    ),
  )

export const getSuggestionSummaryStats = (
  suggestions: CursorSuggestion[],
  runs: SuggestionRun[],
): CursorSuggestionStats => ({
  pendingCount: getPendingSuggestionsCount(suggestions),
  approvedCount: getApprovedSuggestionsCount(suggestions),
  convertedCount: getConvertedSuggestionsCount(suggestions),
  highPriorityCount: getHighPrioritySuggestions(suggestions).length,
  highImpactCount: getHighImpactSuggestions(suggestions).length,
  lastRunAt: runs.length
    ? [...runs].sort((a, b) => toTime(b.triggeredAt) - toTime(a.triggeredAt))[0].triggeredAt
    : null,
})

export const createMockSuggestionsFromWeakAreas = (
  projectItems: ProjectMeterItem[],
): CursorSuggestion[] => {
  const weak = getCategoryProgress(projectItems).filter((c) => c.percent < 35).slice(0, 3)
  const now = new Date().toISOString()
  return weak.map((w, i) => ({
    id: `auto-weak-${Date.now()}-${i}`,
    title: `${w.category} alani icin hizli guclendirme paketi`,
    category: w.category,
    suggestionType: w.category.toLowerCase().includes('mobil') ? 'integration' : 'operations',
    status: 'pending_review',
    priority: 'high',
    impact: 'high',
    effort: 'medium',
    source: 'scheduled_scan',
    created_at: now,
    updated_at: now,
    summary: `${w.category} kategorisinde ilerleme dusuk gorunuyor (%${w.percent.toFixed(0)}).`,
    reason: 'Stratejik ama zayif ilerleyen alan tespit edildi.',
    recommendedAction: `${w.category} icin 2 haftalik mini sprint planla ve kritik akislari tamamla.`,
    area: 'cursor',
    tags: ['weak-area', 'scheduled'],
  }))
}

export const createStrategicGrowthSuggestions = (
  projectItems: ProjectMeterItem[],
): CursorSuggestion[] => {
  const hasSector = projectItems.some((i) => i.category === 'Sektorel Buyume' && i.status !== 'done')
  if (!hasSector) return []
  const now = new Date().toISOString()
  return [
    {
      id: `auto-growth-${Date.now()}`,
      title: 'Sektorel paketler icin dikey demo paketi hazirlanabilir',
      category: 'Sektorel Buyume',
      suggestionType: 'growth',
      status: 'pending_review',
      priority: 'high',
      impact: 'high',
      effort: 'small',
      source: 'scheduled_scan',
      created_at: now,
      updated_at: now,
      summary: 'Yapi market, dekorasyon ve bayi agi odakli 3 demo seti cikabilir.',
      reason: 'Sektorel buyume pipeline anlatimini hizlandirir.',
      recommendedAction: 'Dikey bazli demo check-list olustur.',
      area: 'hybrid',
      tags: ['growth', 'sector'],
    },
  ]
}

export const createMonetizationSuggestions = (
  projectItems: ProjectMeterItem[],
): CursorSuggestion[] => {
  const hasBayi = projectItems.some((i) => i.category.includes('Bayi') || i.title.toLowerCase().includes('bayi'))
  if (!hasBayi) return []
  const now = new Date().toISOString()
  return [
    {
      id: `auto-money-${Date.now()}`,
      title: 'Bayi risk ve performans paketi premium plana alinabilir',
      category: 'Tahsilat ve Finans',
      suggestionType: 'monetization',
      status: 'pending_review',
      priority: 'critical',
      impact: 'high',
      effort: 'medium',
      source: 'scheduled_scan',
      created_at: now,
      updated_at: now,
      summary: 'Risk skorlama + bayi karsilastirma modulu paket degerini artirir.',
      reason: 'Finans ve dagitim acisindan dogrudan ROI alanı.',
      recommendedAction: 'Paket fark matrisi cikar ve fiyatlandirma test et.',
      area: 'cursor',
      tags: ['premium', 'finance'],
    },
  ]
}
