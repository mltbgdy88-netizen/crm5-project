import { useState } from 'react'
import { Modal } from '../components/Modal'
import { useCrm } from '../context/CrmContext'
import type { Deal, DealStage } from '../types'
import { DEAL_STAGE_LABELS } from '../types'
import { tutarFormatla } from '../lib/format'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTextDanger,
} from '../ui/crmUi'

const STAGES: DealStage[] = [
  'lead',
  'qualified',
  'proposal',
  'won',
  'lost',
]

export function Deals() {
  const {
    deals,
    customers,
    contacts,
    addDeal,
    updateDeal,
    deleteDeal,
    setDealStage,
    customerById,
    contactById,
  } = useCrm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Deal | null>(null)

  const [title, setTitle] = useState('')
  const [value, setValue] = useState('')
  const [stage, setStage] = useState<DealStage>('lead')
  const [contactId, setContactId] = useState('')
  const [customerId, setCustomerId] = useState('')

  function openNew() {
    setEditing(null)
    setTitle('')
    setValue('')
    setStage('lead')
    setContactId('')
    setCustomerId('')
    setModalOpen(true)
  }

  function openEdit(d: Deal) {
    setEditing(d)
    setTitle(d.title)
    setValue(String(d.value))
    setStage(d.stage)
    setContactId(d.contactId ?? '')
    setCustomerId(d.customerId ?? d.companyId ?? '')
    setModalOpen(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const num = Number(value.replace(/\s/g, '').replace(',', '.')) || 0
    const mid = customerId || null
    const payload = {
      title: title.trim(),
      value: num,
      stage,
      contactId: contactId || null,
      companyId: mid,
      customerId: mid,
    }
    if (editing) {
      updateDeal(editing.id, payload)
    } else {
      addDeal(payload)
    }
    setModalOpen(false)
  }

  const contactOptions = [...contacts].sort((a, b) =>
    `${a.lastName} ${a.firstName}`.localeCompare(
      `${b.lastName} ${b.firstName}`,
      'tr',
    ),
  )
  const musteriSecenek = [...customers].sort((a, b) =>
    a.unvan.localeCompare(b.unvan, 'tr'),
  )

  const kartIc =
    'rounded-xl border border-crm-border bg-white p-3 shadow-sm transition-shadow hover:shadow-md'

  const sutunBaslik =
    'flex items-center border-b border-crm-border bg-[#fafbfc] px-3 py-2.5'

  const selectMini =
    'mt-0.5 w-full rounded-lg border border-crm-border bg-white px-2 py-1.5 text-xs text-crm-text shadow-sm'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={crmPageTitle}>Fırsatlar</h1>
          <p className={crmPageDesc}>
            Satış aşamalarına göre sütunlu pano görünümü.
          </p>
        </div>
        <button type="button" onClick={openNew} className={crmPrimaryBtn}>
          Fırsat ekle
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {STAGES.map((s) => {
          const columnDeals = deals.filter((d) => d.stage === s)
          return (
            <div
              key={s}
              className={`flex w-72 shrink-0 flex-col ${crmCard} overflow-hidden p-0`}
            >
              <div className={sutunBaslik}>
                <span className="text-sm font-semibold text-crm-text">
                  {DEAL_STAGE_LABELS[s]}
                </span>
                <span className="ml-2 rounded-full bg-[#e8f5f6] px-2 py-0.5 text-xs font-medium text-[#237078]">
                  {columnDeals.length}
                </span>
              </div>
              <div className="flex max-h-[min(70vh,520px)] flex-col gap-2 overflow-y-auto bg-crm-canvas/50 p-2">
                {columnDeals.length === 0 ? (
                  <p className="px-1 py-6 text-center text-xs text-crm-muted">
                    Boş
                  </p>
                ) : (
                  columnDeals.map((d) => {
                    const kisi = contactById(d.contactId)
                    const mus = customerById(d.customerId ?? d.companyId)
                    return (
                      <div key={d.id} className={kartIc}>
                        <button
                          type="button"
                          onClick={() => openEdit(d)}
                          className="w-full text-left"
                        >
                          <p className="font-medium text-crm-text">{d.title}</p>
                          <p className="mt-1 text-sm font-semibold tabular-nums text-[#237078]">
                            {tutarFormatla(d.value)}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-crm-muted">
                            {kisi
                              ? `${kisi.firstName} ${kisi.lastName}`
                              : 'Kişi yok'}
                            {' · '}
                            {mus?.unvan ?? 'Müşteri yok'}
                          </p>
                        </button>
                        <label className="mt-2 block text-[10px] font-semibold uppercase tracking-wide text-crm-muted">
                          Aşama
                        </label>
                        <select
                          className={selectMini}
                          value={d.stage}
                          onChange={(e) =>
                            setDealStage(d.id, e.target.value as DealStage)
                          }
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              {DEAL_STAGE_LABELS[st]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`"${d.title}" silinsin mi?`))
                              deleteDeal(d.id)
                          }}
                          className={`mt-2 ${crmTextDanger}`}
                        >
                          Sil
                        </button>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Fırsatı düzenle' : 'Yeni fırsat'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={crmLabel}>Başlık *</label>
            <input
              className={crmInput}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label className={crmLabel}>Tutar (₺)</label>
            <input
              type="number"
              min={0}
              step={1}
              className={crmInput}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div>
            <label className={crmLabel}>Aşama</label>
            <select
              className={crmInput}
              value={stage}
              onChange={(e) => setStage(e.target.value as DealStage)}
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {DEAL_STAGE_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={crmLabel}>Kişi</label>
            <select
              className={crmInput}
              value={contactId}
              onChange={(e) => setContactId(e.target.value)}
            >
              <option value="">— Seçin —</option>
              {contactOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={crmLabel}>Müşteri</label>
            <select
              className={crmInput}
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">— Seçin —</option>
              {musteriSecenek.map((mu) => (
                <option key={mu.id} value={mu.id}>
                  {mu.unvan}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={crmGhostBtn}
            >
              İptal
            </button>
            <button type="submit" className={crmPrimaryBtn}>
              Kaydet
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
