import { useMemo, useRef, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { MUSTERI_TIPI_LABEL } from '../types'
import type {
  DepoStokSatir,
  MusteriTipi,
  Urun,
  UrunHareketTur,
  UrunVaryant,
} from '../types'
import {
  kullanilabilirStokHesapla,
  rezervFizikselStokuAsiyor,
} from '../application/inventory/kullanilabilirStok'
import { urunKritikAltinda, urunToplamStok } from '../lib/urunYardim'
import { normalizeUrun } from '../lib/urunNormalize'
import {
  excelSatirHaritasi,
  tabloAnahtarNorm,
  urunSatiriniUygula,
} from '../lib/urunTabloIceAktar'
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
import { Modal } from '../components/Modal'

const HAREKET_LABEL: Record<UrunHareketTur, string> = {
  giris: 'Giriş',
  cikis: 'Çıkış',
  duzeltme: 'Düzeltme',
  transfer: 'Transfer',
  fiyat: 'Fiyat',
  not: 'Not',
}

function bosUrunKayit(): Omit<Urun, 'id'> {
  return {
    kod: '',
    ad: '',
    birim: 'Adet',
    listeFiyati: 0,
    kdvOrani: 20,
    sikKullanilan: false,
    aktif: true,
    barkod: '',
    rafKodu: '',
    urunGrubu: '',
    stokMiktar: 0,
    kritikStok: 0,
    tedarikSuresiGun: 0,
    anaUrunId: null,
    varyantlar: [],
    stokDepolar: [],
    kartGecmisi: [],
  }
}

function urunAgaci(urunler: Urun[]): { u: Urun; depth: number }[] {
  const byParent = new Map<string | null, Urun[]>()
  for (const u of urunler) {
    const p = u.anaUrunId ?? null
    if (!byParent.has(p)) byParent.set(p, [])
    byParent.get(p)!.push(u)
  }
  for (const arr of byParent.values()) {
    arr.sort((a, b) => a.kod.localeCompare(b.kod, 'tr'))
  }
  const out: { u: Urun; depth: number }[] = []
  function walk(parentId: string | null, depth: number) {
    const kids = byParent.get(parentId) ?? []
    for (const u of kids) {
      out.push({ u, depth })
      walk(u.id, depth + 1)
    }
  }
  walk(null, 0)
  return out
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function csvIndir(rows: Urun[]) {
  const h = [
    'kod',
    'ad',
    'birim',
    'listeFiyati',
    'kdvOrani',
    'barkod',
    'rafKodu',
    'urunGrubu',
    'stokMiktar',
    'kritikStok',
    'tedarikSuresiGun',
  ]
  const lines = [
    h.join(';'),
    ...rows.map((u) =>
      [
        u.kod,
        u.ad,
        u.birim,
        u.listeFiyati,
        u.kdvOrani,
        u.barkod,
        u.rafKodu,
        u.urunGrubu,
        u.stokMiktar,
        u.kritikStok,
        u.tedarikSuresiGun,
      ]
        .map((c) => {
          const t = String(c ?? '')
          return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
        })
        .join(';'),
    ),
  ]
  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `urunler-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function Urunler() {
  const {
    urunler,
    fiyatTipleri,
    kategoriFiyatlari,
    addUrun,
    updateUrun,
    deleteUrun,
    urunStokIslem,
    topluListeFiyatYuzde,
    topluTipFiyatYuzde,
    addFiyatTipi,
    deleteFiyatTipi,
    addKategoriFiyat,
    deleteKategoriFiyat,
    stockReservations,
  } = useCrm()

  const [modal, setModal] = useState(false)
  const [kartModal, setKartModal] = useState<Urun | null>(null)
  const [topluAcik, setTopluAcik] = useState(false)
  const [topluYuzde, setTopluYuzde] = useState('5')
  const [form, setForm] = useState<Omit<Urun, 'id'>>(() => bosUrunKayit())
  const [duzenleId, setDuzenleId] = useState<string | null>(null)
  const [arama, setArama] = useState('')
  const [grupFiltre, setGrupFiltre] = useState('')
  const [sadeceKritik, setSadeceKritik] = useState(false)
  const [stokTur, setStokTur] = useState<'giris' | 'cikis'>('giris')
  const [stokMik, setStokMik] = useState('1')
  const [stokDepo, setStokDepo] = useState('')
  const [stokNot, setStokNot] = useState('')
  const fileCsvRef = useRef<HTMLInputElement>(null)
  const fileXlsxRef = useRef<HTMLInputElement>(null)
  const fileJsonRef = useRef<HTMLInputElement>(null)

  const gruplar = useMemo(() => {
    const s = new Set<string>()
    for (const u of urunler) {
      const g = (u.urunGrubu ?? '').trim()
      if (g) s.add(g)
    }
    return [...s].sort((a, b) => a.localeCompare(b, 'tr'))
  }, [urunler])

  const filtreliAgac = useMemo(() => {
    const q = arama.trim().toLowerCase()
    const gf = grupFiltre.trim().toLowerCase()
    const base = urunler.filter((u) => {
      if (gf && (u.urunGrubu ?? '').trim().toLowerCase() !== gf) return false
      if (sadeceKritik && !urunKritikAltinda(u)) return false
      if (!q) return true
      return (
        u.kod.toLowerCase().includes(q) ||
        u.ad.toLowerCase().includes(q) ||
        (u.barkod && u.barkod.toLowerCase().includes(q)) ||
        (u.rafKodu && u.rafKodu.toLowerCase().includes(q)) ||
        (u.varyantlar ?? []).some(
          (v) =>
            v.barkod.toLowerCase().includes(q) ||
            v.ad.toLowerCase().includes(q),
        )
      )
    })
    const idSet = new Set(base.map((u) => u.id))
    const withAncestors = new Set<string>(idSet)
    for (const u of base) {
      let p = u.anaUrunId
      while (p) {
        withAncestors.add(p)
        const par = urunler.find((x) => x.id === p)
        p = par?.anaUrunId ?? null
      }
    }
    const visible = urunler.filter((u) => withAncestors.has(u.id))
    return urunAgaci(visible)
  }, [urunler, arama, grupFiltre, sadeceKritik])

  const kritikSayisi = useMemo(
    () => urunler.filter(urunKritikAltinda).length,
    [urunler],
  )

  /** Ürün id → aktif rezerv miktar toplamı (bilgi; stoktan düşülmez). */
  const rezervMiktarUrunBazinda = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of stockReservations) {
      if (r.durum !== 'aktif') continue
      m.set(r.urunId, (m.get(r.urunId) ?? 0) + r.miktar)
    }
    return m
  }, [stockReservations])

  function acYeni() {
    setDuzenleId(null)
    setForm(bosUrunKayit())
    setStokTur('giris')
    setStokMik('1')
    setStokDepo('')
    setStokNot('')
    setModal(true)
  }

  function acDuzenle(u: Urun) {
    setDuzenleId(u.id)
    setForm({
      kod: u.kod,
      ad: u.ad,
      birim: u.birim,
      listeFiyati: u.listeFiyati,
      kdvOrani: u.kdvOrani,
      sikKullanilan: u.sikKullanilan,
      aktif: u.aktif,
      barkod: u.barkod ?? '',
      rafKodu: u.rafKodu ?? '',
      urunGrubu: u.urunGrubu ?? '',
      stokMiktar: u.stokMiktar ?? 0,
      kritikStok: u.kritikStok ?? 0,
      tedarikSuresiGun: u.tedarikSuresiGun ?? 0,
      anaUrunId: u.anaUrunId,
      varyantlar: u.varyantlar ? [...u.varyantlar] : [],
      stokDepolar: u.stokDepolar ? [...u.stokDepolar] : [],
      kartGecmisi: u.kartGecmisi ? [...u.kartGecmisi] : [],
    })
    setStokTur('giris')
    setStokMik('1')
    setStokDepo('')
    setStokNot('')
    setModal(true)
  }

  function kaydet(e: React.FormEvent) {
    e.preventDefault()
    if (!form.kod.trim() || !form.ad.trim()) return
    const payload: Omit<Urun, 'id'> = {
      ...form,
      kod: form.kod.trim(),
      ad: form.ad.trim(),
      birim: form.birim.trim() || 'Adet',
      urunGrubu: form.urunGrubu.trim(),
      rafKodu: form.rafKodu.trim(),
      barkod: form.barkod.trim(),
      anaUrunId:
        form.anaUrunId && form.anaUrunId !== duzenleId
          ? form.anaUrunId
          : null,
    }
    if (duzenleId) {
      const eski = urunler.find((x) => x.id === duzenleId)
      updateUrun(duzenleId, {
        ...payload,
        kartGecmisi: eski?.kartGecmisi ?? payload.kartGecmisi,
      })
    } else addUrun(payload)
    setModal(false)
  }

  function waStok(u: Urun) {
    const t = urunToplamStok(u)
    const msg = `Merhaba, stok sorgusu: ${u.kod} ${u.ad}\nMevcut stok: ${t} ${u.birim}\nRaf: ${u.rafKodu || '—'}`
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  function waFiyat(u: Urun) {
    const msg = `Merhaba, fiyat sorgusu: ${u.kod} ${u.ad}\nListe (KDV hariç): ${u.listeFiyati.toLocaleString('tr-TR')} ₺`
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  function jsonDisaAktar() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            crm5Export: 'urunler',
            version: 1,
            exportedAt: new Date().toISOString(),
            urunler,
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `urunler-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function xmlDisaAktar() {
    const items = urunler
      .map(
        (u) =>
          `  <urun kod="${xmlEscape(u.kod)}" ad="${xmlEscape(u.ad)}" birim="${xmlEscape(u.birim)}" listeFiyati="${u.listeFiyati}" stokMiktar="${u.stokMiktar}" barkod="${xmlEscape(u.barkod)}" raf="${xmlEscape(u.rafKodu)}" grup="${xmlEscape(u.urunGrubu)}" />`,
      )
      .join('\n')
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urunler>\n${items}\n</urunler>\n`
    const blob = new Blob([xml], { type: 'application/xml' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `urunler-${new Date().toISOString().slice(0, 10)}.xml`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function csvIceAktar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      const text = String(r.result ?? '').replace(/^\uFEFF/, '')
      const lines = text.split(/\r?\n/).filter((l) => l.trim())
      if (lines.length < 2) return
      const sep =
        lines[0].split(';').length >= lines[0].split(',').length ? ';' : ','
      const head = lines[0]
        .split(sep)
        .map((c) => c.trim().replace(/^"|"$/g, ''))
      const ctx = {
        urunler,
        addUrun,
        updateUrun,
        bosKayit: bosUrunKayit,
      }
      for (let i = 1; i < lines.length; i++) {
        const cells = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ''))
        const m: Record<string, string> = {}
        head.forEach((h, j) => {
          m[tabloAnahtarNorm(h)] = cells[j] ?? ''
        })
        urunSatiriniUygula(m, ctx)
      }
    }
    r.readAsText(f)
  }

  async function xlsxIceAktar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const XLSX = await import('xlsx')
      const buf = await f.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      const sh = wb.SheetNames[0]
      if (!sh) return
      const ws = wb.Sheets[sh]
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
        defval: '',
        raw: false,
      })
      const ctx = {
        urunler,
        addUrun,
        updateUrun,
        bosKayit: bosUrunKayit,
      }
      for (const raw of rows) {
        urunSatiriniUygula(excelSatirHaritasi(raw), ctx)
      }
    } catch {
      alert('Excel (.xlsx) dosyası okunamadı.')
    }
  }

  async function xlsxIndir(rows: Urun[]) {
    const XLSX = await import('xlsx')
    const data = rows.map((u) => ({
      kod: u.kod,
      ad: u.ad,
      birim: u.birim,
      listeFiyati: u.listeFiyati,
      kdvOrani: u.kdvOrani,
      barkod: u.barkod,
      rafKodu: u.rafKodu,
      urunGrubu: u.urunGrubu,
      stokMiktar: u.stokMiktar,
      kritikStok: u.kritikStok,
      tedarikSuresiGun: u.tedarikSuresiGun,
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Urunler')
    XLSX.writeFile(
      wb,
      `urunler-${new Date().toISOString().slice(0, 10)}.xlsx`,
    )
  }

  function jsonIceAktar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result ?? '')) as unknown
        const arr = Array.isArray(data)
          ? data
          : data &&
              typeof data === 'object' &&
              Array.isArray((data as { urunler?: unknown }).urunler)
            ? (data as { urunler: unknown[] }).urunler
            : []
        for (const raw of arr) {
          const u = normalizeUrun(raw)
          if (!u) continue
          const mevcut = urunler.find(
            (x) =>
              x.id === u.id ||
              x.kod.toLowerCase() === u.kod.toLowerCase(),
          )
          const { id: _id, ...body } = u
          void _id
          if (mevcut) updateUrun(mevcut.id, body)
          else addUrun(body)
        }
      } catch {
        alert('JSON okunamadı.')
      }
    }
    r.readAsText(f)
  }

  const ustUrunSecenek = urunler.filter((x) => x.id !== duzenleId)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={crmPageTitle}>Stok ve ürün yönetimi</h1>
          <p className={crmPageDesc}>
            Yapı malzemesi / toptan / saha için stok, raf, varyant, depo dağılımı,
            hızlı arama, WhatsApp ile stok–fiyat mesajı, grup ve müşteri-tipine göre
            fiyat, toplu liste ve tip fiyat güncelleme, CSV–JSON–XML aktarım.
            Stok sütununda rezerv ve kullanılabilir satırları yalnızca bilgi
            amaçlıdır; fiziksel stok alanı değişmez.
          </p>
        </div>
        <button type="button" onClick={acYeni} className={crmPrimaryBtn}>
          Ürün ekle
        </button>
      </div>

      {kritikSayisi > 0 && (
        <div
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="status"
        >
          <strong>Kritik stok:</strong> {kritikSayisi} ürün eşik altında veya
          eşikte. Filtre &quot;Yalnız kritik&quot; ile daraltabilirsiniz.
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-lg border border-crm-border bg-white p-4 md:flex-row md:flex-wrap md:items-end">
        <div className="min-w-[200px] flex-1">
          <label className={crmLabel}>Hızlı sorgu (kod, ad, barkod, raf)</label>
          <input
            className={crmInput}
            placeholder="Ara veya barkod okutun (USB okuyucu)"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </div>
        <div className="w-full min-w-[140px] md:w-44">
          <label className={crmLabel}>Ürün grubu</label>
          <select
            className={crmInput}
            value={grupFiltre}
            onChange={(e) => setGrupFiltre(e.target.value)}
          >
            <option value="">Tümü</option>
            {gruplar.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-crm-text">
          <input
            type="checkbox"
            checked={sadeceKritik}
            onChange={(e) => setSadeceKritik(e.target.checked)}
          />
          Yalnız kritik stok
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => csvIndir(urunler)}
          >
            CSV indir
          </button>
          <button type="button" className={crmGhostBtn} onClick={() => fileCsvRef.current?.click()}>
            CSV yükle
          </button>
          <input
            ref={fileCsvRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={csvIceAktar}
          />
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => void xlsxIndir(urunler)}
          >
            Excel (.xlsx) indir
          </button>
          <button
            type="button"
            className={crmGhostBtn}
            onClick={() => fileXlsxRef.current?.click()}
          >
            Excel yükle
          </button>
          <input
            ref={fileXlsxRef}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(e) => void xlsxIceAktar(e)}
          />
          <button type="button" className={crmGhostBtn} onClick={jsonDisaAktar}>
            JSON indir
          </button>
          <button type="button" className={crmGhostBtn} onClick={() => fileJsonRef.current?.click()}>
            JSON yükle
          </button>
          <input
            ref={fileJsonRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={jsonIceAktar}
          />
          <button type="button" className={crmGhostBtn} onClick={xmlDisaAktar}>
            XML indir
          </button>
          <button
            type="button"
            className={crmPrimaryBtn}
            onClick={() => setTopluAcik(true)}
          >
            Toplu fiyat %
          </button>
        </div>
      </div>

      <details className="rounded-lg border border-crm-border bg-white p-4">
        <summary className="cursor-pointer text-sm font-semibold text-crm-text">
          Fiyat tipi listeleri ve kategori (grup) fiyatları
        </summary>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs text-crm-muted">
              Teklif/satırda önce ürüne özel tip fiyatı, yoksa aynı gruptaki kategori
              fiyatı, son olarak liste fiyatı kullanılır.
            </p>
            <FiyatTipiForm
              tipler={fiyatTipleri}
              onEkle={(ad, sira) => addFiyatTipi({ ad, sira })}
              onSil={deleteFiyatTipi}
            />
          </div>
          <div>
            <KategoriFiyatForm
              kategoriler={kategoriFiyatlari}
              gruplar={gruplar}
              onEkle={addKategoriFiyat}
              onSil={deleteKategoriFiyat}
            />
          </div>
        </div>
      </details>

      <div className={crmTableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className={crmTableHead}>
              <th className="px-4 py-3">Kod / ağaç</th>
              <th className="px-4 py-3 hidden sm:table-cell">Grup</th>
              <th className="px-4 py-3 hidden md:table-cell">Raf</th>
              <th className="px-4 py-3 text-right">Stok</th>
              <th className="px-4 py-3 text-right hidden lg:table-cell">Kritik</th>
              <th className="px-4 py-3 text-right">Liste</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border bg-white">
            {filtreliAgac.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-crm-muted"
                >
                  Filtreye uyan ürün yok.
                </td>
              </tr>
            ) : (
              filtreliAgac.map(({ u, depth }) => {
                const st = urunToplamStok(u)
                const rezBilgi = rezervMiktarUrunBazinda.get(u.id) ?? 0
                const kulBilgi = kullanilabilirStokHesapla(st, rezBilgi)
                const rezAsim = rezervFizikselStokuAsiyor(st, rezBilgi)
                const krit = urunKritikAltinda(u)
                const depoSay = (u.stokDepolar ?? []).filter((d) => d.depoKodu).length
                return (
                  <tr
                    key={u.id}
                    className={`hover:bg-[#fafbfc] ${krit ? 'bg-red-50/50' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div
                        style={{ paddingLeft: depth * 12 }}
                        className="font-mono font-medium"
                      >
                        {u.kod}
                      </div>
                      <div
                        style={{ paddingLeft: depth * 12 }}
                        className="text-crm-muted text-xs"
                      >
                        {u.ad}
                        {(u.varyantlar?.length ?? 0) > 0 && (
                          <span className="ml-1 text-[#237078]">
                            · {(u.varyantlar?.length ?? 0)} varyant
                          </span>
                        )}
                        {depoSay > 0 && (
                          <span className="ml-1"> · {depoSay} depo</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-crm-muted">
                      {u.urunGrubu || '—'}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell font-mono text-xs">
                      {u.rafKodu || '—'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <div>
                        {st} {u.birim}
                        {krit && (
                          <span className="ml-1 text-xs font-medium text-red-600">
                            !
                          </span>
                        )}
                      </div>
                      {rezBilgi > 0 && (
                        <div className="mt-0.5 space-y-0.5 text-[10px] leading-tight text-crm-muted">
                          <div>
                            Rezerv (bilgi): {rezBilgi} {u.birim}
                          </div>
                          <div>
                            Kullanılabilir (bilgi): {kulBilgi} {u.birim}
                            {rezAsim && (
                              <span className="text-amber-800">
                                {' '}
                                · rezerv fiziksel stoku aşıyor
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell tabular-nums">
                      {u.kritikStok > 0 ? u.kritikStok : '—'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {u.listeFiyati.toLocaleString('tr-TR')} ₺
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="mr-1 text-xs font-medium text-[#237078] md:mr-2"
                        onClick={() => acDuzenle(u)}
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        className="mr-1 text-xs text-crm-muted hover:text-crm-text"
                        onClick={() => setKartModal(u)}
                      >
                        Kart
                      </button>
                      <button
                        type="button"
                        className="mr-1 text-xs text-green-700"
                        onClick={() => waStok(u)}
                        title="WhatsApp stok"
                      >
                        WA stok
                      </button>
                      <button
                        type="button"
                        className="mr-1 text-xs text-green-700"
                        onClick={() => waFiyat(u)}
                        title="WhatsApp fiyat"
                      >
                        WA fiyat
                      </button>
                      <TipFiyatSatir urun={u} />
                      <button
                        type="button"
                        className={`ml-1 ${crmTextDanger}`}
                        onClick={() => {
                          if (confirm(`"${u.kod}" silinsin mi? (Bağlı alt ürünler de silinir.)`))
                            deleteUrun(u.id)
                        }}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={duzenleId ? 'Ürünü düzenle' : 'Yeni ürün'}
      >
        <form onSubmit={kaydet} className="max-h-[80vh] space-y-3 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={crmLabel}>Ürün kodu *</label>
              <input
                className={crmInput}
                value={form.kod}
                onChange={(e) => setForm((f) => ({ ...f, kod: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className={crmLabel}>Barkod (okuyucu / elle)</label>
              <input
                className={crmInput}
                value={form.barkod}
                onChange={(e) =>
                  setForm((f) => ({ ...f, barkod: e.target.value }))
                }
                autoComplete="off"
              />
            </div>
          </div>
          <div>
            <label className={crmLabel}>Ad *</label>
            <input
              className={crmInput}
              value={form.ad}
              onChange={(e) => setForm((f) => ({ ...f, ad: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={crmLabel}>Ürün grubu</label>
              <input
                className={crmInput}
                value={form.urunGrubu}
                onChange={(e) =>
                  setForm((f) => ({ ...f, urunGrubu: e.target.value }))
                }
                placeholder="Örn. Çimento, Elektrik"
                list="urun-grup-datalist"
              />
              <datalist id="urun-grup-datalist">
                {gruplar.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={crmLabel}>Raf / lokasyon</label>
              <input
                className={crmInput}
                value={form.rafKodu}
                onChange={(e) =>
                  setForm((f) => ({ ...f, rafKodu: e.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label className={crmLabel}>Üst ürün (stok ağacı)</label>
            <select
              className={crmInput}
              value={form.anaUrunId ?? ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  anaUrunId: e.target.value || null,
                }))
              }
            >
              <option value="">— Bağımsız kart —</option>
              {ustUrunSecenek.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.kod} · {x.ad}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <div>
              <label className={crmLabel}>Birim</label>
              <input
                className={crmInput}
                value={form.birim}
                onChange={(e) =>
                  setForm((f) => ({ ...f, birim: e.target.value }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Liste (KDV hariç)</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={form.listeFiyati}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    listeFiyati: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Stok</label>
              <input
                type="number"
                className={crmInput}
                value={form.stokMiktar}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    stokMiktar: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>Kritik stok</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={form.kritikStok}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    kritikStok: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={crmLabel}>Tedarik süresi (gün)</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={form.tedarikSuresiGun}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    tedarikSuresiGun: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div>
              <label className={crmLabel}>KDV %</label>
              <input
                type="number"
                min={0}
                className={crmInput}
                value={form.kdvOrani}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    kdvOrani: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>
          <VaryantEditor
            liste={form.varyantlar}
            onChange={(varyantlar) => setForm((f) => ({ ...f, varyantlar }))}
          />
          <DepoEditor
            liste={form.stokDepolar}
            onChange={(stokDepolar) => setForm((f) => ({ ...f, stokDepolar }))}
          />
          {duzenleId && (
            <div className="rounded border border-crm-border p-3">
              <p className="mb-2 text-xs font-medium text-crm-text">
                Hızlı stok (mobil / saha)
              </p>
              <div className="flex flex-wrap gap-2">
                <select
                  className={crmInput + ' w-auto'}
                  value={stokTur}
                  onChange={(e) =>
                    setStokTur(e.target.value as 'giris' | 'cikis')
                  }
                >
                  <option value="giris">Giriş</option>
                  <option value="cikis">Çıkış</option>
                </select>
                <input
                  type="number"
                  min={1}
                  className={crmInput + ' w-24'}
                  value={stokMik}
                  onChange={(e) => setStokMik(e.target.value)}
                />
                <input
                  className={crmInput + ' max-w-[120px]'}
                  placeholder="Depo kodu"
                  value={stokDepo}
                  onChange={(e) => setStokDepo(e.target.value)}
                />
                <input
                  className={crmInput + ' flex-1 min-w-[120px]'}
                  placeholder="Not"
                  value={stokNot}
                  onChange={(e) => setStokNot(e.target.value)}
                />
                <button
                  type="button"
                  className={crmPrimaryBtn}
                  onClick={() => {
                    if (!duzenleId) return
                    urunStokIslem(duzenleId, {
                      tur: stokTur,
                      miktar: Number(stokMik) || 0,
                      depoKodu: stokDepo,
                      aciklama: stokNot,
                    })
                    const delta =
                      stokTur === 'cikis'
                        ? -(Number(stokMik) || 0)
                        : Number(stokMik) || 0
                    setForm((f) => ({
                      ...f,
                      stokMiktar: Math.max(0, (f.stokMiktar || 0) + delta),
                    }))
                  }}
                >
                  Uygula
                </button>
              </div>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-crm-text">
            <input
              type="checkbox"
              checked={form.sikKullanilan}
              onChange={(e) =>
                setForm((f) => ({ ...f, sikKullanilan: e.target.checked }))
              }
            />
            Sık kullanılan (teklif önerisi)
          </label>
          <label className="flex items-center gap-2 text-sm text-crm-text">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) =>
                setForm((f) => ({ ...f, aktif: e.target.checked }))
              }
            />
            Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModal(false)}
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

      <Modal
        open={topluAcik}
        onClose={() => setTopluAcik(false)}
        title="Toplu yüzdesel fiyat"
      >
        <p className="mb-3 text-sm text-crm-muted">
          Liste fiyatına ve tüm ürün-tipi özel satırlarına aynı yüzde uygulanır
          (örn. 5 artış için 5, indirim için -5).
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className={crmLabel}>Yüzde</label>
            <input
              type="number"
              className={crmInput + ' w-28'}
              value={topluYuzde}
              onChange={(e) => setTopluYuzde(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={crmPrimaryBtn}
            onClick={() => {
              const y = Number(topluYuzde.replace(',', '.')) || 0
              if (!y) return
              if (
                !confirm(
                  `Tüm ürünlerde liste %${y} ve tip fiyatları %${y} güncellensin mi?`,
                )
              )
                return
              topluListeFiyatYuzde(y)
              topluTipFiyatYuzde(y)
              setTopluAcik(false)
            }}
          >
            Uygula
          </button>
        </div>
      </Modal>

      <Modal
        open={!!kartModal}
        onClose={() => setKartModal(null)}
        title={kartModal ? `Kart geçmişi · ${kartModal.kod}` : ''}
      >
        {kartModal && (
          <div className="max-h-[70vh] space-y-3 overflow-y-auto text-sm">
            <p className="text-crm-muted">
              Tedarik: {kartModal.tedarikSuresiGun || '—'} gün · Depo satırları:{' '}
              {(kartModal.stokDepolar ?? []).length}
            </p>
            <ul className="space-y-2 border-t border-crm-border pt-2">
              {(kartModal.kartGecmisi ?? []).length === 0 ? (
                <li className="text-crm-muted">Henüz hareket yok.</li>
              ) : (
                (kartModal.kartGecmisi ?? []).map((h) => (
                  <li
                    key={h.id}
                    className="border-b border-crm-border/80 pb-2 text-xs"
                  >
                    <span className="font-medium">
                      {new Date(h.at).toLocaleString('tr-TR')}
                    </span>{' '}
                    · {HAREKET_LABEL[h.tur]}
                    {h.miktar > 0 && (
                      <span className="tabular-nums"> · {h.miktar}</span>
                    )}
                    {h.depoKodu && (
                      <span className="text-crm-muted"> · {h.depoKodu}</span>
                    )}
                    {h.aciklama && (
                      <div className="text-crm-muted">{h.aciklama}</div>
                    )}
                    {h.yeniListeFiyat != null && (
                      <div className="text-crm-muted">
                        Fiyat: {h.oncekiListeFiyat} → {h.yeniListeFiyat} ₺
                      </div>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  )
}

function VaryantEditor({
  liste,
  onChange,
}: {
  liste: UrunVaryant[]
  onChange: (v: UrunVaryant[]) => void
}) {
  function satirEkle() {
    onChange([
      ...liste,
      {
        id: crypto.randomUUID(),
        ad: '',
        kodEk: '',
        barkod: '',
        stokMiktar: 0,
        listeFiyatiFark: 0,
      },
    ])
  }
  return (
    <div className="rounded border border-crm-border p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium">Varyantlar</span>
        <button type="button" className={crmGhostBtn} onClick={satirEkle}>
          + Varyant
        </button>
      </div>
      <div className="space-y-2">
        {liste.map((v, i) => (
          <div
            key={v.id}
            className="grid grid-cols-12 gap-1 text-xs md:gap-2"
          >
            <input
              className={crmInput + ' col-span-12 md:col-span-3'}
              placeholder="Ad"
              value={v.ad}
              onChange={(e) => {
                const next = [...liste]
                next[i] = { ...v, ad: e.target.value }
                onChange(next)
              }}
            />
            <input
              className={crmInput + ' col-span-4 md:col-span-2'}
              placeholder="Kod ek"
              value={v.kodEk}
              onChange={(e) => {
                const next = [...liste]
                next[i] = { ...v, kodEk: e.target.value }
                onChange(next)
              }}
            />
            <input
              className={crmInput + ' col-span-4 md:col-span-2'}
              placeholder="Barkod"
              value={v.barkod}
              onChange={(e) => {
                const next = [...liste]
                next[i] = { ...v, barkod: e.target.value }
                onChange(next)
              }}
            />
            <input
              type="number"
              className={crmInput + ' col-span-2 md:col-span-1'}
              placeholder="Stok"
              value={v.stokMiktar}
              onChange={(e) => {
                const next = [...liste]
                next[i] = { ...v, stokMiktar: Number(e.target.value) || 0 }
                onChange(next)
              }}
            />
            <input
              type="number"
              className={crmInput + ' col-span-2 md:col-span-2'}
              placeholder="Fiyat ±"
              value={v.listeFiyatiFark}
              onChange={(e) => {
                const next = [...liste]
                next[i] = {
                  ...v,
                  listeFiyatiFark: Number(e.target.value) || 0,
                }
                onChange(next)
              }}
            />
            <button
              type="button"
              className={crmTextDanger + ' col-span-12 md:col-span-2 text-xs'}
              onClick={() => onChange(liste.filter((_, j) => j !== i))}
            >
              Kaldır
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function DepoEditor({
  liste,
  onChange,
}: {
  liste: DepoStokSatir[]
  onChange: (d: DepoStokSatir[]) => void
}) {
  function satirEkle() {
    onChange([...liste, { depoKodu: '', miktar: 0 }])
  }
  return (
    <div className="rounded border border-crm-border p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium">Depo bazlı stok</span>
        <button type="button" className={crmGhostBtn} onClick={satirEkle}>
          + Depo
        </button>
      </div>
      {liste.map((row, i) => (
        <div key={i} className="mb-2 flex gap-2">
          <input
            className={crmInput + ' flex-1'}
            placeholder="Depo kodu"
            value={row.depoKodu}
            onChange={(e) => {
              const next = [...liste]
              next[i] = { ...row, depoKodu: e.target.value }
              onChange(next)
            }}
          />
          <input
            type="number"
            className={crmInput + ' w-28'}
            value={row.miktar}
            onChange={(e) => {
              const next = [...liste]
              next[i] = { ...row, miktar: Number(e.target.value) || 0 }
              onChange(next)
            }}
          />
          <button
            type="button"
            className={crmTextDanger}
            onClick={() => onChange(liste.filter((_, j) => j !== i))}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

function FiyatTipiForm({
  tipler,
  onEkle,
  onSil,
}: {
  tipler: { id: string; ad: string; sira: number }[]
  onEkle: (ad: string, sira: number) => void
  onSil: (id: string) => void
}) {
  const [ad, setAd] = useState('')
  const [sira, setSira] = useState('1')
  return (
    <div className="space-y-2">
      <ul className="max-h-32 space-y-1 overflow-y-auto text-xs">
        {tipler.map((t) => (
          <li
            key={t.id}
            className="flex justify-between gap-2 border-b border-crm-border py-0.5"
          >
            <span>
              {t.ad} <span className="text-crm-muted">(sira {t.sira})</span>
            </span>
            {t.id !== 'ft-genel' && (
              <button
                type="button"
                className="text-red-600"
                onClick={() => onSil(t.id)}
              >
                Sil
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-1">
        <input
          className={crmInput + ' min-w-[140px]'}
          placeholder="Yeni liste adı"
          value={ad}
          onChange={(e) => setAd(e.target.value)}
        />
        <input
          type="number"
          className={crmInput + ' w-20'}
          value={sira}
          onChange={(e) => setSira(e.target.value)}
        />
        <button
          type="button"
          className={crmPrimaryBtn}
          onClick={() => {
            if (!ad.trim()) return
            onEkle(ad.trim(), Number(sira) || 0)
            setAd('')
          }}
        >
          Ekle
        </button>
      </div>
    </div>
  )
}

function KategoriFiyatForm({
  kategoriler,
  gruplar,
  onEkle,
  onSil,
}: {
  kategoriler: {
    id: string
    urunGrubu: string
    musteriTipi: MusteriTipi
    birimFiyat: number
  }[]
  gruplar: string[]
  onEkle: (p: {
    urunGrubu: string
    musteriTipi: MusteriTipi
    birimFiyat: number
    fiyatTipiId: string | null
  }) => void
  onSil: (id: string) => void
}) {
  const [grup, setGrup] = useState('')
  const [tip, setTip] = useState<MusteriTipi>('bayi')
  const [fiyat, setFiyat] = useState('')
  return (
    <div className="space-y-2">
      <ul className="max-h-32 space-y-1 overflow-y-auto text-xs">
        {kategoriler.map((k) => (
          <li
            key={k.id}
            className="flex justify-between gap-1 border-b border-crm-border py-0.5"
          >
            <span>
              {k.urunGrubu} · {MUSTERI_TIPI_LABEL[k.musteriTipi]} ·{' '}
              {k.birimFiyat} ₺
            </span>
            <button
              type="button"
              className="text-red-600"
              onClick={() => onSil(k.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap">
        <input
          className={crmInput + ' min-w-[120px]'}
          placeholder="Grup adı"
          value={grup}
          onChange={(e) => setGrup(e.target.value)}
          list="kf-grup"
        />
        <datalist id="kf-grup">
          {gruplar.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        <select
          className={crmInput}
          value={tip}
          onChange={(e) => setTip(e.target.value as MusteriTipi)}
        >
          {Object.entries(MUSTERI_TIPI_LABEL).map(([a, b]) => (
            <option key={a} value={a}>
              {b}
            </option>
          ))}
        </select>
        <input
          className={crmInput + ' w-24'}
          placeholder="Fiyat"
          value={fiyat}
          onChange={(e) => setFiyat(e.target.value)}
        />
        <button
          type="button"
          className={crmPrimaryBtn}
          onClick={() => {
            if (!grup.trim() || !fiyat.trim()) return
            onEkle({
              urunGrubu: grup.trim(),
              musteriTipi: tip,
              birimFiyat: Number(fiyat.replace(',', '.')) || 0,
              fiyatTipiId: null,
            })
            setFiyat('')
          }}
        >
          Ekle
        </button>
      </div>
    </div>
  )
}

function TipFiyatSatir({ urun }: { urun: Urun }) {
  const { tipFiyatlari, addTipFiyat, deleteTipFiyat, fiyatTipleri } = useCrm()
  const satirlar = tipFiyatlari.filter((t) => t.urunId === urun.id)
  const [tip, setTip] = useState<MusteriTipi>('bayi')
  const [fiyat, setFiyat] = useState('')
  const [fTip, setFTip] = useState<string>('')

  return (
    <span className="inline-block align-top text-left">
      <details className="relative">
        <summary className="cursor-pointer text-sm font-medium text-[#237078]">
          Tip fiyatı
        </summary>
        <div className="absolute right-0 z-20 mt-1 w-72 rounded-lg border border-crm-border bg-white p-3 shadow-lg">
          <ul className="mb-2 max-h-24 space-y-1 overflow-y-auto text-xs">
            {satirlar.map((t) => {
              const ft = fiyatTipleri.find((x) => x.id === t.fiyatTipiId)
              return (
                <li
                  key={t.id}
                  className="flex flex-wrap justify-between gap-1 border-b border-crm-border py-0.5"
                >
                  <span>
                    {MUSTERI_TIPI_LABEL[t.musteriTipi]}
                    {ft ? ` · ${ft.ad}` : ''}
                  </span>
                  <span>{t.birimFiyat} ₺</span>
                  <button
                    type="button"
                    className="text-red-600"
                    onClick={() => deleteTipFiyat(t.id)}
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
          <form
            className="flex flex-col gap-1"
            onSubmit={(e) => {
              e.preventDefault()
              if (!fiyat.trim()) return
              addTipFiyat({
                urunId: urun.id,
                musteriTipi: tip,
                birimFiyat: Number(fiyat.replace(',', '.')) || 0,
                ozelListe: true,
                fiyatTipiId: fTip || null,
              })
              setFiyat('')
            }}
          >
            <select
              className={crmInput}
              value={tip}
              onChange={(e) => setTip(e.target.value as MusteriTipi)}
            >
              {Object.entries(MUSTERI_TIPI_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              className={crmInput}
              value={fTip}
              onChange={(e) => setFTip(e.target.value)}
            >
              <option value="">Fiyat tipi (opsiyonel)</option>
              {fiyatTipleri.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.ad}
                </option>
              ))}
            </select>
            <input
              className={crmInput}
              placeholder="Fiyat"
              value={fiyat}
              onChange={(e) => setFiyat(e.target.value)}
            />
            <button type="submit" className={crmPrimaryBtn}>
              Ekle
            </button>
          </form>
        </div>
      </details>
    </span>
  )
}
