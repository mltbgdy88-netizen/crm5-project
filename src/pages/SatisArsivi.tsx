import { Fragment, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  aktifRezervToplamiUrunIcin,
  kullanilabilirStokHesapla,
  rezervFizikselStokuAsiyor,
} from '../application/inventory/kullanilabilirStok'
import { tarihFormatla, tutarFormatla } from '../lib/format'
import { urunToplamStok } from '../lib/urunYardim'
import type { SalesOrder } from '../types'
import {
  crmPageDesc,
  crmPageTitle,
  crmTableHead,
  crmTableWrap,
} from '../ui/crmUi'

const SIPARIS_KAYNAK_ETIKET: Record<SalesOrder['source'], string> = {
  manuel: 'Manuel / teklif',
  hizli_satis: 'Hızlı satış',
  whatsapp: 'WhatsApp',
}

export function SatisArsivi() {
  const {
    satislar,
    salesOrders,
    stockReservations,
    deliveryNotes,
    paymentAllocations,
    tahsilatlar,
    urunler,
    customers,
    updateSatis,
    depoIslemleri,
    satisiDepoyaGonder,
  } = useCrm()
  const [searchParams] = useSearchParams()
  const sadeceFaturaBekliyor = searchParams.get('fatura') === 'bekliyor'
  const [acikSatisId, setAcikSatisId] = useState<string | null>(null)
  const siparisSatisIdIle = useMemo(() => {
    const m = new Map<string, SalesOrder>()
    for (const o of salesOrders) {
      if (!m.has(o.legacySatisId)) m.set(o.legacySatisId, o)
    }
    return m
  }, [salesOrders])
  /** Sipariş (gölge) id → aktif rezerv satır sayısı ve miktar toplamı */
  const rezervSiparisBazinda = useMemo(() => {
    const m = new Map<string, { satir: number; miktar: number }>()
    for (const r of stockReservations) {
      if (r.durum !== 'aktif') continue
      const cur = m.get(r.salesOrderId) ?? { satir: 0, miktar: 0 }
      m.set(r.salesOrderId, {
        satir: cur.satir + 1,
        miktar: cur.miktar + r.miktar,
      })
    }
    return m
  }, [stockReservations])
  const teslimSatisBazinda = useMemo(() => {
    const m = new Map<
      string,
      { noteNo: string; status: string; createdAt: string; deliveredAt: string; satir: number; miktar: number }
    >()
    for (const n of deliveryNotes) {
      const toplam = n.lines.reduce((t, x) => t + x.miktar, 0)
      const mevcut = m.get(n.legacySatisId)
      if (!mevcut || new Date(n.createdAt).getTime() > new Date(mevcut.createdAt).getTime()) {
        m.set(n.legacySatisId, {
          noteNo: n.deliveryNo,
          status: n.status,
          createdAt: n.createdAt,
          deliveredAt: n.deliveredAt,
          satir: n.lines.length,
          miktar: toplam,
        })
      }
    }
    return m
  }, [deliveryNotes])
  const allocationSatisBazinda = useMemo(() => {
    const byTahsilat = new Map(tahsilatlar.map((t) => [t.id, t]))
    const m = new Map<
      string,
      { toplam: number; kayitSayisi: number; sonCreatedAt: string; sonSource: string; sonFisRef: string }
    >()
    for (const a of paymentAllocations) {
      const key = a.legacySatisId
      if (!key) continue
      const fis = byTahsilat.get(a.tahsilatId)
      const ref = fis ? `${fis.fisNo}` : a.tahsilatId
      const cur = m.get(key)
      if (!cur) {
        m.set(key, {
          toplam: a.allocatedAmount,
          kayitSayisi: 1,
          sonCreatedAt: a.createdAt,
          sonSource: a.source,
          sonFisRef: ref,
        })
        continue
      }
      const dahaYeni =
        new Date(a.createdAt).getTime() > new Date(cur.sonCreatedAt).getTime()
      m.set(key, {
        toplam: cur.toplam + a.allocatedAmount,
        kayitSayisi: cur.kayitSayisi + 1,
        sonCreatedAt: dahaYeni ? a.createdAt : cur.sonCreatedAt,
        sonSource: dahaYeni ? a.source : cur.sonSource,
        sonFisRef: dahaYeni ? ref : cur.sonFisRef,
      })
    }
    return m
  }, [paymentAllocations, tahsilatlar])

  const sirali = useMemo(
    () =>
      [...satislar].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [satislar],
  )

  const gorunenSatislar = useMemo(() => {
    if (!sadeceFaturaBekliyor) return sirali
    return sirali.filter((s) => !s.faturalandi)
  }, [sirali, sadeceFaturaBekliyor])

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Satış arşivi</h1>
        <p className={crmPageDesc}>
          Tekliften dönen satışlar, belge numarası ve temsilci bazlı kayıt.
          Yazdırma: tarayıcıdan PDF kaydı. Satış numarasına tıklayınca sipariş
          omurgası özeti açılır (varsa). Açık özet içinde stok rezervi ve teslim
          fişi bilgisi yalnızca okunur gösterge olarak yer alır.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-crm-muted">Fatura:</span>
          <Link
            to="/satis-arsivi"
            className={`rounded-lg border px-3 py-1.5 font-medium transition ${
              !sadeceFaturaBekliyor
                ? 'border-[#237078] bg-[#e8f5f6] text-[#1a5c63]'
                : 'border-crm-border bg-white text-crm-muted hover:bg-[#fafbfc]'
            }`}
          >
            Tümü
          </Link>
          <Link
            to="/satis-arsivi?fatura=bekliyor"
            className={`rounded-lg border px-3 py-1.5 font-medium transition ${
              sadeceFaturaBekliyor
                ? 'border-amber-400 bg-amber-50 text-amber-950'
                : 'border-crm-border bg-white text-crm-muted hover:bg-[#fafbfc]'
            }`}
          >
            Yalnızca faturalanmamış
          </Link>
        </div>
        {sadeceFaturaBekliyor ? (
          <p className="mt-2 text-xs text-crm-muted">
            Fatura sütununda “Bekliyor” olan satışlar listelenir; işaretleyerek
            faturalandı olarak kaydedebilirsiniz.
          </p>
        ) : null}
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
              <th
                className="px-4 py-3 text-center"
                title="Fatura durumu: işaretleyerek faturalandı kaydedin"
              >
                Fatura
              </th>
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
            ) : gorunenSatislar.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-12 text-center text-crm-muted"
                >
                  Bu filtreye uygun satış yok (tüm satışlar faturalandı
                  görünüyor).
                </td>
              </tr>
            ) : (
              gorunenSatislar.map((s) => {
                const m = customers.find((c) => c.id === s.musteriId)
                const depoAktif = depoIslemleri.find(
                  (d) =>
                    d.satisId === s.id &&
                    d.durum !== 'teslim_edildi' &&
                    d.durum !== 'iptal',
                )
                const siparis = siparisSatisIdIle.get(s.id)
                const teslimOzet = teslimSatisBazinda.get(s.id)
                const allocationOzet = allocationSatisBazinda.get(s.id)
                const rezOzet = siparis
                  ? rezervSiparisBazinda.get(siparis.id)
                  : undefined
                return (
                  <Fragment key={s.id}>
                  <tr className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 font-mono font-medium">
                      <button
                        type="button"
                        className="text-left text-[#237078] hover:underline"
                        onClick={() =>
                          setAcikSatisId((id) => (id === s.id ? null : s.id))
                        }
                        aria-expanded={acikSatisId === s.id}
                        title="Sipariş özetini aç / kapa"
                      >
                        {s.satisNo}
                      </button>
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
                      <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:justify-center sm:gap-2">
                        <input
                          type="checkbox"
                          checked={s.faturalandi}
                          onChange={(e) =>
                            updateSatis(s.id, {
                              faturalandi: e.target.checked,
                            })
                          }
                          title={
                            s.faturalandi
                              ? 'Faturalandı — işareti kaldırırsanız bekliyor olur'
                              : 'Faturalandı olarak işaretle'
                          }
                          aria-label={
                            s.faturalandi
                              ? 'Faturalandı, işareti kaldır'
                              : 'Faturalandı olarak işaretle'
                          }
                          className="rounded border-crm-border"
                        />
                        <span
                          className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            s.faturalandi
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          {s.faturalandi ? 'Faturalandı' : 'Bekliyor'}
                        </span>
                      </div>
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
                  {acikSatisId === s.id && (
                    <tr className="bg-[#fafbfc]">
                      <td
                        colSpan={11}
                        className="border-t border-crm-border px-4 py-3 text-sm"
                      >
                        {siparis ? (
                          <div className="space-y-1 text-crm-muted">
                            <p className="font-medium text-[#1a1a1a]">
                              Sipariş özeti (salt okunur)
                            </p>
                            <p>
                              <span className="text-crm-muted">Sipariş ID:</span>{' '}
                              <span className="font-mono text-xs">
                                {siparis.id}
                              </span>
                            </p>
                            <p>
                              <span className="text-crm-muted">Kaynak:</span>{' '}
                              {SIPARIS_KAYNAK_ETIKET[siparis.source]}
                            </p>
                            <p>
                              <span className="text-crm-muted">Kalem sayısı:</span>{' '}
                              {siparis.kalemler.length}
                            </p>
                            <p className="tabular-nums">
                              <span className="text-crm-muted">Ara toplam:</span>{' '}
                              {tutarFormatla(siparis.araToplam)}
                              {' · '}
                              <span className="text-crm-muted">KDV:</span>{' '}
                              {tutarFormatla(siparis.kdvTutari)}
                              {' · '}
                              <span className="text-crm-muted">Genel toplam:</span>{' '}
                              {tutarFormatla(siparis.genelToplam)}
                            </p>
                            <p className="text-xs">
                              <span className="text-crm-muted">
                                Stok rezervi (bilgi, aktif):
                              </span>{' '}
                              {rezOzet && rezOzet.satir > 0
                                ? `${rezOzet.satir} satır · toplam miktar ${rezOzet.miktar}`
                                : 'kayıt yok'}
                            </p>
                            <p className="text-xs">
                              <span className="text-crm-muted">
                                Teslim fişi (sistem özeti):
                              </span>{' '}
                              {teslimOzet
                                ? `${teslimOzet.noteNo} · ${teslimOzet.status} · ${tarihFormatla(teslimOzet.createdAt)}${teslimOzet.deliveredAt ? ` · teslim ${tarihFormatla(teslimOzet.deliveredAt)}` : ''} · ${teslimOzet.satir} satır / ${teslimOzet.miktar} miktar`
                                : 'kayıt yok'}
                            </p>
                            <p className="text-xs">
                              <span className="text-crm-muted">
                                Tahsilatın bağlandığı sipariş (bilgi):
                              </span>{' '}
                              {allocationOzet
                                ? `ref ${allocationOzet.sonFisRef} · toplam ${tutarFormatla(allocationOzet.toplam)} · son ${tarihFormatla(allocationOzet.sonCreatedAt)} · kaynak ${allocationOzet.sonSource} · ${allocationOzet.kayitSayisi} kayıt`
                                : 'kayıt yok'}
                            </p>
                            {siparis.kalemler.length > 0 && (
                              <div className="text-xs">
                                <p className="text-crm-muted">
                                  Kullanılabilir stok (bilgi; fiziksel − tüm aktif
                                  rezerv):
                                </p>
                                <ul className="mt-0.5 list-inside list-disc space-y-0.5">
                                  {siparis.kalemler.map((ln) => {
                                    const u = urunler.find(
                                      (x) => x.id === ln.urunId,
                                    )
                                    const fiz = u ? urunToplamStok(u) : 0
                                    const rt = aktifRezervToplamiUrunIcin(
                                      stockReservations,
                                      ln.urunId,
                                    )
                                    const kul = kullanilabilirStokHesapla(
                                      fiz,
                                      rt,
                                    )
                                    const asim = rezervFizikselStokuAsiyor(
                                      fiz,
                                      rt,
                                    )
                                    return (
                                      <li
                                        key={ln.id}
                                        className="tabular-nums text-crm-muted"
                                      >
                                        <span className="font-mono text-[#1a1a1a]">
                                          {u ? u.kod : 'Ürün?'}
                                        </span>
                                        : {kul}
                                        {u ? ` ${u.birim}` : ''}
                                        {asim && (
                                          <span className="text-amber-800">
                                            {' '}
                                            (rezerv stoku aşıyor)
                                          </span>
                                        )}
                                      </li>
                                    )
                                  })}
                                </ul>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-crm-muted">
                            Bu satış için ek sipariş özeti yok (eşleşme veya eski
                            kayıt). Satış satırı aynı şekilde kullanılabilir.
                          </p>
                        )}
                      </td>
                    </tr>
                  )}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
