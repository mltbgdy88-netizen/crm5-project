import type {
  CrmData,
  WhatsappKuyrukKaydi,
  WhatsappOtomasyonAyar,
  WhatsappSablon,
} from '../../types'

const WHATSAPP_KUYRUK_UST_LIMIT = 200

export function whatsappOtomasyonGuncelleData(
  d: CrmData,
  p: Partial<WhatsappOtomasyonAyar>,
): CrmData {
  return {
    ...d,
    whatsappOtomasyon: { ...d.whatsappOtomasyon, ...p },
  }
}

export function addWhatsappSablonData(
  d: CrmData,
  pa: Omit<WhatsappSablon, 'id'>,
  createId: () => string,
): { data: CrmData; sablon: WhatsappSablon } {
  const sablon: WhatsappSablon = { ...pa, id: createId() }
  return {
    data: {
      ...d,
      whatsappSablonlar: [...d.whatsappSablonlar, sablon].sort(
        (a, b) => a.sira - b.sira,
      ),
    },
    sablon,
  }
}

export function updateWhatsappSablonData(
  d: CrmData,
  id: string,
  p: Partial<WhatsappSablon>,
): CrmData {
  return {
    ...d,
    whatsappSablonlar: d.whatsappSablonlar
      .map((x) => (x.id === id ? { ...x, ...p } : x))
      .sort((a, b) => a.sira - b.sira),
  }
}

export function deleteWhatsappSablonData(d: CrmData, id: string): CrmData {
  return {
    ...d,
    whatsappSablonlar: d.whatsappSablonlar.filter((x) => x.id !== id),
  }
}

export function whatsappKuyrugaEkleData(
  d: CrmData,
  input: {
    musteriId: string | null
    hedefTelefon: string
    tur: WhatsappKuyrukKaydi['tur']
    metin: string
    kaynak: WhatsappKuyrukKaydi['kaynak']
  },
  createId: () => string,
  nowIso: string,
): { data: CrmData; kayit: WhatsappKuyrukKaydi } {
  const kayit: WhatsappKuyrukKaydi = {
    id: createId(),
    createdAt: nowIso,
    musteriId: input.musteriId,
    hedefTelefon: input.hedefTelefon,
    tur: input.tur,
    metin: input.metin,
    durum: 'bekliyor',
    kaynak: input.kaynak,
  }
  return {
    data: {
      ...d,
      whatsappKuyruk: [kayit, ...d.whatsappKuyruk].slice(0, WHATSAPP_KUYRUK_UST_LIMIT),
    },
    kayit,
  }
}

export function whatsappKuyrukDurumGuncelleData(
  d: CrmData,
  id: string,
  durum: WhatsappKuyrukKaydi['durum'],
): CrmData {
  return {
    ...d,
    whatsappKuyruk: d.whatsappKuyruk.map((k) =>
      k.id === id ? { ...k, durum } : k,
    ),
  }
}
