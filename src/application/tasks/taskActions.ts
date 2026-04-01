import type { CrmData, Gorev, GorevAyar, GorevNot } from '../../types'

export function addGorevData(
  d: CrmData,
  p: Omit<Gorev, 'id' | 'createdAt' | 'updatedAt'>,
  createId: () => string,
  nowIso: string,
  mergeWithVade: (data: CrmData, ekstra: Gorev[]) => Gorev[],
): { data: CrmData; gorev: Gorev } {
  const gorev: Gorev = {
    ...p,
    id: createId(),
    createdAt: nowIso,
    updatedAt: nowIso,
  }
  return {
    data: {
      ...d,
      gorevler: mergeWithVade(d, [gorev]),
    },
    gorev,
  }
}

export function updateGorevData(
  d: CrmData,
  id: string,
  p: Partial<Gorev>,
  nowIso: string,
  mergeWithVade: (data: CrmData, ekstra: Gorev[]) => Gorev[],
): { data: CrmData; bildirimMetni: string | null } {
  const eski = d.gorevler.find((x) => x.id === id)
  const bildirimMetni =
    d.gorevAyar.durumBildirimi && eski && p.durum && p.durum !== eski.durum
      ? `${eski.baslik.slice(0, 48)} -> ${p.durum}`
      : null

  const gorevler = d.gorevler.map((g) => {
    if (g.id !== id) return g
    const next: Gorev = { ...g, ...p, updatedAt: nowIso }
    if (p.durum !== undefined) {
      if (p.durum === 'tamamlandi') next.tamamlanmaTarihi = nowIso
      else next.tamamlanmaTarihi = null
    }
    return next
  })

  const data = {
    ...d,
    gorevler: mergeWithVade({ ...d, gorevler }, []),
  }
  return { data, bildirimMetni }
}

export function deleteGorevData(d: CrmData, id: string): CrmData {
  return {
    ...d,
    gorevler: d.gorevler.filter((g) => g.id !== id),
  }
}

export function gorevNotEkleData(
  d: CrmData,
  gorevId: string,
  not: Omit<GorevNot, 'id' | 'createdAt'>,
  createId: () => string,
  nowIso: string,
): CrmData {
  const n: GorevNot = { ...not, id: createId(), createdAt: nowIso }
  return {
    ...d,
    gorevler: d.gorevler.map((g) =>
      g.id !== gorevId
        ? g
        : { ...g, ekipNotlari: [n, ...g.ekipNotlari], updatedAt: nowIso },
    ),
  }
}

export function gorevAyarGuncelleData(
  d: CrmData,
  a: Partial<GorevAyar>,
): CrmData {
  return {
    ...d,
    gorevAyar: { ...d.gorevAyar, ...a },
  }
}
