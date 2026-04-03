import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { VeriYerelVeYedekKarti } from './VeriYerelVeYedekKarti'
import { AyarlarModulKareKart } from './AyarlarModulKareKart'
import { ayarlarAramaEslesir } from '../lib/ayarlarKategoriler'
import { AYARLAR_MODUL_PATHLERI } from '../lib/ayarlarModulRotalar'
import { ayarlarModulProfilAl } from '../lib/ayarlarModulProfil'

export type AyarlarHubOutletContext = {
  arama: string
  setArama: (s: string) => void
}

export function AyarlarMerkeziHub() {
  const ctx = useOutletContext<AyarlarHubOutletContext>()
  const { arama } = ctx

  const gorunur = useMemo(
    () =>
      AYARLAR_MODUL_PATHLERI.filter((path) =>
        ayarlarAramaEslesir(arama, path, ayarlarModulProfilAl(path)),
      ),
    [arama],
  )

  return (
    <div className="min-w-0 space-y-4">
      <VeriYerelVeYedekKarti />
      {gorunur.length === 0 ? (
        <p className="rounded-xl border border-dashed border-crm-border bg-crm-sidebar/20 px-4 py-10 text-center text-sm text-crm-muted">
          Aramanızla eşleşen modül yok. Farklı bir metin deneyin veya aramayı
          temizleyin.
        </p>
      ) : (
        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns:
              'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
          }}
        >
          {gorunur.map((path) => {
            const p = ayarlarModulProfilAl(path)
            return (
              <div key={path} className="min-w-0">
                <AyarlarModulKareKart
                  to={`/ayarlar/${path}`}
                  path={path}
                  p={p}
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
