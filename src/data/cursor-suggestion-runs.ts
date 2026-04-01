import type { SuggestionRun } from '../types/cursorSuggestions'

export const cursorSuggestionRunsSeed: SuggestionRun[] = [
  {
    id: 'run-001',
    runType: 'scheduled',
    triggeredAt: '2026-03-26T09:00:00.000Z',
    suggestionCount: 4,
    summary: 'WhatsApp ve mobil tarafta yeni firsatlar tespit edildi.',
  },
  {
    id: 'run-002',
    runType: 'scheduled',
    triggeredAt: '2026-03-26T14:00:00.000Z',
    suggestionCount: 3,
    summary: 'Harici sureclerde kurumsal gorunurlugu guclendirecek oneriler uretildi.',
  },
  {
    id: 'run-003',
    runType: 'scheduled',
    triggeredAt: '2026-03-26T20:00:00.000Z',
    suggestionCount: 5,
    summary: 'Sirket ici operasyon modulleri icin yeni gorev akislari onerildi.',
  },
  {
    id: 'run-004',
    runType: 'scheduled',
    triggeredAt: '2026-03-27T09:00:00.000Z',
    suggestionCount: 4,
    summary: 'Sektorel buyume alaninda bayi yonetimi ve saha tarafi one cikti.',
  },
  {
    id: 'run-005',
    runType: 'manual',
    triggeredAt: '2026-03-27T11:00:00.000Z',
    suggestionCount: 2,
    summary: 'Yatirimci sunumu icin hizli kazanım odakli oneri seti olusturuldu.',
  },
  {
    id: 'run-006',
    runType: 'scheduled',
    triggeredAt: '2026-03-27T14:00:00.000Z',
    suggestionCount: 4,
    summary: 'Finans ve depo tarafinda operasyonel olgunluk arttiracak maddeler cikti.',
  },
]
