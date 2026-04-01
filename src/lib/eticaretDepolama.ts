import type { EticaretOmurgaDurum } from './eticaretTipleri'

const KEY = 'crm5-eticaret-omurga-v1'

export const ETICARET_GUNCELLENDI = 'eticaret-omurga-guncellendi'

export function eticaretOmurgaVarsayilan(): EticaretOmurgaDurum {
  return {
    webSiparisCrmDusur: true,
    webMusteriOtomatikKart: true,
    magazaWebStokSenkron: true,
    clickCollect: true,
    magazadanTeslimAl: true,
    sepetTerkAkisi: true,
    tekrarSatinAlmaHatirlatma: true,
    katalogdanSepet: true,
    kampanyaSegmentasyonu: true,
    urunBazliDonusumAnalizi: true,
    sehireGoreSatisAnalizi: true,
    iadeNedeniAnalizi: true,
    kargoEntegrasyonu: true,
    odemeSaglayiciEntegrasyonu: true,
    musteriYasamDongusuTakip: true,
    ilkIkinciTekrarSiparisTakip: true,
    vipMusteriKurgusu: true,
    urunTavsiyeMotoru: true,
    benzerDesenOnerileri: true,
    magazaStogundanGonderim: true,
    vizyonNotu:
      'E-ticaret kanalı yalnızca satış değil; sipariş sonrası müşteri, stok, lojistik ve tahsilat verisinin CRM’de tek merkezde toplandığı operasyonel veri omurgasına bağlanır.',
  }
}

export function eticaretOmurgaOku(): EticaretOmurgaDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return eticaretOmurgaVarsayilan()
    return { ...eticaretOmurgaVarsayilan(), ...JSON.parse(raw) }
  } catch {
    return eticaretOmurgaVarsayilan()
  }
}

export function eticaretOmurgaYaz(d: EticaretOmurgaDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(ETICARET_GUNCELLENDI))
}
