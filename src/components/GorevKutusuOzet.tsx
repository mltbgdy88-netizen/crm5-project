import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  aktifOrgKullanicisi,
  orgYonetimOku,
  ORG_YONETIM_GUNCELLENDI,
} from '../lib/orgYonetimiDepolama'
import {
  bugunYapilacaklar,
  GOREV_FILTRE_ATANAN_STATE_KEY,
  gorevAcik,
  gorevAtananAktifKullaniciylaEslesir,
} from '../lib/gorevYardim'
import { GOREV_DURUM_LABEL, GOREV_ONCELIK_LABEL } from '../types'
import { crmCard, crmGhostBtn, crmTableHead } from '../ui/crmUi'

function segBtn(aktif: boolean) {
  return aktif
    ? 'rounded-md bg-crm-accent px-2.5 py-1 text-xs font-semibold text-crm-text shadow-sm'
    : 'rounded-md px-2.5 py-1 text-xs font-medium text-crm-muted hover:bg-crm-canvas hover:text-crm-text'
}

export function GorevKutusuOzet() {
  const { gorevler } = useCrm()
  const [orgV, setOrgV] = useState(0)
  const [benimOdak, setBenimOdak] = useState(true)

  useEffect(() => {
    const fn = () => setOrgV((x) => x + 1)
    window.addEventListener(ORG_YONETIM_GUNCELLENDI, fn)
    window.addEventListener('storage', fn)
    return () => {
      window.removeEventListener(ORG_YONETIM_GUNCELLENDI, fn)
      window.removeEventListener('storage', fn)
    }
  }, [])

  const org = useMemo(() => orgYonetimOku(), [orgV])
  const aktif = aktifOrgKullanicisi(org)

  const bugunHam = useMemo(() => bugunYapilacaklar(gorevler), [gorevler])

  const bugun = useMemo(() => {
    if (!benimOdak || !aktif?.ad) return bugunHam
    return bugunHam.filter((g) =>
      gorevAtananAktifKullaniciylaEslesir(g, aktif.ad),
    )
  }, [bugunHam, benimOdak, aktif?.ad])

  const acikToplam = useMemo(() => {
    const acik = gorevler.filter(gorevAcik)
    if (!benimOdak || !aktif?.ad) return acik.length
    return acik.filter((g) => gorevAtananAktifKullaniciylaEslesir(g, aktif.ad))
      .length
  }, [gorevler, benimOdak, aktif?.ad])

  return (
    <div className={`${crmCard} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-crm-border bg-[#fafbfc] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-crm-text">Görev kutusu</h2>
          <p className="text-xs text-crm-muted">
            {benimOdak && aktif?.ad
              ? `Benim odak · Bugün: ${bugun.length} · Açık (bana atanan): ${acikToplam}`
              : `Bugün: ${bugun.length} · Açık toplam: ${acikToplam}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-crm-border bg-crm-surface p-0.5 text-xs">
            <button
              type="button"
              className={segBtn(benimOdak)}
              onClick={() => setBenimOdak(true)}
            >
              Benim görevlerim
            </button>
            <button
              type="button"
              className={segBtn(!benimOdak)}
              onClick={() => setBenimOdak(false)}
            >
              Tümü
            </button>
          </div>
          <Link to="/gorevler" className={crmGhostBtn}>
            Görevler
          </Link>
          {aktif?.ad ? (
            <Link
              to="/gorevler"
              replace
              state={{ [GOREV_FILTRE_ATANAN_STATE_KEY]: aktif.ad }}
              className={crmGhostBtn}
              title="Görevler sayfasında atanan filtresini doldurur"
            >
              Listem
            </Link>
          ) : null}
        </div>
      </div>
      {benimOdak && aktif?.ad && bugun.length === 0 && bugunHam.length > 0 ? (
        <p className="border-b border-crm-border px-4 py-2 text-xs text-crm-muted">
          Bugünkü satırlar arasında size atanan yok; &quot;Tümü&quot; ile
          herkesi görebilirsiniz.
        </p>
      ) : null}
      {bugun.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-crm-muted">
          {benimOdak && aktif?.ad
            ? 'Bugün için son tarihli veya hatırlatmalı açık görev yok (size atanan).'
            : 'Bugün için son tarihli veya hatırlatmalı açık görev yok.'}
        </p>
      ) : (
        <div className="max-h-[220px] overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className={crmTableHead}>
              <tr>
                <th className="px-4 py-2">Görev</th>
                <th className="px-4 py-2">Öncelik</th>
                <th className="px-4 py-2">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {bugun.slice(0, 8).map((g) => (
                <tr key={g.id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-2">
                    <Link
                      to="/gorevler"
                      className="font-medium text-crm-text hover:text-[#237078]"
                    >
                      {g.baslik}
                    </Link>
                    {g.atananKisi ? (
                      <span className="mt-0.5 block text-xs text-crm-muted">
                        {g.atananKisi}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-xs">
                    {GOREV_ONCELIK_LABEL[g.oncelik]}
                  </td>
                  <td className="px-4 py-2 text-xs">
                    {GOREV_DURUM_LABEL[g.durum]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
