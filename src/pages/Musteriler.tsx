import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal } from '../components/Modal'
import { useCrm } from '../context/CrmContext'
import { yeniMusteriCekirdek } from '../lib/musteriDefaults'
import {
  MUSTERI_SICAKLIK_LABEL,
  MUSTERI_SINIF_LABEL,
  MUSTERI_TIPI_LABEL,
  YASAM_ASAMASI_LABEL,
} from '../types'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
  crmTableHead,
  crmTableWrap,
  crmTextDanger,
} from '../ui/crmUi'

export function Musteriler() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const baslangicAra = (state as { baslangicAra?: string } | null)?.baslangicAra
  const { customers, deleteCustomer, addCustomer } = useCrm()
  const [modalOpen, setModalOpen] = useState(false)
  const [yeniUnvan, setYeniUnvan] = useState('')
  const [q, setQ] = useState('')
  const [tipFiltre, setTipFiltre] = useState<string>('')
  const [sicakFiltre, setSicakFiltre] = useState<string>('')

  useEffect(() => {
    const s = baslangicAra?.trim()
    if (!s) return
    setQ(s)
    navigate('/musteriler', { replace: true, state: {} })
  }, [baslangicAra, navigate])

  const filtreli = useMemo(() => {
    return customers.filter((m) => {
      const metin = `${m.unvan} ${m.segment} ${m.etiketler.join(' ')}`.toLowerCase()
      if (q && !metin.includes(q.toLowerCase())) return false
      if (tipFiltre && m.musteriTipi !== tipFiltre) return false
      if (sicakFiltre && m.sicaklik !== sicakFiltre) return false
      return true
    })
  }, [customers, q, tipFiltre, sicakFiltre])

  const sorted = [...filtreli].sort((a, b) =>
    a.unvan.localeCompare(b.unvan, 'tr'),
  )

  function yeniKayit(e: React.FormEvent) {
    e.preventDefault()
    if (!yeniUnvan.trim()) return
    const cekirdek = yeniMusteriCekirdek(yeniUnvan.trim())
    const m = addCustomer(cekirdek)
    setModalOpen(false)
    setYeniUnvan('')
    navigate(`/musteriler/${m.id}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={crmPageTitle}>Müşteriler</h1>
          <p className={crmPageDesc}>
            Müşteri kartı, segment, vergi, yetkili ve adres yönetimi — CRM omurgası.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={crmPrimaryBtn}
        >
          Yeni müşteri
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm">
        <div className="min-w-[180px] flex-1">
          <label className={crmLabel}>Ara</label>
          <input
            className={crmInput}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ünvan, segment, etiket…"
          />
        </div>
        <div className="w-40">
          <label className={crmLabel}>Müşteri tipi</label>
          <select
            className={crmInput}
            value={tipFiltre}
            onChange={(e) => setTipFiltre(e.target.value)}
          >
            <option value="">Tümü</option>
            {Object.entries(MUSTERI_TIPI_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="w-36">
          <label className={crmLabel}>Sıcaklık</label>
          <select
            className={crmInput}
            value={sicakFiltre}
            onChange={(e) => setSicakFiltre(e.target.value)}
          >
            <option value="">Tümü</option>
            {Object.entries(MUSTERI_SICAKLIK_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className={`${crmGhostBtn} mt-5`}
          onClick={() => {
            setQ('')
            setTipFiltre('')
            setSicakFiltre('')
          }}
        >
          Sıfırla
        </button>
      </div>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3 font-medium">Ünvan</th>
              <th className="px-4 py-3 font-medium">Tip</th>
              <th className="px-4 py-3 font-medium">Segment</th>
              <th className="px-4 py-3 font-medium">Sınıf</th>
              <th className="px-4 py-3 font-medium">Sıcaklık</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-4 py-3 font-medium">Yaşam</th>
              <th className="px-4 py-3 text-right font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Henüz müşteri kaydı yok. Yeni müşteri ekleyin.
                </td>
              </tr>
            ) : (
              sorted.map((m) => (
                <tr
                  key={m.id}
                  className="transition-colors hover:bg-[#fafbfc]"
                >
                  <td className="px-4 py-3">
                    <Link
                      to={`/musteriler/${m.id}`}
                      className="font-medium text-[#237078] hover:underline"
                    >
                      {m.unvan}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {MUSTERI_TIPI_LABEL[m.musteriTipi]}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {m.segment || '—'}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {MUSTERI_SINIF_LABEL[m.siniflandirma]}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {MUSTERI_SICAKLIK_LABEL[m.sicaklik]}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-crm-text">
                    {m.riskSkoru}
                  </td>
                  <td className="px-4 py-3 text-crm-muted">
                    {YASAM_ASAMASI_LABEL[m.yasamAsamasi]}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/musteriler/${m.id}`}
                      className="mr-3 text-sm font-medium text-[#237078] hover:underline"
                    >
                      Kart
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `"${m.unvan}" silinsin mi? İlişkili kişi ve fırsatlarda müşteri bağlantısı kalkar.`,
                          )
                        )
                          deleteCustomer(m.id)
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
        title="Yeni müşteri"
      >
        <form onSubmit={yeniKayit} className="space-y-4">
          <div>
            <label className={crmLabel}>Ünvan / ticari unvan *</label>
            <input
              className={crmInput}
              value={yeniUnvan}
              onChange={(e) => setYeniUnvan(e.target.value)}
              required
              autoFocus
              placeholder="Ör. ABC Yapı Market Ltd. Şti."
            />
          </div>
          <p className="text-xs text-crm-muted">
            Kayıttan sonra kart üzerinden vergi, yetkili, adres ve özet bilgilerini
            doldurabilirsiniz.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={crmGhostBtn}
            >
              İptal
            </button>
            <button type="submit" className={crmPrimaryBtn}>
              Oluştur ve karta git
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
