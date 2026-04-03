import type { DeliveryNote, DeliveryNoteStatus, DepoIsEmri, DepoSiparisDurum, Satis } from '../types'
import { DEPO_DURUM_LABEL } from '../types'
import { tarihFormatla } from './format'

const LISTE_UST = 5

const TESLIM_FIS_DURUM: Record<DeliveryNoteStatus, string> = {
  taslak: 'Taslak',
  hazir: 'Hazır',
  yolda: 'Yolda',
  teslim_edildi: 'Teslim edildi',
  iptal: 'İptal',
}

export function teslimSorguNiyetiVarMi(ham: string): boolean {
  const t = ham.trim()
  if (!t) return false
  const l = t.toLocaleLowerCase('tr')
  if (/hazır\s+sipariş|hazir\s+siparis/i.test(l)) return true
  if (/depoda\s+bekleyen|depo\s+bekleyen/.test(l)) return true
  if (/depo.*\biş\b|depo\s+işleri|depo\s+işler|depo\s+kuyruk/i.test(l)) return true
  if (/teslim\s+bekleyen/.test(l)) return true
  if (/bekleyen\s+sipariş|bekleyen\s+siparis/.test(l)) return true
  if (
    (/sipariş\s+var\s+mı|siparis\s+var\s+mi/.test(l) || /var\s+mı\s+sipariş|var\s+mi\s+siparis/.test(l)) &&
    /(teslim|depo|hazır|hazir|bekleyen)/.test(l)
  ) {
    return true
  }
  return false
}

type AltMod = 'hazir' | 'depo' | 'genel_bekleyen'

function altModBelirle(ham: string): AltMod {
  const l = ham.trim().toLocaleLowerCase('tr')
  if (/hazır\s+sipariş|hazir\s+siparis|sipariş.*hazır|siparis.*hazir/i.test(ham)) return 'hazir'
  if (/depoda\s+bekleyen|depo\s+bekleyen|depo.*\biş\b|depo\s+işleri|depo\s+işler|depo\s+kuyruk/i.test(l))
    return 'depo'
  return 'genel_bekleyen'
}

function satisNoBul(satislar: Satis[], satisId: string): string {
  return satislar.find((s) => s.id === satisId)?.satisNo ?? satisId.slice(0, 10)
}

type BirlesikSatir = {
  satisId: string
  satisNo: string
  ts: number
  /** ISO benzeri gösterim için */
  tarihIso: string
  parcalar: string[]
}

function depoFiltre(mod: AltMod): (e: DepoIsEmri) => boolean {
  const acikDepo: DepoSiparisDurum[] = ['bekliyor', 'hazirlaniyor', 'hazir', 'yolda']
  if (mod === 'depo') {
    return (e) =>
      e.durum === 'bekliyor' || e.durum === 'hazirlaniyor' || e.durum === 'hazir'
  }
  if (mod === 'hazir') {
    return (e) => e.durum === 'hazir'
  }
  return (e) => acikDepo.includes(e.durum)
}

function teslimFisFiltre(mod: AltMod): (n: DeliveryNote) => boolean {
  const acikNot: DeliveryNoteStatus[] = ['taslak', 'hazir', 'yolda']
  if (mod === 'depo') {
    return () => false
  }
  if (mod === 'hazir') {
    return (n) => n.status === 'hazir'
  }
  return (n) => acikNot.includes(n.status)
}

function birlestirDuzelt(
  depoIslemleri: DepoIsEmri[],
  deliveryNotes: DeliveryNote[],
  satislar: Satis[],
  mod: AltMod,
): BirlesikSatir[] {
  const df = depoFiltre(mod)
  const nf = teslimFisFiltre(mod)
  const bySatis = new Map<string, BirlesikSatir>()

  for (const e of depoIslemleri) {
    if (!df(e)) continue
    const iso = e.updatedAt || e.createdAt
    const ts = new Date(iso).getTime()
    const sn = satisNoBul(satislar, e.satisId)
    const parca = `Depo fişi ${e.depoFisNo} · ${DEPO_DURUM_LABEL[e.durum]}`
    const cur = bySatis.get(e.satisId)
    if (!cur) {
      bySatis.set(e.satisId, {
        satisId: e.satisId,
        satisNo: sn,
        ts,
        tarihIso: iso,
        parcalar: [parca],
      })
    } else {
      cur.parcalar.push(parca)
      if (ts > cur.ts) {
        cur.ts = ts
        cur.tarihIso = iso
      }
    }
  }

  for (const n of deliveryNotes) {
    if (!nf(n)) continue
    const id = n.legacySatisId
    const iso = n.plannedAt || n.createdAt
    const ts = new Date(iso).getTime()
    const sn = satisNoBul(satislar, id)
    const parca = `Teslim fişi ${n.deliveryNo} · ${TESLIM_FIS_DURUM[n.status]}`
    const cur = bySatis.get(id)
    if (!cur) {
      bySatis.set(id, {
        satisId: id,
        satisNo: sn,
        ts,
        tarihIso: iso,
        parcalar: [parca],
      })
    } else {
      cur.parcalar.push(parca)
      if (ts > cur.ts) {
        cur.ts = ts
        cur.tarihIso = iso
      }
    }
  }

  return [...bySatis.values()].sort((a, b) => b.ts - a.ts)
}

export function teslimSorgusuMetinCevap(
  ham: string,
  depoIslemleri: DepoIsEmri[],
  deliveryNotes: DeliveryNote[],
  satislar: Satis[],
): string {
  const mod = altModBelirle(ham)
  const satirlar = birlestirDuzelt(depoIslemleri, deliveryNotes, satislar, mod)
  const toplam = satirlar.length

  const baslikEtiket =
    mod === 'hazir'
      ? 'Hazır sipariş / teslim fişi özeti'
      : mod === 'depo'
        ? 'Depoda bekleyen iş emirleri'
        : 'Teslim bekleyen / yolda (depo + teslim fişi) özeti'

  if (toplam === 0) {
    return `${baslikEtiket}: kayıt yok.`
  }

  const dilim = satirlar.slice(0, LISTE_UST)
  const govde = dilim
    .map((r, i) => {
      const detay = r.parcalar.join(' · ')
      return `${i + 1}) Satış no: ${r.satisNo} · ${detay} · Tarih: ${tarihFormatla(r.tarihIso)}`
    })
    .join('\n')

  return `${baslikEtiket} — toplam ${toplam} kayıt; en fazla ${dilim.length} satır gösteriliyor:\n${govde}`
}
