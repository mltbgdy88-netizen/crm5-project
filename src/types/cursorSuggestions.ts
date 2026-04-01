import type { ProjectMeterArea } from './projectMeter'

export const CURSOR_SUGGESTION_TYPES = [
  'feature',
  'integration',
  'growth',
  'sector',
  'ux',
  'operations',
  'monetization',
  'presentation',
  'automation',
  'research',
] as const

export type CursorSuggestionType = (typeof CURSOR_SUGGESTION_TYPES)[number]

export const CURSOR_SUGGESTION_STATUS = [
  'pending_review',
  'approved',
  'rejected',
  'later',
  'converted_to_task',
] as const

export type CursorSuggestionStatus = (typeof CURSOR_SUGGESTION_STATUS)[number]

export const CURSOR_SUGGESTION_PRIORITY = ['low', 'medium', 'high', 'critical'] as const
export type CursorSuggestionPriority = (typeof CURSOR_SUGGESTION_PRIORITY)[number]

export const CURSOR_SUGGESTION_IMPACT = ['low', 'medium', 'high'] as const
export type CursorSuggestionImpact = (typeof CURSOR_SUGGESTION_IMPACT)[number]

export const CURSOR_SUGGESTION_EFFORT = ['small', 'medium', 'large'] as const
export type CursorSuggestionEffort = (typeof CURSOR_SUGGESTION_EFFORT)[number]

export const CURSOR_SUGGESTION_SOURCE = [
  'scheduled_scan',
  'manual_trigger',
  'strategic_review',
] as const
export type CursorSuggestionSource = (typeof CURSOR_SUGGESTION_SOURCE)[number]

export type CursorSuggestion = {
  id: string
  title: string
  category: string
  suggestionType: CursorSuggestionType
  status: CursorSuggestionStatus
  priority: CursorSuggestionPriority
  impact: CursorSuggestionImpact
  effort: CursorSuggestionEffort
  source: CursorSuggestionSource
  created_at: string
  updated_at: string
  summary: string
  reason: string
  recommendedAction: string
  relatedModule?: string
  area?: ProjectMeterArea | 'hybrid'
  tags?: string[]
  note?: string
}

export type SuggestionRun = {
  id: string
  runType: 'scheduled' | 'manual'
  triggeredAt: string
  suggestionCount: number
  summary: string
}

export type CursorSuggestionStats = {
  pendingCount: number
  approvedCount: number
  convertedCount: number
  highPriorityCount: number
  highImpactCount: number
  lastRunAt: string | null
}
