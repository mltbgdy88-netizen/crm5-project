import type { WhatsappOtomasyonAyar, WhatsappSablon } from '../types'

export function varsayilanWhatsappOtomasyon(): WhatsappOtomasyonAyar {
  return {
    sirketWaTelefon: '',
    satisSonrasiFisKuyruga: false,
    tahsilatSonrasiMakbuzKuyruga: false,
    teslimSonrasiBelgeKuyruga: false,
    islemSonrasiEkstreKuyruga: false,
    depoOperasyonBildirim: false,
    musteriDurumGuncelleme: false,
  }
}

export function varsayilanWhatsappSablonlari(): WhatsappSablon[] {
  return [
    {
      id: 'ws-hatirlatma',
      ad: 'Tahsilat hatırlatması',
      tur: 'hatirlatma',
      govde:
        'Merhaba {{musteri}}, {{tutar}} tutarındaki ödemeniz için nazikçe hatırlatırız. Detay: {{link}}',
      sira: 0,
      aktif: true,
    },
    {
      id: 'ws-odeme',
      ad: 'Ödeme linki paylaşımı',
      tur: 'odeme_linki',
      govde:
        'Merhaba {{musteri}}, ödemenizi buradan tamamlayabilirsiniz: {{link}}',
      sira: 1,
      aktif: true,
    },
    {
      id: 'ws-kampanya',
      ad: 'Kampanya duyurusu',
      tur: 'kampanya',
      govde:
        'Merhaba {{musteri}}, {{temsilci}} — size özel kampanyamız hakkında bilgi vermek istedik.',
      sira: 2,
      aktif: true,
    },
    {
      id: 'ws-durum',
      ad: 'İşlem durumu',
      tur: 'durum',
      govde:
        'Merhaba {{musteri}}, {{belge}} işleminizin güncel durumu: hazırlanıyor. Sorularınız için: {{temsilci}}',
      sira: 3,
      aktif: true,
    },
    {
      id: 'ws-tahsilat-makbuz',
      ad: 'Tahsilat makbuzu',
      tur: 'tahsilat_makbuz',
      govde:
        'Merhaba {{musteri}}, {{tutar}} tutarındaki tahsilatınız için makbuz: {{belge}}. İyi günler.',
      sira: 4,
      aktif: true,
    },
  ]
}
