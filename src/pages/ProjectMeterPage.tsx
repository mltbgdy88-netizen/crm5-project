import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { CursorCapabilitiesPanel } from '../components/project-meter/CursorCapabilitiesPanel'
import { CursorSuggestionRuns } from '../components/project-meter/CursorSuggestionRuns'
import { CursorSuggestionsHeader } from '../components/project-meter/CursorSuggestionsHeader'
import { CursorSuggestionsList } from '../components/project-meter/CursorSuggestionsList'
import { CursorSuggestionsOpportunities } from '../components/project-meter/CursorSuggestionsOpportunities'
import { CursorSuggestionsStats } from '../components/project-meter/CursorSuggestionsStats'
import { ProjectMeterActivityList } from '../components/project-meter/ProjectMeterActivityList'
import { ProjectMeterCategoryProgressList } from '../components/project-meter/ProjectMeterCategoryProgress'
import { ProjectMeterCriticalTasks } from '../components/project-meter/ProjectMeterCriticalTasks'
import { ProjectMeterHeader } from '../components/project-meter/ProjectMeterHeader'
import { ProjectMeterHero } from '../components/project-meter/ProjectMeterHero'
import { ProjectMeterMotivation } from '../components/project-meter/ProjectMeterMotivation'
import { ProjectMeterStats } from '../components/project-meter/ProjectMeterStats'
import { cursorSuggestionRunsSeed } from '../data/cursor-suggestion-runs'
import { cursorSuggestionsSeed } from '../data/cursor-suggestions-data'
import { PROJECT_START_DATE, projectMeterItems } from '../data/project-meter-data'
import { convertSuggestionToTask, simulateScheduledSuggestionRun } from '../services/cursorSuggestions'
import type { CursorSuggestionStatus } from '../types/cursorSuggestions'
import {
  acikDepoIsSayisi,
  onayBekleyenTeklifSayisi,
  son30GunSatisToplam,
} from '../lib/crmOzet'
import { tutarFormatla } from '../lib/format'
import { crmCard, crmLink } from '../ui/crmUi'
import {
  getCursorCapabilitiesSuggestions,
  getLatestSuggestions,
  getSectorSuggestions,
  getSuggestionSummaryStats,
  getTopOpportunities,
} from '../utils/cursorSuggestions'
import {
  getAreaProgress,
  getCategoryProgress,
  getCompletedWeight,
  getCountsByStatus,
  getLatestCompleted,
  getLatestIdeas,
  getMotivationMessage,
  getOverallProgress,
  getProjectDurationInDays,
  getTopCriticalTasks,
  getTotalWeight,
} from '../utils/projectMeter'

const PROJECT_METER_ACCESS_KEY = 'crm5-project-meter-access'

function StatSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={`${crmCard} h-24 animate-pulse bg-[#f7f9fb]`} />
      ))}
    </div>
  )
}

