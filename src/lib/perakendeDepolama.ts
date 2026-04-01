import type { MagazaDeneyimDurum } from './perakendeTipleri'

const KEY = 'crm5-perakende-magaza-v1'

export const PERAKENDE_GUNCELLENDI = 'perakende-magaza-guncellendi'

export function magazaDeneyimVarsayilan(): MagazaDeneyimDurum {
  return {
    hizliPosEkrani: true,
    tabletSatisModu: true,
    hazirSepet: true,
    begenilenUrunKaydi: true,
    magazaIciTeklif: true,
    qrUrunBilgisi: true,
    magazaKampanyaTetik: true,
    urunKarsilastirma: true,
    showroomFavoriListe: true,
    musteriOlcuNotlari: true,
    fotografliSatisNotu: true,
    sonBaktigiUrunlerKarti: true,
    satinAlmadanCikanaTakipMesaji: true,
    magazaBazliHedef: true,
    magazaDonusumOrani: true,
    yogunSaatAnalizi: true,
    personelBazliKapanis: true,
    magazaIadeNedeniAnalizi: true,
    siparisTeslimBekleyenPanosu: true,
    shopifyPosDersiNotu:
      'Mağaza satışı tek başına değildir: online ve mağaza stoğu tek gerçeklikte; yerel teslimat, müşteriye sevk, mağazadan teslim ve e-posta ile sepet gibi akışlar aynı omurgada birleşir (Shopify POS mantığı).',
  }
}

export function magazaDeneyimOku(): MagazaDeneyimDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return magazaDeneyimVarsayilan()
    return { ...magazaDeneyimVarsayilan(), ...JSON.parse(raw) }
  } catch {
    return magazaDeneyimVarsayilan()
  }
}

export function magazaDeneyimYaz(d: MagazaDeneyimDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(PERAKENDE_GUNCELLENDI))
}
