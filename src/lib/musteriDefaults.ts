import type { Company, Musteri, MusteriOzet, MusteriTeslimatTercihi } from '../types'

export function bosTeslimatTercihi(): MusteriTeslimatTercihi {
  return { tercihMetni: '', teslimatAdresId: null }
}

export function bosOzet(): MusteriOzet {
  return {
    sonSatisTarihi: '',
    sonTahsilatTarihi: '',
    acikSiparisSayisi: 0,
    acikBakiye: 0,
    kullanilanFiyatTipi: '',
    sonGorusmeTarihi: '',
    sonTeklifTarihi: '',
    sonWhatsappTarihi: '',
  }
}

export function yeniMusteriCekirdek(
  unvan: string,
  partial?: Partial<Pick<Musteri, 'musteriTipi' | 'siniflandirma'>>,
): Omit<Musteri, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    unvan: unvan.trim(),
    musteriTipi: partial?.musteriTipi ?? 'kurumsal',
    segment: '',
    siniflandirma: partial?.siniflandirma ?? 'diger',
    sicaklik: 'notr',
    riskSkoru: 0,
    etiketler: [],
    ozelAlanlar: {},
    alanEslestirme: {},
    vergiNo: '',
    vergiDairesi: '',
    tcKimlik: '',
    anaYetkili: null,
    muhasebeYetkilisi: null,
    satinAlmaYetkilisi: null,
    subeler: [],
    adresler: [],
    webSitesi: '',
    notlar: '',
    yasamAsamasi: 'aday',
    cariRiskLimiti: 0,
    teslimatTercihleri: bosTeslimatTercihi(),
    ozet: bosOzet(),
    hareketler: [],
  }
}

export function firmadanMusteri(c: Company): Musteri {
  const now = new Date().toISOString()
  return {
    id: c.id,
    createdAt: c.createdAt,
    updatedAt: now,
    unvan: c.name,
    musteriTipi: 'kurumsal',
    segment: c.industry ?? '',
    siniflandirma: 'magaza',
    sicaklik: 'notr',
    riskSkoru: 0,
    etiketler: [],
    ozelAlanlar: {},
    alanEslestirme: {},
    vergiNo: '',
    vergiDairesi: '',
    tcKimlik: '',
    anaYetkili: null,
    muhasebeYetkilisi: null,
    satinAlmaYetkilisi: null,
    subeler: [],
    adresler: [],
    webSitesi: c.website ?? '',
    notlar: '',
    yasamAsamasi: 'aktif',
    cariRiskLimiti: 0,
    teslimatTercihleri: bosTeslimatTercihi(),
    ozet: bosOzet(),
    hareketler: [
      {
        id: crypto.randomUUID(),
        tarih: now,
        tur: 'not',
        baslik: 'Firma kaydı müşteri kartına taşındı',
        aciklama: 'Önceki “Firmalar” verisinden aktarıldı.',
      },
    ],
  }
}
