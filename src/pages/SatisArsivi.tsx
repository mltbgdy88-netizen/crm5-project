import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import {
  crmPageDesc,
  crmPageTitle,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'

export function SatisArsivi() {
  const { satislar, customers, updateSatis, depoIslemleri, satisiDepoyaGonder } =
    useCrm()
  const sirali = useMemo(
    () =>
      [...satislar].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [satislar],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Satış arşivi</h1>
        <p className={crmPageDesc}>
          Tekliften dönen satışlar, belge numarası ve temsilci bazlı kayıt.
          Yazdırma: tarayıcıdan PDF kaydı.
        </p>
      </div>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Satış no</th>
              <th className="px-4 py-3">Tarih</th>
              <th className="px-4 py-3">Müşteri</th>
              <th className="px-4 py-3">Temsilci</th>
              <th className="px-4 py-3">Teklif</th>
              <th className="px-4 py-3">Vade</th>
              <th className="px-4 py-3 text-right">Ödenen</th>
              <th className="px-4 py-3">Ödeme</th>
              <th className="px-4 py-3 text-center">Fatura</th>
              <th className="px-4 py-3 text-right">Toplam</th>
              <th className="px-4 py-3">Depo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {sirali.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Satış yok. Teklif ekranından “Satış oluştur” kullanın.
                </td>
              </tr>
            ) : (
              sirali.map((s) => {
                const m = customers.find((c) => c.id === s.musteriId)
                const depoAktif = depoIslemleri.find(
                  (d) =>
                    d.satisId === s.id &&
                    d.durum !== 'teslim_edildi' &&
                    d.durum !== 'iptal',
                )
                return (
                  <tr key={s.id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 font-mono font-medium">
                      {s.satisNo}
                    </td>
                    <td className="px-4 py-3 text-crm-muted">
                      {tarihFormatla(s.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {m ? (
                        <Link
                          className="text-[#237078] hover:underline"
                          to={`/musteriler/${m.id}`}
                        >
                          {m.unvan}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-crm-muted">
                      {s.saticiAdi || '—'}
                    </td>
                    <td className="px-4 py-3 text-crm-muted">
                      {s.teklifId ? (
                        <Link
                          to={`/teklifler/${s.teklifId}`}
                          className="text-[#237078] hover:underline"
                        >
                          Bağlantı
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-crm-muted">
                      {tarihFormatla(s.vadeTarihi)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-crm-muted">
                      {tutarFormatla(s.odenenTutar)}
                    </td>
                    <td className="px-4 py-3 text-xs text-crm-muted">
                      {s.odemeDurumu === 'bekliyor' && 'Açık'}
                      {s.odemeDurumu === 'kismi' && 'Kısmi'}
                      {s.odemeDurumu === 'tamam' && 'Kapandı'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={s.faturalandi}
                        onChange={(e) =>
                          updateSatis(s.id, { faturalandi: e.target.checked })
                        }
                        title="Faturalandı"
                        aria-label="Faturalandı"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {tutarFormatla(s.genelToplam)}
                    </td>
                    <td className="px-4 py-3">
                      {depoAktif ? (
                        <Link
                          className="text-[#237078] hover:underline"
                          to={`/depo/${depoAktif.id}`}
                        >
                          {depoAktif.depoFisNo}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="text-xs font-medium text-[#237078] hover:underline"
                          onClick={() => satisiDepoyaGonder(s.id)}
                        >
                          Depoya al
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