export function ProjectMeterPage() {
  const { satislar, teklifler, depoIslemleri } = useCrm()
  const crmCanli = useMemo(
    () => ({
      satis30: son30GunSatisToplam(satislar),
      onayTeklif: onayBekleyenTeklifSayisi(teklifler),
      depoAcik: acikDepoIsSayisi(depoIslemleri),
    }),
    [satislar, teklifler, depoIslemleri],
  )

  const [loading, setLoading] = useState(true)
  const [hasAccess, setHasAccess] = useState(true)
  const [suggestions, setSuggestions] = useState(cursorSuggestionsSeed)
  const [runs, setRuns] = useState(
    [...cursorSuggestionRunsSeed].sort(
      (a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime(),
    ),
  )

  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), 250)
    const raw = localStorage.getItem(PROJECT_METER_ACCESS_KEY)
    if (raw === '0') setHasAccess(false)
    return () => window.clearTimeout(id)
  }, [])

  const m = useMemo(() => {
    const items = projectMeterItems
    return {
      items,
      totalWeight: getTotalWeight(items),
      completedWeight: getCompletedWeight(items),
      overallProgress: getOverallProgress(items),
      cursorProgress: getAreaProgress(items, 'cursor'),
      externalProgress: getAreaProgress(items, 'external'),
      counts: getCountsByStatus(items),
      categories: getCategoryProgress(items),
      durationDays: getProjectDurationInDays(PROJECT_START_DATE),
      latestCompleted: getLatestCompleted(items, 10),
      latestIdeas: getLatestIdeas(items, 10),
      criticalTasks: getTopCriticalTasks(items, 5),
      motivation: getMotivationMessage(items),
    }
  }, [])

  const suggestionState = useMemo(() => {
    return {
      stats: getSuggestionSummaryStats(suggestions, runs),
      latest: getLatestSuggestions(suggestions, 10),
      top: getTopOpportunities(suggestions, 6),
      sector: getSectorSuggestions(suggestions).slice(0, 6),
      capabilities: getCursorCapabilitiesSuggestions(suggestions),
    }
  }, [suggestions, runs])

  function applySuggestionAction(id: string, nextStatus: CursorSuggestionStatus) {
    setSuggestions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        if (nextStatus === 'converted_to_task') return convertSuggestionToTask(s)
        return { ...s, status: nextStatus, updated_at: new Date().toISOString() }
      }),
    )
  }

  function handleRunNow() {
    const result = simulateScheduledSuggestionRun(m.items, suggestions)
    if (result.newSuggestions.length > 0) {
      setSuggestions((prev) => [...result.newSuggestions, ...prev])
    }
    setRuns((prev) =>
      [result.run, ...prev].sort(
        (a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime(),
      ),
    )
  }

  if (!hasAccess) {
    return (
      <div className={`${crmCard} p-6`}>
        <h1 className="text-xl font-semibold text-crm-text">Project meter erisimi kisitli</h1>
        <p className="mt-2 text-sm text-crm-muted">
          Bu ekran su an sadece yonetim/ic ekip icin acik. Gecici erisim gerekir.
        </p>
      </div>
    )
  }

  if (m.items.length === 0) {
    return (
      <div className={`${crmCard} p-6`}>
        <ProjectMeterHeader />
        <p className="mt-4 text-sm text-crm-muted">
          Veri yok. `project-meter-data.ts` dosyasina kayit ekleyince ekran otomatik dolacak.
        </p>
      </div>
    )
  }

  const topCategory = m.categories[0]
  const topCategoryLabel = topCategory
    ? `${topCategory.category} (%${topCategory.percent.toFixed(0)})`
    : 'Henüz kategori yok'

  return (
    <div className="space-y-6">
      <ProjectMeterHeader />
      <section className={`${crmCard} p-4`} aria-label="Canlı CRM özeti">
        <h2 className="text-sm font-semibold text-crm-text">Canlı CRM özeti</h2>
        <p className="mt-1 text-xs text-crm-muted">
          Üstteki göstergeler canlı CRM verinizden gelir. Aşağıdaki proje listesi bu
          ekrana özgüdür.
        </p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-crm-muted">Son 30 gün satış toplamı</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-crm-text">
              {tutarFormatla(crmCanli.satis30)}
            </dd>
          </div>
          <div>
            <dt className="text-crm-muted">Onay bekleyen teklif</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-crm-text">
              {crmCanli.onayTeklif}
            </dd>
          </div>
          <div>
            <dt className="text-crm-muted">Açık depo işi</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-crm-text">
              {crmCanli.depoAcik}
            </dd>
          </div>
        </dl>
      </section>
      <ProjectMeterHero progress={m.overallProgress} />

      {loading ? (
        <StatSkeleton />
      ) : (
        <>
          <ProjectMeterStats
            items={[
              { label: 'Genel ilerleme', value: `${m.overallProgress.toFixed(1)}%`, tone: 'teal' },
              { label: 'Cursor ilerleme', value: `${m.cursorProgress.toFixed(1)}%` },
              { label: 'Harici ilerleme', value: `${m.externalProgress.toFixed(1)}%` },
              { label: 'Gecen gun', value: `${m.durationDays} gun`, tone: 'blue' },
            ]}
          />
          <ProjectMeterStats
            items={[
              { label: 'Toplam is', value: `${m.items.length}` },
              { label: 'Tamamlanan', value: `${m.counts.done}` },
              { label: 'Aktif / yarim', value: `${m.counts.in_progress}` },
              { label: 'Yeni fikir', value: `${m.counts.new_idea}` },
              { label: 'Elenen', value: `${m.counts.eliminated}` },
              { label: 'Harici bekleyen', value: `${m.counts.external_pending}` },
              { label: 'Toplam puan', value: `${m.totalWeight}` },
              { label: 'Tamamlanan puan', value: `${m.completedWeight}` },
            ]}
          />
        </>
      )}

      <section className={`${crmCard} p-4`}>
        <p className="text-sm text-crm-muted">
          Güçlü alan: <span className="font-medium text-crm-text">{topCategoryLabel}</span>
        </p>
      </section>

      <ProjectMeterCategoryProgressList categories={m.categories} />
      <ProjectMeterActivityList latestCompleted={m.latestCompleted} latestIdeas={m.latestIdeas} />
      <ProjectMeterCriticalTasks items={m.criticalTasks} />
      <ProjectMeterMotivation message={m.motivation} />

      <CursorSuggestionsHeader onRunNow={handleRunNow} />
      <CursorSuggestionsStats stats={suggestionState.stats} />
      <CursorSuggestionsOpportunities
        topOpportunities={suggestionState.top}
        sectorSuggestions={suggestionState.sector}
      />
      <CursorSuggestionsList items={suggestionState.latest} onAction={applySuggestionAction} />
      <CursorCapabilitiesPanel items={suggestionState.capabilities} />
      <CursorSuggestionRuns runs={runs.slice(0, 8)} />

      <p className="text-xs text-crm-muted">
        Proje ve öneri listesi bu ekran için yerleşik veridir; CRM özeti yukarıda canlıdır.
        Ayarlar için{' '}
        <Link to="/ayarlar/kurumsal" className={crmLink}>
          Kurumsal yönetim
        </Link>
        .
      </p>
    </div>
  )
}
