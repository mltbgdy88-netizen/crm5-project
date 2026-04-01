import { useEffect, useState } from 'react'
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { crmCard } from '../ui/crmUi'

export type DraggableFrameId = string

export type DraggableFrameDef = {
  id: DraggableFrameId
  /** İçerik */
  children: React.ReactNode
  /** Ek sınıf — akışkan grid hücresi */
  className?: string
}

function SortableFrame({
  id,
  children,
  className = '',
}: {
  id: DraggableFrameId
  children: React.ReactNode
  className?: string
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`min-h-0 min-w-0 touch-none ${isDragging ? 'z-10 opacity-95' : ''} ${className}`}
    >
      <div
        className={`${crmCard} flex h-full min-h-0 flex-col overflow-hidden border-crm-border/90 shadow-crm-sm`}
      >
        <div
          className="flex cursor-grab items-center gap-2 border-b border-crm-border/80 bg-crm-sidebar/50 px-3 py-2 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <span
            className="select-none text-crm-muted"
            aria-hidden
            title="Sürükleyerek yer değiştir"
          >
            ⋮⋮
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wide text-crm-muted">
            Çerçeve
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-1">{children}</div>
      </div>
    </div>
  )
}

export function persistedIdListRead(
  key: string,
  varsayilan: string[],
): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return varsayilan
    const p = JSON.parse(raw) as unknown
    if (!Array.isArray(p) || p.some((x) => typeof x !== 'string')) return varsayilan
    const set = new Set(varsayilan)
    const filtre = (p as string[]).filter((id) => set.has(id))
    for (const id of varsayilan) {
      if (!filtre.includes(id)) filtre.push(id)
    }
    return filtre
  } catch {
    return varsayilan
  }
}

export function persistedIdListWrite(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    /* quota */
  }
}

/**
 * Sayfa içi çerçeveleri sürükle-bırak ile sıralar; CSS grid ile akışkan (auto-fit) yerleşim.
 */
export function FluidDraggableFrames({
  storageKey,
  frameIds,
  childrenById,
  className = '',
}: {
  storageKey: string
  frameIds: DraggableFrameId[]
  childrenById: Record<DraggableFrameId, React.ReactNode>
  className?: string
}) {
  const [order, setOrder] = useState<DraggableFrameId[]>(() =>
    persistedIdListRead(storageKey, frameIds),
  )

  useEffect(() => {
    setOrder(persistedIdListRead(storageKey, frameIds))
  }, [storageKey, frameIds])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    setOrder((prev) => {
      const oi = prev.indexOf(String(active.id))
      const ni = prev.indexOf(String(over.id))
      if (oi < 0 || ni < 0) return prev
      const next = arrayMove(prev, oi, ni)
      persistedIdListWrite(storageKey, next)
      return next
    })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={order} strategy={rectSortingStrategy}>
        <div
          className={`grid grid-cols-1 gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))] ${className}`}
        >
          {order.map((id) => (
            <SortableFrame key={id} id={id} className="min-w-0">
              {childrenById[id]}
            </SortableFrame>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
