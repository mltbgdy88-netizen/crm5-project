import type { Musteri, Satis, SalesOrder } from '../types'
import { tarihFormatla, tutarFormatla } from './format'
import { musteriBulCariSorgusu } from './sesliAsistanCariSorgu'

const LISTE_UST_SINIR = 5

/** Satış / sipariş listesi sorusu (stok ve cari anahtarlarından ayrı). */
export function satisSorguNiyetiVarMi(ham: string): boolean {
  const t = ham.trim()
  if (!t) return false
  const l = t.toLocaleLowerCase('tr')
  if (/son\s+\d+\s*satış/.test(l)) return true
  if (/son\s+satışlar/.test(l)) return true
  if (/\bson\s+satış\b/.test(l) && !/satışlar/.test(l)) return true
  if (/son\s+\d+\s*sipariş/.test(l)) return true
  if (/son\s+siparişler/.test(l)) return true
  if (/\bson\s+sipariş\b/.test(l) && !/siparişler/.test(l)) return true
  if (/müşterisine|musterisine/.test(l)) return true
  if (/en\s+son\s+ne/.test(l) && /sat(ı|i)ldı|satış|sipariş/.test(l)) return true
  if (/ne\s+sat(ı|i)ldı/.test(l)) return true
  return false
}

/** `satislar` + `salesOrders` (yalnızca Satis’te eşi olmayan gölge kayıtlar), yeniden eskiye. */
function tumSatisSatirlari(
  satislar: Satis[],
  salesOrders: SalesOrder[],
): Array<Pick<Satis, 'id' | 'satisNo' | 'createdAt' | 'musteriId' | 'genelToplam'>> {
  const ids = new Set(satislar.map((s) => s.id))
  const out: Array<Pick<Satis, 'id' | 'satisNo' | 'createdAt' | 'musteriId' | 'genelToplam'>> =
    satislar.map((s) => ({
      id: s.id,
      satisNo: s.satisNo,
      createdAt: s.createdAt,
      musteriId: s.musteriId,
      genelToplam: s.genelToplam,
    }))

  for (const o of salesOrders) {
    if (ids.has(o.legacySatisId)) continue
    out.push({
      id: o.legacySatisId,
      satisNo: o.satisNo,
      createdAt: o.createdAt,
      musteriId: o.musteriId,
      genelToplam: o.genelToplam,
    })
  }

  return out.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

function musteriUnvan(customers: Musteri[], musteriId: string): string | null {
  const m = customers.find((c) => c.id === musteriId)
  return m ? m.unvan : null
}

function listeAdediCikar(l: string): number {
  const m1 = l.match(/son\s+(\d+)\s*satış/)
  if (m1) {
    const n = parseInt(m1[1], 10)
    if (!Number.isFinite(n)) return LISTE_UST_SINIR
    return Math.min(LISTE_UST_SINIR, Math.max(1, n))
  }
  const m2 = l.match(/son\s+(\d+)\s*sipariş/)
  if (m2) {
    const n = parseInt(m2[1], 10)
    if (!Number.isFinite(n)) return LISTE_UST_SINIR
    return Math.min(LISTE_UST_SINIR, Math.max(1, n))
  }
  if (/son\s+satışlar/.test(l) || /son\s+siparişler/.test(l)) return LISTE_UST_SINIR
  if (/\bson\s+satış\b/.test(l) && !/satışlar/.test(l)) return 1
  if (/\bson\s+sipariş\b/.test(l) && !/siparişler/.test(l)) return 1
  return LISTE_UST_SINIR
}

/** "X müşterisine …" ifadesinden X parçası. */
function musteriTerimiSatisSorgusundan(ham: string): string {
  const t = ham.trim()
  let m = t.match(/^(.+?)\s+müşterisine/i)
  if (m) return m[1].replace(/\s+/g, ' ').trim()
  m = t.match(/^(.+?)\s+musterisine/i)
  if (m) return m[1].replace(/\s+/g, ' ').trim()
  return ''
}

function satirMetin(
  s: Pick<Satis, 'satisNo' | 'createdAt' | 'genelToplam' | 'musteriId'>,
  customers: Musteri[],
  i: number,
): string {
  const unvan = musteriUnvan(customers, s.musteriId)
  const mAd = unvan ?? '(müşteri adı yok)'
  return `${i + 1}) Satış no: ${s.satisNo} · Tarih: ${tarihFormatla(s.createdAt)} · Toplam: ${tutarFormatla(s.genelToplam)} · Müşteri: ${mAd}`
}

export function satisSorgusuMetinCevap(
  ham: string,
  satislar: Satis[],
  salesOrders: SalesOrder[],
  customers: Musteri[],
): string {
  const l = ham.trim().toLocaleLowerCase('tr')
  const tum = tumSatisSatirlari(satislar, salesOrders)

  const mTerim = musteriTerimiSatisSorgusundan(ham)
  const musteriSorusu =
    mTerim.length > 0 ||
    ((/en\s+son\s+ne/.test(l) || /ne\s+sat(ı|i)ldı/.test(l)) &&
      !/son\s+\d*\s*satış/.test(l) &&
      !/son\s+satışlar/.test(l) &&
      !/son\s+\d*\s*sipariş/.test(l) &&
      !/son\s+sipariş/.test(l))

  if (musteriSorusu) {
    let arama = mTerim
    if (!arama) {
      arama = ham
        .replace(/\b(en\s+son\s+ne|ne\s+satıldı|ne\s+satildı)\b/gi, ' ')
        .replace(/\b(müşterisine|musterisine)\b/gi, ' ')
        .replace(/\b(satış|sipariş|satildı|satıldı|var)\b/gi, ' ')
        .replace(/[?.!,:;]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    }

    if (!arama) {
      return 'Hangi müşteri için sormak istediğinizi yazın. Örnek: “Örnek A.Ş. müşterisine en son ne satıldı”.'
    }

    const musteri = musteriBulCariSorgusu(customers, arama)
    if (!musteri) {
      return `“${arama}” ile eşleşen müşteri bulunamadı. Ünvanı kısaltıp tekrar deneyin.`
    }

    const filtreli = tum.filter((x) => x.musteriId === musteri.id).slice(0, LISTE_UST_SINIR)
    if (filtreli.length === 0) {
      return `${musteri.unvan} için kayıtlı satış / sipariş satırı bulunamadı.`
    }

    const baslik = `${musteri.unvan} — son ${filtreli.length} kayıt (en yeni önce):`
    const govde = filtreli.map((s, i) => satirMetin(s, customers, i)).join('\n')
    return `${baslik}\n${govde}`
  }

  const adet = listeAdediCikar(l)
  const dilim = tum.slice(0, adet)

  if (dilim.length === 0) {
    return 'Kayıtlı satış veya sipariş bulunamadı.'
  }

  const baslik = `Son ${dilim.length} satış / sipariş özeti (en yeni önce):`
  const govde = dilim.map((s, i) => satirMetin(s, customers, i)).join('\n')
  return `${baslik}\n${govde}`
}
