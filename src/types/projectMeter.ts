export const PROJECT_METER_STATUS = [
  'done',
  'in_progress',
  'new_idea',
  'external_pending',
  'eliminated',
] as const

export type ProjectMeterStatus = (typeof PROJECT_METER_STATUS)[number]

export const PROJECT_METER_AREA = ['cursor', 'external'] as const
export type ProjectMeterArea = (typeof PROJECT_METER_AREA)[number]

export const PROJECT_METER_PRIORITY = [
  'low',
  'medium',
  'high',
  'critical',
] as const
export type ProjectMeterPriority = (typeof PROJECT_METER_PRIORITY)[number]

export type ProjectMeterWeight = 1 | 2 | 3

export type ProjectMeterItem = {
  id: string
  title: string
  category: string
  status: ProjectMeterStatus
  area: ProjectMeterArea
  weight: ProjectMeterWeight
  priority: ProjectMeterPriority
  created_at: string
  updated_at: string
  note?: string
}

export type ProjectMeterCategoryProgress = {
  category: string
  totalWeight: number
  doneWeight: number
  percent: number
  totalCount: number
  doneCount: number
}

export type ProjectMeterStatusCounts = Record<ProjectMeterStatus, number>
