import {
  cariLimitAsildiMi,
  musteriAcikBakiye,
  odemeDurumuHesapla,
  vadesiGecmisMi,
} from './finansHesap'
import { MUSTERI_TIPI_LABEL } from '../types'
import type { Deal, Gorev, Musteri, Satis, TahsilatFisi, Teklif, Urun } from '../types'

function gunFark(iso: string, simdi = new Date()): number {
  return Math.floor(
    (simdi.getTime() - new Date(iso).getTime()) / 86400000,
  )
}

export type RiskSeviye = 'dusuk' | 'orta' | 'yuksek'

export type MusteriRiskOzeti = {
  skor: number
  seviye: RiskSeviye
  maddeler: string[]
}

/** 0–100: cari, vade, sıcaklık, skor alanı */
export function musteriRiskAnaliziYerel(
  m: Musteri,
  satislar: Satis[],
  tahsilatlar: TahsilatFisi[],
): MusteriRiskOzeti {
  const maddeler: string[] = []
  let p = 20

  const bakiye = musteriAcikBakiye(satislar, tahsilatlar, m.id)
  if (cariLimitAsildiMi(m, bakiye)) {
    p += 35
    maddeler.push('Cari risk limiti aşıldı; tahsilat veya limit güncellemesi gerekli.')
  } else if (m.cariRiskLimiti > 0 && bakiye > m.cariRiskLimiti * 0.85) {
    p += 15
    maddeler.push('Açık bakiye limite yaklaşıyor.')
  }

  const geciken = satislar.filter(
    (s) => s.musteriId === m.id && vadesiGecmisMi(s),
  ).length
  if (geciken > 0) {
    p += Math.min(25, geciken * 8)
    maddeler.push(`${geciken} satışta vade gecikmesi var.`)
  }

  if (m.sicaklik === 'soguk') {
    p += 8
    maddeler.push('Müşteri sıcaklığı “soğuk”; ilişki canlandırılmalı.')
  }
  if (m.yasamAsamasi === 'pasif' || m.yasamAsamasi === 'kayip') {
    p += 12
    maddeler.push(`Yaşam evresi: ${m.yasamAsamasi} — geri kazanım veya kapatma değerlendirmesi.`)
  }

  const rs = m.riskSkoru ?? 0
  if (rs >= 70) {
    p += 15
    maddeler.push(`Kart üzerindeki risk skoru yüksek (${rs}).`)
  } else if (rs >= 40) {
    p += 8
    maddeler.push(`Risk skoru orta seviyede (${rs}).`)
  }

  const skor = Math.min(100, Math.round(p))
  const seviye: RiskSeviye =
    skor >= 70 ? 'yuksek' : skor >= 40 ? 'orta' : 'dusuk'

  if (maddeler.length === 0) {
    maddeler.push('Gözle görülür finansal kırmızı bayrak yok; rutin takip yeterli.')
  }

  return { skor, seviye, maddeler }
}

export type ChurnOzeti = {
  skor: number
  sinyaller: string[]
}

export function churnRiskYerel(m: Musteri, simdi = new Date()): ChurnOzeti {
  const sinyaller: string[] = []
  let p = 10

  const sonSatis = m.ozet?.sonSatisTarihi
  if (sonSatis) {
    const g = gunFark(sonSatis, simdi)
    if (g > 120) {
      p += 30
      sinyaller.push(`Son satıştan ${g} gün geçti.`)
    } else if (g > 60) {
      p += 15
      sinyaller.push(`Son satıştan ${g} gün geçti (orta risk).`)
    }
  } else {
    p += 12
    sinyaller.push('Hiç satış kaydı yok veya özet tarihi boş.')
  }

  const sonG = m.ozet?.sonGorusmeTarihi
  if (sonG && gunFark(sonG, simdi) > 45) {
    p += 20
    sinyaller.push('Son görüşme tarihi eski; temas kopuk.')
  }

  if (m.sicaklik === 'soguk') {
    p += 15
    sinyaller.push('Sıcaklık soğuk.')
  }
  if (m.yasamAsamasi === 'kayip') {
    p += 35
    sinyaller.push('Yaşam evresi “kayıp” olarak işaretli.')
  }

  return {
    skor: Math.min(100, p),
    sinyaller:
      sinyaller.length > 0
        ? sinyaller
        : ['Aktivite sinyali normal görünüyor.'],
  }
}

