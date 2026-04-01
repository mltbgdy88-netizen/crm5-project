import { getCategoryProgress } from '../utils/projectMeter'
import type { ProjectMeterItem } from '../types/projectMeter'
import type { CursorSuggestion, SuggestionRun } from '../types/cursorSuggestions'
import {
  createMockSuggestionsFromWeakAreas,
  createMonetizationSuggestions,
  createStrategicGrowthSuggestions,
} from '../utils/cursorSuggestions'

export function generateSuggestionsFromProjectData(
  projectItems: ProjectMeterItem[],
): CursorSuggestion[] {
  return [
    ...createMockSuggestionsFromWeakAreas(projectItems),
    ...createStrategicGrowthSuggestions(projectItems),
    ...createMonetizationSuggestions(projectItems),
  ]
}

export function simulateScheduledSuggestionRun(
  projectItems: ProjectMeterItem[],
  existingSuggestions: CursorSuggestion[],
): { newSuggestions: CursorSuggestion[]; run: SuggestionRun } {
  const now = new Date()
  const auto = generateSuggestionsFromProjectData(projectItems)
  const fresh = auto.filter(
    (s) => !existingSuggestions.some((ex) => ex.title.toLowerCase() === s.title.toLowerCase()),
  )

  const weakest = getCategoryProgress(projectItems)
    .slice()
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 2)
    .map((c) => c.category)
    .join(', ')

  return {
    newSuggestions: fresh,
    run: {
      id: `run-${now.getTime()}`,
      runType: 'manual',
      triggeredAt: now.toISOString(),
      suggestionCount: fresh.length,
      summary:
        fresh.length > 0
          ? `Zayif alan taramasi tamamlandi. Yeni oneriler: ${weakest || 'genel proje alanlari'}.`
          : 'Tarama tamamlandi. Yeni tekrar etmeyen oneri bulunamadi.',
    },
  }
}

export function convertSuggestionToTask(suggestion: CursorSuggestion): CursorSuggestion {
  const now = new Date().toISOString()
  return {
    ...suggestion,
    status: 'converted_to_task',
    updated_at: now,
    note: suggestion.note
      ? `${suggestion.note} | Goreve cevrildi: ${now}`
      : `Goreve cevrildi: ${now}`,
  }
}
