import { useCallback, useRef, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import {
  cariSorguNiyetiVarMi,
  cariSorguTerimiCikar,
  cariSorgusuMetinCevap,
  musteriBulCariSorgusu,
} from '../lib/sesliAsistanCariSorgu'
import {
  satisSorguNiyetiVarMi,
  satisSorgusuMetinCevap,
} from '../lib/sesliAsistanSatisSorgu'
import {
  teslimSorguNiyetiVarMi,
  teslimSorgusuMetinCevap,
} from '../lib/sesliAsistanTeslimSorgu'
import {
  stokSorguTerimiCikar,
  stokSorgusuOncelikliMi,
  urunBulStokSorgusu,
  stokSorgusuMetinCevap,
} from '../lib/sesliAsistanStokSorgu'
import {
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageHeader,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

type Mesaj = {
  id: string
  rol: 'kullanici' | 'asistan'
  metin: string
}

function yeniId(): string {
  return crypto.randomUUID()
}

export function SesliAsistan() {
  const {
    urunler,
    customers,
    satislar,
    tahsilatlar,
    salesOrders,
    depoIslemleri,
    deliveryNotes,
  } = useCrm()
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    {
      id: yeniId(),
      rol: 'asistan',
      metin:
        'Merhaba. Stok: “stok: …”. Cari: “bakiye” vb. Satış: “son satışlar”, “… müşterisine ne satıldı”. Teslim/depo: “teslim bekleyen sipariş var mı”, “hazır siparişler”, “depoda bekleyen işler”.',
    },
  ])
  const [girdi, setGirdi] = useState('')
  const listeRef = useRef<HTMLDivElement>(null)

  const isle = useCallback(
    (kullaniciMetin: string) => {
      const trim = kullaniciMetin.trim()
      if (!trim) return

      const kullaniciMsg: Mesaj = { id: yeniId(), rol: 'kullanici', metin: trim }

      const cariYolu =
        cariSorguNiyetiVarMi(trim) && !stokSorgusuOncelikliMi(trim)
      const satisYolu =
        satisSorguNiyetiVarMi(trim) &&
        !stokSorgusuOncelikliMi(trim) &&
        !cariYolu
      const teslimYolu =
        teslimSorguNiyetiVarMi(trim) &&
        !stokSorgusuOncelikliMi(trim) &&
        !cariYolu &&
        !satisYolu

      let cevap: string
      if (cariYolu) {
        const cTerim = cariSorguTerimiCikar(trim)
        const musteri = musteriBulCariSorgusu(customers, cTerim)
        cevap = cariSorgusuMetinCevap(musteri, cTerim, satislar, tahsilatlar)
      } else if (satisYolu) {
        cevap = satisSorgusuMetinCevap(trim, satislar, salesOrders, customers)
      } else if (teslimYolu) {
        cevap = teslimSorgusuMetinCevap(trim, depoIslemleri, deliveryNotes, satislar)
      } else {
        const sTerim = stokSorguTerimiCikar(trim)
        const urun = urunBulStokSorgusu(urunler, sTerim)
        cevap = stokSorgusuMetinCevap(urun, sTerim)
      }

      const asistanMsg: Mesaj = { id: yeniId(), rol: 'asistan', metin: cevap }

      setMesajlar((m) => [...m, kullaniciMsg, asistanMsg])
      setGirdi('')
      queueMicrotask(() => {
        listeRef.current?.scrollTo({
          top: listeRef.current.scrollHeight,
          behavior: 'smooth',
        })
      })
    },
    [
      urunler,
      customers,
      satislar,
      tahsilatlar,
      salesOrders,
      depoIslemleri,
      deliveryNotes,
    ],
  )

  function gonder(e: React.FormEvent) {
    e.preventDefault()
    isle(girdi)
  }

  const ornekIlkUrun = urunler[0]
  const ornekMusteri0 = customers[0]
  const ornekMusteri1 = customers[1]

  return (
    <div className="p-6">
      <header className={crmPageHeader}>
        <div>
          <h1 className={crmPageTitle}>Sesli asistan</h1>
          <p className={crmPageDesc}>
            Yalnızca bilgi verir; satış, tahsilat veya depo işlemi yapmaz. Bu adımda ses kaydı yok,
            yalnızca metin.
          </p>
        </div>
      </header>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className={`${crmLabel} w-full sm:w-auto sm:py-2`}>Örnek sorular</span>
        {ornekIlkUrun ? (
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => isle(`stok: ${ornekIlkUrun.kod}`)}
          >
            stok: {ornekIlkUrun.kod}
          </button>
        ) : null}
        {ornekIlkUrun ? (
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => isle(ornekIlkUrun.ad)}
          >
            {ornekIlkUrun.ad}
          </button>
        ) : null}
        <button type="button" className={crmGhostBtn} onClick={() => isle('stok: yok-boyle-urun')}>
          Bulunamadı örneği
        </button>
        {ornekMusteri0 ? (
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => isle(`bakiye: ${ornekMusteri0.unvan}`)}
          >
            Bakiye: {ornekMusteri0.unvan.length > 28 ? `${ornekMusteri0.unvan.slice(0, 28)}…` : ornekMusteri0.unvan}
          </button>
        ) : null}
        {ornekMusteri1 ? (
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => isle(`${ornekMusteri1.unvan} bakiyesi`)}
          >
            {ornekMusteri1.unvan.length > 22 ? `${ornekMusteri1.unvan.slice(0, 22)}…` : ornekMusteri1.unvan} bakiyesi
          </button>
        ) : null}
        <button type="button" className={crmGhostBtn} onClick={() => isle('son satışlar')}>
          Son satışlar
        </button>
        <button type="button" className={crmGhostBtn} onClick={() => isle('son 5 satış')}>
          Son 5 satış
        </button>
        {ornekMusteri0 ? (
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() =>
              isle(
                `${ornekMusteri0.unvan.length > 40 ? `${ornekMusteri0.unvan.slice(0, 40)}…` : ornekMusteri0.unvan} müşterisine en son ne satıldı`,
              )
            }
          >
            …müşterisine ne satıldı
          </button>
        ) : null}
        <button type="button" className={crmGhostBtn} onClick={() => isle('teslim bekleyen sipariş var mı')}>
          Teslim bekleyen
        </button>
        <button type="button" className={crmGhostBtn} onClick={() => isle('hazır siparişler')}>
          Hazır siparişler
        </button>
        <button type="button" className={crmGhostBtn} onClick={() => isle('depoda bekleyen işler')}>
          Depoda bekleyen işler
        </button>
      </div>

      <div
        ref={listeRef}
        className="mt-6 flex max-h-[min(420px,50vh)] flex-col gap-3 overflow-y-auto rounded-xl border border-[#e6e9ef] bg-[#fafbfc] p-4"
      >
        {mesajlar.map((x) => (
          <div
            key={x.id}
            className={
              x.rol === 'kullanici'
                ? 'ml-8 rounded-lg bg-white px-3 py-2 text-sm text-[#323338] shadow-sm ring-1 ring-[#e6e9ef]'
                : 'mr-8 rounded-lg bg-[#e8f4f5] px-3 py-2 text-sm text-[#323338] ring-1 ring-[#c5e4e7]/60'
            }
          >
            <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-[#676879]">
              {x.rol === 'kullanici' ? 'Siz' : 'Asistan'}
            </span>
            <p className="whitespace-pre-wrap">{x.metin}</p>
          </div>
        ))}
      </div>

      <form onSubmit={gonder} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label className={crmLabel} htmlFor="sa-girdi">
            Mesajınız
          </label>
          <input
            id="sa-girdi"
            type="text"
            className={crmInput}
            placeholder="Örn. hazır siparişler, son satışlar, bakiye: ünvan"
            value={girdi}
            onChange={(e) => setGirdi(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button type="submit" className={crmPrimaryBtn}>
          Gönder
        </button>
      </form>
    </div>
  )
}