/** Tahmini ek gecikme (iş günü) — geçmiş ödeme hızına göre kaba tahmin */
export function tahsilatGecikmeTahminiYerel(
  m: Musteri,
  satislar: Satis[],
  tahsilatlar: TahsilatFisi[],
): { gunAraligi: string; aciklama: string } {
  const ms = satislar.filter((s) => s.musteriId === m.id && odemeDurumuHesapla(s) === 'tamam')
  if (ms.length === 0) {
    return {
      gunAraligi: '7–14',
      aciklama:
        'Tamamlanmış ödeme geçmişi yok; sektör varsayılanı kullanıldı. İlk tahsilatı yakından izleyin.',
    }
  }
  const gecikmeler: number[] = []
  for (const s of ms) {
    const ilgili = tahsilatlar.filter(
      (t) =>
        t.musteriId === m.id &&
        t.satisId === s.id &&
        t.onayDurumu === 'onaylandi',
    )
    if (ilgili.length === 0) continue
    const ilk = ilgili.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )[0]
    const gun = gunFark(s.createdAt, new Date(ilk.createdAt))
    if (gun >= 0) gecikmeler.push(gun)
  }
  if (gecikmeler.length === 0) {
    return {
      gunAraligi: '5–12',
      aciklama: 'Geçmiş satış-tahsilat eşlemesi yetersiz; orta band tahmin.',
    }
  }
  const ort = gecikmeler.reduce((a, b) => a + b, 0) / gecikmeler.length
  const min = Math.max(0, Math.floor(ort * 0.7))
  const max = Math.ceil(ort * 1.3)
  return {
    gunAraligi: `${min}–${max}`,
    aciklama: `${gecikmeler.length} kapanmış satışa dayalı ortalama ödeme gecikmesi ~${Math.round(ort)} gün.`,
  }
}

export function hareketlerdenMesajOzeti(m: Musteri): string {
  const H = [...m.hareketler].sort((a, b) =>
    b.tarih.localeCompare(a.tarih),
  )
  if (H.length === 0) {
    return 'Hareket geçmişi boş; özet için görüşme / WhatsApp / not ekleyin.'
  }
  const son8 = H.slice(0, 8)
  const say: Record<string, number> = {}
  for (const h of son8) {
    say[h.tur] = (say[h.tur] ?? 0) + 1
  }
  const top = Object.entries(say).sort((a, b) => b[1] - a[1])[0]
  const ilk = son8[0]
  return `Son ${son8.length} kayıt: en sık tür “${top[0]}” (${top[1]} adet). En güncel: “${ilk.baslik}” (${ilk.tarih.slice(0, 10)}).`
}

export type AnomaliSatir = {
  id: string
  tip: string
  aciklama: string
}

