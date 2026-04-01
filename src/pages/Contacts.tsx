import { useState } from 'react'
import { Modal } from '../components/Modal'
import { useCrm } from '../context/CrmContext'
import type { Contact } from '../types'
import { tarihFormatla } from '../lib/format'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
  crmTextAction,
  crmTextDanger,
} from '../ui/crmUi'

export function Contacts() {
  const {
    contacts,
    customers,
    addContact,
    updateContact,
    deleteContact,
    customerById,
  } = useCrm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [customerId, setCustomerId] = useState<string>('')
  const [notes, setNotes] = useState('')

  function openNew() {
    setEditing(null)
    setFirstName('')
    setLastName('')
    setEmail('')
    setPhone('')
    setCustomerId('')
    setNotes('')
    setModalOpen(true)
  }

  function openEdit(c: Contact) {
    setEditing(c)
    setFirstName(c.firstName)
    setLastName(c.lastName)
    setEmail(c.email)
    setPhone(c.phone)
    setCustomerId(c.customerId ?? c.companyId ?? '')
    setNotes(c.notes)
    setModalOpen(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return
    const mid = customerId || null
    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      companyId: mid,
      customerId: mid,
      notes: notes.trim(),
    }
    if (editing) {
      updateContact(editing.id, payload)
    } else {
      addContact(payload)
    }
    setModalOpen(false)
  }

  const sorted = [...contacts].sort((a, b) => {
    const an = `${a.lastName} ${a.firstName}`
    const bn = `${b.lastName} ${b.firstName}`
    return an.localeCompare(bn, 'tr')
  })

  const musteriSecenek = [...customers].sort((a, b) =>
    a.unvan.localeCompare(b.unvan, 'tr'),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={crmPageTitle}>Kişiler</h1>
          <p className={crmPageDesc}>İletişim kişileri ve notlar.</p>
        </div>
        <button type="button" onClick={openNew} className={crmPrimaryBtn}>
          Kişi ekle
        </button>
      </div>

      <div className={`${crmTableWrap} overflow-x-auto`}>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3 font-medium">Ad</th>
              <th className="px-4 py-3 font-medium">E-posta</th>
              <th className="px-4 py-3 font-medium">Telefon</th>
              <th className="px-4 py-3 font-medium">Müşteri</th>
              <th className="px-4 py-3 font-medium">Eklenme</th>
              <th className="px-4 py-3 text-right font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Kayıt yok. Kişi ekleyerek başlayın.
                </td>
              </tr>
            ) : (
              sorted.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-[#fafbfc]">
                  <td className="px-4 py-3 font-medium text-crm-text">
                    {c.firstName} {c.lastName}
                  </td>
                  <td className="px-4 py-3 text-crm-text">{c.email}</td>
                  <td className="px-4 py-3 text-crm-muted">
                    {c.phone || '—'}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {customerById(c.customerId ?? c.companyId)?.unvan ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {tarihFormatla(c.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className={`mr-3 ${crmTextAction}`}
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(`${c.firstName} ${c.lastName} silinsin mi?`)
                        )
                          deleteContact(c.id)
                      }}
                      className={crmTextDanger}
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Kişiyi düzenle' : 'Yeni kişi'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={crmLabel}>Ad *</label>
              <input
                className={crmInput}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={crmLabel}>Soyad *</label>
              <input
                className={crmInput}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className={crmLabel}>E-posta *</label>
            <input
              type="email"
              className={crmInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={crmLabel}>Telefon</label>
            <input
              className={crmInput}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className={crmLabel}>Müşteri kartı</label>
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
          <div>
            <label className={crmLabel}>Notlar</label>
            <textarea
              className={`${crmInput} min-h-[80px] resize-y`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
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