/** Basit istatistiksel sapma: aylık satış toplamı */
export function satisAnomalileriYerel(
  satislar: Satis[],
  simdi = new Date(),
): AnomaliSatir[] {
  const out: AnomaliSatir[] = []
  const aylar: { key: string; tut: number }[] = []
  for (let i = 0; i < 6; i++) {
    const d = new Date(simdi.getFullYear(), simdi.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    const tut = satislar
      .filter((s) => {
        const x = new Date(s.createdAt)
        return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth()
      })
      .reduce((a, s) => a + s.genelToplam, 0)
    aylar.push({ key, tut })
  }
  const degerler = aylar.map((x) => x.tut).filter((t) => t > 0)
  if (degerler.length < 2) return out
  const ort = degerler.reduce((a, b) => a + b, 0) / degerler.length
  const buAy = aylar[0]
  if (ort > 0 && buAy.tut > ort * 2.2) {
    out.push({
      id: 'satis-zirve',
      tip: 'Satış',
      aciklama: `Bu ay ciro (${buAy.tut.toFixed(0)}) son aylar ortalamasının (~${ort.toFixed(0)}) üzerinde; stok ve tahsilat kapasitesini doğrulayın.`,
    })
  }
  if (ort > 0 && buAy.tut < ort * 0.45 && buAy.tut >= 0) {
    out.push({
      id: 'satis-dusus',
      tip: 'Satış',
      aciklama: `Bu ay ciro düşük görünüyor; kampanya veya huni kontrolü önerilir.`,
    })
  }
  return out
}

export function kacanFirsatYerel(deals: Deal[], gun = 21, simdi = new Date()): AnomaliSatir[] {
  const out: AnomaliSatir[] = []
  for (const d of deals) {
    if (d.stage !== 'proposal') continue
    if (gunFark(d.createdAt, simdi) < gun) continue
    out.push({
      id: `deal-${d.id}`,
      tip: 'Fırsat',
      aciklama: `“${d.title}” teklif aşamasında ${gunFark(d.createdAt, simdi)} gündür; takip veya kayıp kararı.`,
    })
  }
  return out
}

export type VeriTemizlikOneri = { id: string; metin: string; href: string }

export function veriTemizlikOnerileri(
  musteriler: Musteri[],
): VeriTemizlikOneri[] {
  const o: VeriTemizlikOneri[] = []
  const bosSegment = musteriler.filter((m) => !(m.segment || '').trim()).length
  if (bosSegment > 0) {
    o.push({
      id: 'seg',
      metin: `${bosSegment} müşteride segment alanı boş; raporlama için doldurun.`,
      href: '/musteriler',
    })
  }
  const bosVergi = musteriler.filter(
    (m) => m.musteriTipi !== 'bireysel' && !(m.vergiNo || '').trim(),
  ).length
  if (bosVergi > 0) {
    o.push({
      id: 'vergi',
      metin: `${bosVergi} kurumsal kartta vergi no eksik olabilir.`,
      href: '/musteriler',
    })
  }
  return o
}

export function segmentOnerisiYerel(m: Musteri): string {
  if ((m.segment || '').trim()) {
    return `Segment zaten “${m.segment.trim()}”.`
  }
  const sin = m.siniflandirma
  const tip = MUSTERI_TIPI_LABEL[m.musteriTipi]
  return `Öneri: “${tip} · ${sin}” benzeri bir segment etiketi kullanın; böylece kampanya ve AI önerileri netleşir.`
}

export type GunlukOdakSatir = {
  oncelik: number
  baslik: string
  detay: string
  href: string
}

export function temsilciGunlukOdak(
  gorevler: Gorev[],
  deals: Deal[],
  satislar: Satis[],
  temsilciAdi: string,
): GunlukOdakSatir[] {
  const odak: GunlukOdakSatir[] = []
  const ad = temsilciAdi.trim().toLowerCase()
  if (!ad) return odak

  const g = gorevler.filter(
    (x) => x.atananKisi.trim().toLowerCase() === ad && x.durum !== 'tamamlandi',
  )
  for (const x of g.slice(0, 5)) {
    odak.push({
      oncelik: x.oncelik === 'acil' ? 0 : 2,
      baslik: `Görev: ${x.baslik}`,
      detay: x.sonTarih ? `Son tarih ${x.sonTarih}` : '',
      href: '/gorevler',
    })
  }

  const bekleyenDeal = deals.filter(
    (d) =>
      d.stage !== 'won' &&
      d.stage !== 'lost' &&
      (d.title || '').toLowerCase().includes(ad.split(' ')[0] ?? ''),
  )
  if (bekleyenDeal.length === 0) {
    const acik = deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost')
    for (const d of acik.slice(0, 3)) {
      odak.push({
        oncelik: 3,
        baslik: `Açık fırsat: ${d.title}`,
        detay: 'Temsilci alanı eşleşmesi için fırsat kartına not ekleyin.',
        href: '/deals',
      })
    }
  }

  const acikSatis = satislar.filter(
    (s) =>
      s.saticiAdi.trim().toLowerCase() === ad && odemeDurumuHesapla(s) !== 'tamam',
  )
  for (const s of acikSatis.slice(0, 3)) {
    odak.push({
      oncelik: 1,
      baslik: `Tahsilat: ${s.satisNo}`,
      detay: `Kalan ${(s.genelToplam - s.odenenTutar).toFixed(0)} ₺`,
      href: '/finans',
    })
  }

  return [...odak].sort((a, b) => a.oncelik - b.oncelik)
}

export type NeYapilmaliAdim = {
  id: string
  baslik: string
  neden: string
  href: string
}

export function buMusteriyeNeYapilmali(
  m: Musteri,
  satislar: Satis[],
  tahsilatlar: TahsilatFisi[],
  teklifler: Teklif[],
  gorevler: Gorev[],
): NeYapilmaliAdim[] {
  const adimlar: NeYapilmaliAdim[] = []
  const bakiye = musteriAcikBakiye(satislar, tahsilatlar, m.id)
  if (bakiye > 0) {
    adimlar.push({
      id: 'tah',
      baslik: 'Tahsilat planı netleştirin',
      neden: `Açık bakiye ${bakiye.toFixed(2)} ₺.`,
      href: '/finans',
    })
  }
  const gec = satislar.filter(
    (s) => s.musteriId === m.id && vadesiGecmisMi(s),
  )
  if (gec.length > 0) {
    adimlar.push({
      id: 'vad',
      baslik: 'Vadesi geçmiş satışları kapatın veya vade uzatın',
      neden: `${gec.length} satış gecikmiş.`,
      href: `/musteriler/${m.id}`,
    })
  }
  const acikTeklif = teklifler.filter(
    (t) =>
      t.musteriId === m.id &&
      t.durum !== 'taslak' &&
      t.durum !== 'satisa_donustu' &&
      t.durum !== 'iptal',
  )
  if (acikTeklif.length > 0) {
    adimlar.push({
      id: 'tek',
      baslik: 'Bekleyen teklif için takip zamanı',
      neden: `${acikTeklif.length} aktif teklif.`,
      href: '/teklifler',
    })
  }
  const g = gorevler.filter(
    (x) => x.musteriId === m.id && x.durum !== 'tamamlandi',
  )
  for (const x of g.slice(0, 2)) {
    adimlar.push({
      id: x.id,
      baslik: `Görev: ${x.baslik}`,
      neden: 'Açık iş kaydı.',
      href: '/gorevler',
    })
  }
  if (adimlar.length === 0) {
    adimlar.push({
      id: 'nor',
      baslik: 'İlişkiyi besleyin',
      neden: 'Acil finans işareti yok; görüşme veya çapraz satış değerlendirin.',
      href: `/musteriler/${m.id}`,
    })
  }
  return adimlar
}

export function urunOnerisiMusteriTipine(
  m: Musteri,
  urunler: Urun[],
): { urunId: string; ad: string; kod: string; gerekce: string }[] {
  const tip = m.musteriTipi
  const grupTercih: Partial<Record<Musteri['musteriTipi'], string[]>> = {
    bayi: ['seri', 'palet', 'paket'],
    toptan: ['palet', 'koli'],
    kurumsal: ['proje', 'montaj'],
    bireysel: ['adet', 'set'],
    diger: [],
  }
  const anahtar = grupTercih[tip] ?? []
  const aktif = urunler.filter((u) => u.aktif && u.stokMiktar > 0)
  const skor = (u: Urun) => {
    let s = u.sikKullanilan ? 3 : 0
    const g = (u.urunGrubu || '').toLowerCase()
    for (const a of anahtar) {
      if (g.includes(a)) s += 5
    }
    if (tip === 'bayi' && u.listeFiyati > 0) s += 1
    return s
  }
  return [...aktif]
    .sort((a, b) => skor(b) - skor(a))
    .slice(0, 5)
    .map((u) => ({
      urunId: u.id,
      ad: u.ad,
      kod: u.kod,
      gerekce: `${MUSTERI_TIPI_LABEL[tip]} profiline ve stok/sıklık sinyaline göre yerel sıralama.`,
    }))
}

export function satisSonrasiTakipOnerileri(
  m: Musteri,
  satislar: Satis[],
): string[] {
  const son = [...satislar]
    .filter((s) => s.musteriId === m.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0]
  if (!son) {
    return ['Henüz satış yok; ilk sipariş sonrası memnuniyet şablonunu gözden geçirin.']
  }
  const gun = gunFark(son.createdAt)
  const o: string[] = []
  if (gun <= 7) {
    o.push('Teslim / depo sürecini doğrulayın; WhatsApp ile teslim bilgisi gönderin.')
  }
  if (gun <= 30) {
    o.push('Memnuniyet veya ürün kullanımı için kısa arama zamanlayın.')
  }
  o.push('Bir sonraki teklif için müşteri tipine uygun ürün önerilerine bakın.')
  return o
}

export function belgeOzetiYerel(
  baslik: string,
  govde: string,
): string {
  const k = govde.trim().slice(0, 1200)
  if (!k) return 'Metin boş.'
  const cumleler = k.split(/[.!?]\s+/).filter(Boolean)
  const oz = cumleler.slice(0, 4).join('. ')
  return `Belge: “${baslik}”. Özet (yerel kural): ${oz}${cumleler.length > 4 ? '…' : ''}`
}
